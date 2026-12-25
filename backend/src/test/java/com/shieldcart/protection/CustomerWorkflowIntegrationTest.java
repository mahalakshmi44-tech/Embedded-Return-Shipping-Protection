package com.shieldcart.protection;

import static org.hamcrest.Matchers.*;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.shieldcart.protection.entity.Product;
import com.shieldcart.protection.repository.ProductRepository;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.json.JsonParser;
import org.springframework.boot.json.JsonParserFactory;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

/**
 * End-to-end integration tests covering PRD scenarios TC-CHK-01..05, TC-CLM-01..04, TC-CLM-08,
 * ownership isolation, and evidence file validation/retrieval.
 */
@SpringBootTest
@ActiveProfiles("test")
class CustomerWorkflowIntegrationTest {

    private static final JsonParser JSON_PARSER = JsonParserFactory.getJsonParser();
    private static final byte[] VALID_PDF_BYTES = "%PDF-1.4\n1 0 obj\n<<>>\nendobj\n".getBytes(StandardCharsets.US_ASCII);
    private static final byte[] VALID_PNG_BYTES = new byte[] {
        (byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A,
        0x00, 0x00, 0x00, 0x0D, 0x49, 0x48, 0x44, 0x52
    };

    @Autowired
    private WebApplicationContext context;

    @Autowired
    private ProductRepository productRepository;

    private MockMvc mockMvc;
    private String customer1Token;
    private String customer2Token;
    private String adminToken;
    private Product activeProduct;

    @BeforeEach
    void setUp() throws Exception {
        this.mockMvc = MockMvcBuilders.webAppContextSetup(context)
            .apply(springSecurity())
            .build();
        this.customer1Token = loginAndGetToken("customer@shieldcart.demo", "Customer@123");
        this.customer2Token = loginAndGetToken("priya.nair@example.com", "Customer@123");
        this.adminToken = loginAndGetToken("admin@shieldcart.demo", "Admin@12345");
        this.activeProduct = productRepository.findByActiveTrueOrderByProductIdAsc().get(0);
    }

    @Test
    void tcChk01_02_05_quoteAndOrderTotalsAreServerAuthoritative() throws Exception {
        // TC-CHK-01: Declined protection returns zero fee
        String declinePayload = String.format(
            "{\"items\":[{\"productId\":%d,\"quantity\":2}],\"protectionSelected\":false}",
            activeProduct.getProductId()
        );
        mockMvc.perform(post("/api/protection/quote")
                .header("Authorization", "Bearer " + customer1Token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(declinePayload))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.protectionFee").value(0));

        // TC-CHK-02: Selected protection returns server-computed fee
        String selectPayload = String.format(
            "{\"items\":[{\"productId\":%d,\"quantity\":2}],\"protectionSelected\":true}",
            activeProduct.getProductId()
        );
        mockMvc.perform(post("/api/protection/quote")
                .header("Authorization", "Bearer " + customer1Token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(selectPayload))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.protectionFee").value(greaterThan(0.0)));

        // TC-CHK-04 & TC-CHK-05: Client cannot tamper with subtotal/fee/total during order creation
        String tamperedOrderPayload = String.format(
            "{\"items\":[{\"productId\":%d,\"quantity\":1}],\"protectionSelected\":true,\"subtotal\":0.01,\"protectionFee\":0.00,\"totalAmount\":0.01}",
            activeProduct.getProductId()
        );
        MvcResult createdOrder = mockMvc.perform(post("/api/orders")
                .header("Authorization", "Bearer " + customer1Token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(tamperedOrderPayload))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.subtotal").value(activeProduct.getPrice().doubleValue()))
            .andExpect(jsonPath("$.protectionSelected").value(true))
            .andExpect(jsonPath("$.protectionFee").value(greaterThan(0.0)))
            .andReturn();

        Long orderId = ((Number) JSON_PARSER.parseMap(createdOrder.getResponse().getContentAsString()).get("orderId")).longValue();

        // Ownership isolation: customer2 cannot read customer1's order
        mockMvc.perform(get("/api/orders/" + orderId)
                .header("Authorization", "Bearer " + customer2Token))
            .andExpect(status().isForbidden());
    }

    @Test
    void tcClm01_02_03_04_08_fullClaimLifecycleWithEvidenceAndOwnership() throws Exception {
        // Create a protected order and an unprotected order for customer1
        Long protectedOrderId = createOrder(customer1Token, true);
        Long unprotectedOrderId = createOrder(customer1Token, false);

        // TC-CLM-02: Unprotected order cannot file a claim
        mockMvc.perform(multipart("/api/claims")
                .param("orderId", String.valueOf(unprotectedOrderId))
                .param("reason", "LOST")
                .param("description", "Package never arrived at my delivery address.")
                .header("Authorization", "Bearer " + customer1Token))
            .andExpect(status().isBadRequest());

        // TC-CLM-03: Another user cannot submit a claim against customer1's order
        mockMvc.perform(multipart("/api/claims")
                .param("orderId", String.valueOf(protectedOrderId))
                .param("reason", "DAMAGED")
                .param("description", "Attempting to file a claim on another customer order.")
                .header("Authorization", "Bearer " + customer2Token))
            .andExpect(status().isForbidden());

        // TC-CLM-04: Unsupported reason is rejected
        mockMvc.perform(multipart("/api/claims")
                .param("orderId", String.valueOf(protectedOrderId))
                .param("reason", "CHANGED_MIND")
                .param("description", "Invalid reason test description text.")
                .header("Authorization", "Bearer " + customer1Token))
            .andExpect(status().isBadRequest());

        // Disallowed file content (disguised text file with .png extension) must be rejected
        MockMultipartFile fakePng = new MockMultipartFile(
            "evidence", "fake.png", "image/png", "not-actually-a-png".getBytes(StandardCharsets.UTF_8)
        );
        mockMvc.perform(multipart("/api/claims")
                .file(fakePng)
                .param("orderId", String.valueOf(protectedOrderId))
                .param("reason", "DAMAGED")
                .param("description", "Box arrived crushed and product was scratched.")
                .header("Authorization", "Bearer " + customer1Token))
            .andExpect(status().isBadRequest());

        // TC-CLM-01: Valid protected order + valid PNG evidence creates PENDING claim
        MockMultipartFile validPng = new MockMultipartFile(
            "evidence", "damage.png", "image/png", VALID_PNG_BYTES
        );
        MvcResult claimResult = mockMvc.perform(multipart("/api/claims")
                .file(validPng)
                .param("orderId", String.valueOf(protectedOrderId))
                .param("reason", "DAMAGED")
                .param("description", "Outer parcel was crushed and item housing cracked on delivery.")
                .header("Authorization", "Bearer " + customer1Token))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.claimStatus").value("PENDING"))
            .andExpect(jsonPath("$.hasEvidence").value(true))
            .andReturn();

        Long claimId = ((Number) JSON_PARSER.parseMap(claimResult.getResponse().getContentAsString()).get("claimId")).longValue();

        // Duplicate claim on the same protected order is rejected with 409 Conflict
        mockMvc.perform(multipart("/api/claims")
                .param("orderId", String.valueOf(protectedOrderId))
                .param("reason", "LOST")
                .param("description", "Trying to submit duplicate claim on same order.")
                .header("Authorization", "Bearer " + customer1Token))
            .andExpect(status().isConflict());

        // Evidence access: customer2 denied (403), owner & admin allowed (200)
        mockMvc.perform(get("/api/claims/" + claimId + "/evidence")
                .header("Authorization", "Bearer " + customer2Token))
            .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/claims/" + claimId + "/evidence")
                .header("Authorization", "Bearer " + customer1Token))
            .andExpect(status().isOk())
            .andExpect(content().contentType("image/png"));

        // Admin approves the claim
        mockMvc.perform(put("/api/admin/claims/" + claimId)
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"decision\":\"APPROVED\",\"adminRemarks\":\"Photo evidence verified; claim approved.\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.claimStatus").value("APPROVED"));

        // TC-CLM-08: Customer sees updated APPROVED status and admin remarks
        mockMvc.perform(get("/api/claims/" + claimId)
                .header("Authorization", "Bearer " + customer1Token))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.claimStatus").value("APPROVED"))
            .andExpect(jsonPath("$.adminRemarks").value("Photo evidence verified; claim approved."));
    }

    @Test
    void returnShippingClaimWithPdfEvidenceAndEmbedWidgetConfigWork() throws Exception {
        mockMvc.perform(get("/api/embed/widget-config"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.currency").value("INR"))
            .andExpect(jsonPath("$.defaultOptIn").value(false))
            .andExpect(jsonPath("$.coveredReasons", hasItem("RETURN_SHIPPING")));

        Long protectedOrderId = createOrder(customer1Token, true);
        MockMultipartFile validPdf = new MockMultipartFile(
            "evidence", "return-label.pdf", "application/pdf", VALID_PDF_BYTES
        );

        MvcResult result = mockMvc.perform(multipart("/api/claims")
                .file(validPdf)
                .param("orderId", String.valueOf(protectedOrderId))
                .param("reason", "RETURN_SHIPPING")
                .param("description", "Requesting return-shipping fee coverage for damaged-in-fit exchange return.")
                .header("Authorization", "Bearer " + customer1Token))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.claimReason").value("RETURN_SHIPPING"))
            .andExpect(jsonPath("$.hasEvidence").value(true))
            .andReturn();

        Long claimId = ((Number) JSON_PARSER.parseMap(result.getResponse().getContentAsString()).get("claimId")).longValue();
        mockMvc.perform(get("/api/claims/" + claimId + "/evidence")
                .header("Authorization", "Bearer " + customer1Token))
            .andExpect(status().isOk())
            .andExpect(content().contentType("application/pdf"));
    }

    private Long createOrder(String token, boolean protectionSelected) throws Exception {
        String body = String.format(
            "{\"items\":[{\"productId\":%d,\"quantity\":1}],\"protectionSelected\":%s}",
            activeProduct.getProductId(),
            protectionSelected
        );
        MvcResult result = mockMvc.perform(post("/api/orders")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
            .andExpect(status().isCreated())
            .andReturn();
        return ((Number) JSON_PARSER.parseMap(result.getResponse().getContentAsString()).get("orderId")).longValue();
    }

    private String loginAndGetToken(String email, String password) throws Exception {
        String body = String.format("{\"email\":\"%s\",\"password\":\"%s\"}", email, password);
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
            .andExpect(status().isOk())
            .andReturn();
        Map<String, Object> parsed = JSON_PARSER.parseMap(result.getResponse().getContentAsString());
        return (String) parsed.get("token");
    }
}
