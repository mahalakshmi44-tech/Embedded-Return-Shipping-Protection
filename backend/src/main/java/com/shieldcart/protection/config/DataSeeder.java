package com.shieldcart.protection.config;

import com.shieldcart.protection.entity.*;
import com.shieldcart.protection.entity.enums.*;
import com.shieldcart.protection.repository.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Seeds initial accounts, protection config, products (in INR), and sample orders/claims when empty.
 */
@Component
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true", matchIfMissing = true)
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final ProtectionConfigRepository configRepository;
    private final ClaimRepository claimRepository;
    private final ClaimStatusHistoryRepository historyRepository;
    private final PasswordEncoder passwordEncoder;
    private final String adminEmail;
    private final String adminPassword;
    private final String customerEmail;
    private final String customerPassword;

    public DataSeeder(
        UserRepository userRepository,
        ProductRepository productRepository,
        OrderRepository orderRepository,
        ProtectionConfigRepository configRepository,
        ClaimRepository claimRepository,
        ClaimStatusHistoryRepository historyRepository,
        PasswordEncoder passwordEncoder,
        @Value("${app.seed.admin.email}") String adminEmail,
        @Value("${app.seed.admin.password}") String adminPassword,
        @Value("${app.seed.customer.email}") String customerEmail,
        @Value("${app.seed.customer.password}") String customerPassword
    ) {
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
        this.configRepository = configRepository;
        this.claimRepository = claimRepository;
        this.historyRepository = historyRepository;
        this.passwordEncoder = passwordEncoder;
        this.adminEmail = adminEmail;
        this.adminPassword = adminPassword;
        this.customerEmail = customerEmail;
        this.customerPassword = customerPassword;
    }

    @Override
    @Transactional
    public void run(String... args) {
        User admin = seedUserIfMissing("System Administrator", adminEmail, adminPassword, UserRole.ADMIN);
        User customer = seedUserIfMissing("Alex Rivera", customerEmail, customerPassword, UserRole.CUSTOMER);
        User secondCustomer = seedUserIfMissing("Priya Nair", "priya.nair@example.com", "Customer@123", UserRole.CUSTOMER);

        seedProtectionConfigIfEmpty(admin);
        seedProductsIfEmpty();
        seedSampleOrdersAndClaimsIfEmpty(customer, secondCustomer, admin);
    }

    private User seedUserIfMissing(String name, String email, String rawPassword, UserRole role) {
        String normalized = email.trim().toLowerCase();
        return userRepository.findByEmailIgnoreCase(normalized).orElseGet(() -> {
            User user = new User();
            user.setName(name);
            user.setEmail(normalized);
            user.setPasswordHash(passwordEncoder.encode(rawPassword));
            user.setRole(role);
            user.setActive(true);
            return userRepository.save(user);
        });
    }

    private void seedProtectionConfigIfEmpty(User admin) {
        if (configRepository.count() > 0) {
            return;
        }
        ProtectionConfig config = new ProtectionConfig();
        config.setPlanName("Return & Shipping Protection");
        config.setPricingModel(PricingModel.PERCENTAGE);
        config.setPercentageRate(new BigDecimal("5.00"));
        config.setFixedFee(new BigDecimal("49.00"));
        config.setTierLowThreshold(new BigDecimal("2000.00"));
        config.setTierLowFee(new BigDecimal("39.00"));
        config.setTierHighFee(new BigDecimal("99.00"));
        config.setClaimWindowDays(30);
        config.setRequireRejectRemarks(true);
        config.setUpdatedBy(admin);
        configRepository.save(config);
    }

    private void seedProductsIfEmpty() {
        if (productRepository.count() > 0) {
            return;
        }
        List<Product> demoProducts = List.of(
            buildProduct(
                "AeroSound Wireless Headphones",
                "Active noise-cancelling over-ear Bluetooth headphones with 35-hour battery life and protective carry case.",
                new BigDecimal("2499.00"),
                "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
                true
            ),
            buildProduct(
                "Lumina Mechanical Keyboard",
                "Compact 75% hot-swappable mechanical keyboard with tactile switches, aluminum frame, and USB-C connectivity.",
                new BigDecimal("3499.00"),
                "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80",
                true
            ),
            buildProduct(
                "Nordic Ceramic Espresso Set",
                "Hand-finished 4-piece stoneware espresso cup and saucer set packed in recyclable protective foam.",
                new BigDecimal("899.00"),
                "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=800&q=80",
                true
            ),
            buildProduct(
                "Veloce Smart Fitness Watch",
                "AMOLED GPS fitness tracker with heart-rate monitoring, sleep insights, and 5ATM water resistance.",
                new BigDecimal("3999.00"),
                "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
                true
            ),
            buildProduct(
                "Nomad Commuter Backpack 24L",
                "Weather-resistant recycled nylon laptop backpack with padded 16-inch compartment and luggage pass-through.",
                new BigDecimal("1899.00"),
                "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80",
                true
            ),
            buildProduct(
                "Prism 4K USB-C Travel Dock",
                "Multi-port aluminum hub featuring 4K HDMI, Gigabit Ethernet, SD reader, and 100W power delivery.",
                new BigDecimal("1299.00"),
                "https://images.unsplash.com/photo-1625842268584-8f3296236761?auto=format&fit=crop&w=800&q=80",
                true
            ),
            buildProduct(
                "Discontinued Studio Microphone",
                "Legacy condenser microphone archived from active storefront to verify inactive-product filtering.",
                new BigDecimal("1599.00"),
                "",
                false
            )
        );
        productRepository.saveAll(demoProducts);
    }

    private void seedSampleOrdersAndClaimsIfEmpty(User customer1, User customer2, User admin) {
        if (orderRepository.count() > 0) {
            return;
        }
        List<Product> products = productRepository.findAll();
        if (products.size() < 5) {
            return;
        }

        // Order 1: Protected order with a PENDING DAMAGED claim
        Order order1 = createOrder(
            "ORD-2026-1001",
            customer1,
            products.get(0),
            1,
            new BigDecimal("124.95"),
            true,
            "Return & Shipping Protection"
        );
        createClaim(
            "CLM-2026-5001",
            order1.getProtection(),
            customer1,
            ClaimReason.DAMAGED,
            "Outer parcel arrived crushed on one corner and the headphone carry case hinge is cracked.",
            ClaimStatus.PENDING,
            null,
            null,
            null
        );

        // Order 2: Protected order with a PENDING LOST claim
        Order order2 = createOrder(
            "ORD-2026-1002",
            customer2,
            products.get(1),
            1,
            new BigDecimal("174.95"),
            true,
            "Return & Shipping Protection"
        );
        createClaim(
            "CLM-2026-5002",
            order2.getProtection(),
            customer2,
            ClaimReason.LOST,
            "Courier tracking has shown in-transit with no scan updates for 9 days past expected delivery date.",
            ClaimStatus.PENDING,
            null,
            null,
            null
        );

        // Order 3: Protected order with an APPROVED STOLEN claim
        Order order3 = createOrder(
            "ORD-2026-1003",
            customer1,
            products.get(2),
            2,
            new BigDecimal("89.90"),
            true,
            "Return & Shipping Protection"
        );
        createClaim(
            "CLM-2026-5003",
            order3.getProtection(),
            customer1,
            ClaimReason.STOLEN,
            "Courier marked package delivered at building gate, but parcel was missing within 20 minutes.",
            ClaimStatus.APPROVED,
            "Verified delivery confirmation screenshot and order eligibility. Approved under protection policy.",
            admin,
            LocalDateTime.now().minusDays(1)
        );

        // Order 4: Protected order with a PENDING RETURN_SHIPPING claim
        Order order4 = createOrder(
            "ORD-2026-1004",
            customer1,
            products.get(4),
            1,
            new BigDecimal("94.95"),
            true,
            "Return & Shipping Protection"
        );
        createClaim(
            "CLM-2026-5004",
            order4.getProtection(),
            customer1,
            ClaimReason.RETURN_SHIPPING,
            "Initiated size/fit return within 7 days; requesting reverse pickup return-shipping fee coverage.",
            ClaimStatus.PENDING,
            null,
            null,
            null
        );

        // Order 5: Unprotected order (no protection selected)
        createOrder(
            "ORD-2026-1005",
            customer2,
            products.get(3),
            1,
            BigDecimal.ZERO,
            false,
            null
        );
    }

    private Order createOrder(
        String orderNumber,
        User customer,
        Product product,
        int qty,
        BigDecimal protectionFee,
        boolean withProtection,
        String protectionType
    ) {
        BigDecimal subtotal = product.getPrice().multiply(BigDecimal.valueOf(qty));
        BigDecimal total = subtotal.add(protectionFee);

        Order order = new Order();
        order.setOrderNumber(orderNumber);
        order.setUser(customer);
        order.setSubtotal(subtotal);
        order.setProtectionFee(protectionFee);
        order.setTotalAmount(total);
        order.setOrderStatus(OrderStatus.PLACED);

        OrderItem item = new OrderItem();
        item.setOrder(order);
        item.setProduct(product);
        item.setQuantity(qty);
        item.setUnitPrice(product.getPrice());
        order.getItems().add(item);

        if (withProtection) {
            Protection protection = new Protection();
            protection.setOrder(order);
            protection.setProtectionType(protectionType);
            protection.setProtectionFee(protectionFee);
            protection.setProtectionStatus(ProtectionStatus.ACTIVE);
            order.setProtection(protection);
        }

        return orderRepository.save(order);
    }

    private void createClaim(
        String claimNumber,
        Protection protection,
        User customer,
        ClaimReason reason,
        String description,
        ClaimStatus status,
        String adminRemarks,
        User reviewer,
        LocalDateTime reviewedAt
    ) {
        Claim claim = new Claim();
        claim.setClaimNumber(claimNumber);
        claim.setProtection(protection);
        claim.setUser(customer);
        claim.setClaimReason(reason);
        claim.setClaimDescription(description);
        claim.setClaimStatus(status);
        claim.setAdminRemarks(adminRemarks);
        claim.setReviewedBy(reviewer);
        claim.setReviewedAt(reviewedAt);
        Claim saved = claimRepository.save(claim);

        ClaimStatusHistory createdHistory = new ClaimStatusHistory();
        createdHistory.setClaim(saved);
        createdHistory.setOldStatus(null);
        createdHistory.setNewStatus(ClaimStatus.PENDING);
        createdHistory.setChangedBy(customer);
        createdHistory.setRemarks("Claim submitted by customer.");
        historyRepository.save(createdHistory);

        if (status != ClaimStatus.PENDING) {
            ClaimStatusHistory decidedHistory = new ClaimStatusHistory();
            decidedHistory.setClaim(saved);
            decidedHistory.setOldStatus(ClaimStatus.PENDING);
            decidedHistory.setNewStatus(status);
            decidedHistory.setChangedBy(reviewer);
            decidedHistory.setRemarks(adminRemarks);
            historyRepository.save(decidedHistory);
        }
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
