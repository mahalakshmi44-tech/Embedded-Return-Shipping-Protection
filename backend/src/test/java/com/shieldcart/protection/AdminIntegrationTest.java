package com.shieldcart.protection;

import static org.hamcrest.Matchers.*;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.shieldcart.protection.entity.Claim;
import com.shieldcart.protection.entity.enums.ClaimStatus;
import com.shieldcart.protection.repository.ClaimRepository;
import com.shieldcart.protection.repository.OrderRepository;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.json.JsonParser;
import org.springframework.boot.json.JsonParserFactory;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

/**
 * Integration tests covering Admin Panel APIs: dashboard, product CRUD, orders, protections, config, and claim decisions.
 */
@SpringBootTest
@ActiveProfiles("test")
class AdminIntegrationTest {

    private static final JsonParser JSON_PARSER = JsonParserFactory.getJsonParser();

    @Autowired
    private WebApplicationContext context;

    @Autowired
    private ClaimRepository claimRepository;

    @Autowired
    private OrderRepository orderRepository;

    private MockMvc mockMvc;
    private String adminToken;
    private String customerToken;

    @BeforeEach
    void setUp() throws Exception {
        this.mockMvc = MockMvcBuilders.webAppContextSetup(context)
            .apply(springSecurity())
            .build();
        this.adminToken = loginAndGetToken("admin@shieldcart.demo", "Admin@12345");
        this.customerToken = loginAndGetToken("customer@shieldcart.demo", "Customer@123");
    }

    @Test
    void adminDashboardAndReadEndpointsWorkAndRejectCustomer() throws Exception {
        mockMvc.perform(get("/api/admin/summary")
                .header("Authorization", "Bearer " + customerToken))
            .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/admin/summary")
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.totalOrders", greaterThanOrEqualTo(4)))
            .andExpect(jsonPath("$.protectedOrders", greaterThanOrEqualTo(3)))
            .andExpect(jsonPath("$.pendingClaims", greaterThanOrEqualTo(1)))
            .andExpect(jsonPath("$.recentClaims").isArray())
            .andExpect(jsonPath("$.recentOrders").isArray());

        mockMvc.perform(get("/api/admin/orders?protectedOnly=true")
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.items", hasSize(greaterThanOrEqualTo(3))));

        mockMvc.perform(get("/api/admin/protections")
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.items", hasSize(greaterThanOrEqualTo(3))));
    }

    @Test
    void adminProductCrudPreservesHistoricalOrderSnapshots() throws Exception {
        // Create a product
        MvcResult created = mockMvc.perform(post("/api/admin/products")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"productName":"Travel Power Bank","description":"20000mAh USB-C PD","price":59.99,"imageUrl":"https://example.com/pb.jpg","active":true}
                    """))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.productName").value("Travel Power Bank"))
            .andReturn();

        Map<String, Object> parsed = JSON_PARSER.parseMap(created.getResponse().getContentAsString());
        Long productId = ((Number) parsed.get("productId")).longValue();

        // Update product price and soft-deactivate it
        mockMvc.perform(put("/api/admin/products/" + productId)
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"productName":"Travel Power Bank Pro","description":"Updated","price":69.99,"imageUrl":"https://example.com/pb.jpg","active":true}
                    """))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.price").value(69.99));

        mockMvc.perform(patch("/api/admin/products/" + productId + "/status")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"active\":false}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.active").value(false));

        // Update existing seeded product #1 price and confirm historical Order 1 unitPrice remains unchanged
        Long order1Id = orderRepository.findAll().stream()
            .filter(o -> "ORD-2026-1001".equals(o.getOrderNumber()))
            .findFirst()
            .orElseThrow()
            .getOrderId();

        MvcResult beforeOrderResult = mockMvc.perform(get("/api/admin/orders/" + order1Id)
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isOk())
            .andReturn();
        Map<String, Object> beforeOrder = JSON_PARSER.parseMap(beforeOrderResult.getResponse().getContentAsString());
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> itemsList = (List<Map<String, Object>>) beforeOrder.get("items");
        Map<String, Object> firstItem = itemsList.get(0);
        Long order1ProductId = ((Number) firstItem.get("productId")).longValue();
        double originalUnitPrice = ((Number) firstItem.get("unitPrice")).doubleValue();

        mockMvc.perform(put("/api/admin/products/" + order1ProductId)
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"productName":"AeroSound Wireless Headphones","description":"Updated price","price":179.99,"imageUrl":"https://example.com/hp.jpg","active":true}
                    """))
            .andExpect(status().isOk());

        mockMvc.perform(get("/api/admin/orders/" + order1Id)
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.items[0].unitPrice").value(originalUnitPrice));
    }

    @Test
    void tcClm05_06_07_adminClaimDecisionLifecycleAndAuditTrail() throws Exception {
        Claim pending1 = claimRepository.findAll().stream()
            .filter(c -> c.getClaimStatus() == ClaimStatus.PENDING)
            .findFirst()
            .orElseThrow();

        // TC-CLM-07: Customer cannot decide claims
        mockMvc.perform(put("/api/admin/claims/" + pending1.getClaimId())
                .header("Authorization", "Bearer " + customerToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"decision\":\"APPROVED\",\"adminRemarks\":\"Attempted bypass\"}"))
            .andExpect(status().isForbidden());

        // Reject without remarks must fail with 400 when requireRejectRemarks is true
        mockMvc.perform(put("/api/admin/claims/" + pending1.getClaimId())
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"decision\":\"REJECTED\",\"adminRemarks\":\"\"}"))
            .andExpect(status().isBadRequest());

        // TC-CLM-05: Admin approves pending claim and audit history records transition
        mockMvc.perform(put("/api/admin/claims/" + pending1.getClaimId())
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"decision\":\"APPROVED\",\"adminRemarks\":\"Damage confirmed from order context.\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.claimStatus").value("APPROVED"))
            .andExpect(jsonPath("$.reviewedByName").value("System Administrator"))
            .andExpect(jsonPath("$.statusHistory", hasSize(greaterThanOrEqualTo(2))));

        // Re-deciding finalized claim returns 409 Conflict
        mockMvc.perform(put("/api/admin/claims/" + pending1.getClaimId())
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"decision\":\"REJECTED\",\"adminRemarks\":\"Trying to override\"}"))
            .andExpect(status().isConflict());

        // TC-CLM-06: Admin rejects another pending claim with remarks
        Claim pending2 = claimRepository.findAll().stream()
            .filter(c -> c.getClaimStatus() == ClaimStatus.PENDING)
            .findFirst()
            .orElseThrow();

        mockMvc.perform(put("/api/admin/claims/" + pending2.getClaimId())
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"decision\":\"REJECTED\",\"adminRemarks\":\"Carrier delivered parcel after delay.\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.claimStatus").value("REJECTED"));
    }

    @Test
    void adminProtectionConfigReadAndUpdate() throws Exception {
        mockMvc.perform(get("/api/admin/protection-config")
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.pricingModel").value("PERCENTAGE"));

        mockMvc.perform(put("/api/admin/protection-config")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "planName": "Standard Shipping Protection",
                      "pricingModel": "FIXED",
                      "percentageRate": 5.00,
                      "fixedFee": 6.50,
                      "tierLowThreshold": 100.00,
                      "tierLowFee": 3.99,
                      "tierHighFee": 8.99,
                      "claimWindowDays": 30,
                      "requireRejectRemarks": true
                    }
                    """))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.pricingModel").value("FIXED"))
            .andExpect(jsonPath("$.fixedFee").value(6.50));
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
