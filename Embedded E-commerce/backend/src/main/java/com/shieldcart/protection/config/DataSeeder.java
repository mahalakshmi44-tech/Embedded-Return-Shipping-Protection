package com.shieldcart.protection.config;

import com.shieldcart.protection.entity.Product;
import com.shieldcart.protection.entity.User;
import com.shieldcart.protection.entity.enums.UserRole;
import com.shieldcart.protection.repository.ProductRepository;
import com.shieldcart.protection.repository.UserRepository;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Seeds initial demo accounts (ADMIN + CUSTOMER) and demo products if the database is empty.
 */
@Component
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true", matchIfMissing = true)
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final PasswordEncoder passwordEncoder;
    private final String adminEmail;
    private final String adminPassword;
    private final String customerEmail;
    private final String customerPassword;

    public DataSeeder(
        UserRepository userRepository,
        ProductRepository productRepository,
        PasswordEncoder passwordEncoder,
        @Value("${app.seed.admin.email}") String adminEmail,
        @Value("${app.seed.admin.password}") String adminPassword,
        @Value("${app.seed.customer.email}") String customerEmail,
        @Value("${app.seed.customer.password}") String customerPassword
    ) {
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.passwordEncoder = passwordEncoder;
        this.adminEmail = adminEmail;
        this.adminPassword = adminPassword;
        this.customerEmail = customerEmail;
        this.customerPassword = customerPassword;
    }

    @Override
    public void run(String... args) {
        seedUserIfMissing("System Administrator", adminEmail, adminPassword, UserRole.ADMIN);
        seedUserIfMissing("Demo Shopper", customerEmail, customerPassword, UserRole.CUSTOMER);
        seedProductsIfEmpty();
    }

    private void seedUserIfMissing(String name, String email, String rawPassword, UserRole role) {
        String normalized = email.trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalized)) {
            return;
        }
        User user = new User();
        user.setName(name);
        user.setEmail(normalized);
        user.setPasswordHash(passwordEncoder.encode(rawPassword));
        user.setRole(role);
        user.setActive(true);
        userRepository.save(user);
    }

    private void seedProductsIfEmpty() {
        if (productRepository.count() > 0) {
            return;
        }
        List<Product> demoProducts = List.of(
            buildProduct(
                "AeroSound Wireless Headphones",
                "Active noise-cancelling over-ear Bluetooth headphones with 35-hour battery life and protective carry case.",
                new BigDecimal("149.99"),
                "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
                true
            ),
            buildProduct(
                "Lumina Mechanical Keyboard",
                "Compact 75% hot-swappable mechanical keyboard with tactile switches, aluminum frame, and USB-C connectivity.",
                new BigDecimal("119.00"),
                "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80",
                true
            ),
            buildProduct(
                "Nordic Ceramic Espresso Set",
                "Hand-finished 4-piece stoneware espresso cup and saucer set packed in recyclable protective foam.",
                new BigDecimal("48.50"),
                "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=800&q=80",
                true
            ),
            buildProduct(
                "Veloce Smart Fitness Watch",
                "AMOLED GPS fitness tracker with heart-rate monitoring, sleep insights, and 5ATM water resistance.",
                new BigDecimal("199.00"),
                "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
                true
            ),
            buildProduct(
                "Nomad Commuter Backpack 24L",
                "Weather-resistant recycled nylon laptop backpack with padded 16-inch compartment and luggage pass-through.",
                new BigDecimal("89.00"),
                "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80",
                true
            ),
            buildProduct(
                "Prism 4K USB-C Travel Dock",
                "Multi-port aluminum hub featuring 4K HDMI, Gigabit Ethernet, SD reader, and 100W power delivery.",
                new BigDecimal("64.99"),
                "https://images.unsplash.com/photo-1625842268584-8f3296236761?auto=format&fit=crop&w=800&q=80",
                true
            ),
            buildProduct(
                "Discontinued Studio Microphone",
                "Legacy condenser microphone archived from active storefront to verify inactive-product filtering.",
                new BigDecimal("79.00"),
                "",
                false
            )
        );
        productRepository.saveAll(demoProducts);
    }

    private Product buildProduct(String name, String description, BigDecimal price, String imageUrl, boolean active) {
        Product product = new Product();
        product.setProductName(name);
        product.setDescription(description);
        product.setPrice(price);
        product.setImageUrl(imageUrl);
        product.setActive(active);
        return product;
    }
}
