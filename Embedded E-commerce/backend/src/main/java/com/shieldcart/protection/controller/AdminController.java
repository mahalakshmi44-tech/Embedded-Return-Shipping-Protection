package com.shieldcart.protection.controller;

import com.shieldcart.protection.entity.enums.ClaimStatus;
import com.shieldcart.protection.repository.ClaimRepository;
import com.shieldcart.protection.repository.OrderRepository;
import com.shieldcart.protection.repository.ProductRepository;
import com.shieldcart.protection.repository.ProtectionRepository;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Admin summary endpoint protected by ADMIN role check.
 */
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final ProtectionRepository protectionRepository;
    private final ClaimRepository claimRepository;

    public AdminController(
        ProductRepository productRepository,
        OrderRepository orderRepository,
        ProtectionRepository protectionRepository,
        ClaimRepository claimRepository
    ) {
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
        this.protectionRepository = protectionRepository;
        this.claimRepository = claimRepository;
    }

    @GetMapping("/summary")
    public ResponseEntity<Map<String, Object>> getSummary() {
        return ResponseEntity.ok(Map.of(
            "totalProducts", productRepository.count(),
            "totalOrders", orderRepository.count(),
            "protectedOrders", protectionRepository.count(),
            "pendingClaims", claimRepository.countByClaimStatus(ClaimStatus.PENDING)
        ));
    }
}
