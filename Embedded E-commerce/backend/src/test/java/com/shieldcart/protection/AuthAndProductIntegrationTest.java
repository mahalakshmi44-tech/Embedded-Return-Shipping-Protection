package com.shieldcart.protection;

import static org.hamcrest.Matchers.*;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.shieldcart.protection.entity.Product;
import com.shieldcart.protection.repository.ProductRepository;
import java.math.BigDecimal;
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
 * Integration tests covering PRD functional scenarios TC-AUTH-01..05 and TC-PROD-01..02.
 */
@SpringBootTest
@ActiveProfiles("test")
class AuthAndProductIntegrationTest {

    private static final JsonParser JSON_PARSER = JsonParserFactory.getJsonParser();

    @Autowired
    private WebApplicationContext context;

    @Autowired
    private ProductRepository productRepository;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        this.mockMvc = MockMvcBuilders.webAppContextSetup(context)
            .apply(springSecurity())
            .build();
    }

    @Test
    void tcAuth01_registerWithValidDetails_createsCustomer() throws Exception {
        String payload = """
            {"name":"Asha Kumar","email":"asha.new@example.com","password":"Password123"}
            """;

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(payload))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.token").isNotEmpty())
            .andExpect(jsonPath("$.user.email").value("asha.new@example.com"))
            .andExpect(jsonPath("$.user.role").value("CUSTOMER"))
            .andExpect(jsonPath("$.user.passwordHash").doesNotExist());
    }

    @Test
    void tcAuth02_registerWithExistingEmail_rejectedWith409() throws Exception {
        String payload = """
            {"name":"Duplicate User","email":"customer@shieldcart.demo","password":"Password123"}
            """;

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(payload))
            .andExpect(status().isConflict())
            .andExpect(jsonPath("$.code").value("CONFLICT"));
    }

    @Test
    void tcAuth03_and_04_loginValidAndInvalidCredentials() throws Exception {
        String validLogin = """
            {"email":"customer@shieldcart.demo","password":"Customer@123"}
            """;
        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(validLogin))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.token").isNotEmpty())
            .andExpect(jsonPath("$.user.role").value("CUSTOMER"));

        String invalidLogin = """
            {"email":"customer@shieldcart.demo","password":"WrongPassword1"}
            """;
        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(invalidLogin))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.message").value("Invalid email or password."));
    }

    @Test
    void tcAuth05_customerDeniedAdminEndpoint_whileAdminAllowed() throws Exception {
        String customerToken = loginAndGetToken("customer@shieldcart.demo", "Customer@123");
        String adminToken = loginAndGetToken("admin@shieldcart.demo", "Admin@12345");

        mockMvc.perform(get("/api/admin/summary")
                .header("Authorization", "Bearer " + customerToken))
            .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/admin/summary")
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.totalProducts").isNumber());
    }

    @Test
    void logoutRevokesToken() throws Exception {
        String token = loginAndGetToken("customer@shieldcart.demo", "Customer@123");

        mockMvc.perform(get("/api/auth/me")
                .header("Authorization", "Bearer " + token))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.email").value("customer@shieldcart.demo"));

        mockMvc.perform(post("/api/auth/logout")
                .header("Authorization", "Bearer " + token))
            .andExpect(status().isOk());

        mockMvc.perform(get("/api/auth/me")
                .header("Authorization", "Bearer " + token))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void tcProd01_and_02_activeProductsVisible_inactiveProductRejected() throws Exception {
        mockMvc.perform(get("/api/products"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(1))))
            .andExpect(jsonPath("$[*].active", everyItem(is(true))));

        Product inactive = productRepository.findAll().stream()
            .filter(p -> !p.isActive())
            .findFirst()
            .orElseGet(() -> {
                Product p = new Product();
                p.setProductName("Inactive Test Product");
                p.setPrice(new BigDecimal("10.00"));
                p.setActive(false);
                return productRepository.save(p);
            });

        mockMvc.perform(get("/api/products/" + inactive.getProductId()))
            .andExpect(status().isNotFound());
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
