package com.shieldcart.protection.controller;

import com.shieldcart.protection.dto.ProductDto;
import com.shieldcart.protection.dto.admin.*;
import com.shieldcart.protection.entity.enums.ClaimReason;
import com.shieldcart.protection.entity.enums.ClaimStatus;
import com.shieldcart.protection.entity.enums.OrderStatus;
import com.shieldcart.protection.entity.enums.ProtectionStatus;
import com.shieldcart.protection.security.AuthenticatedUserPrincipal;
import com.shieldcart.protection.service.admin.*;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/**
 * Administrator REST endpoints protected by ADMIN role (PRD Pages 15, 27-33, 52-55).
 */
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminDashboardService dashboardService;
    private final AdminProductService productService;
    private final AdminOrderService orderService;
    private final AdminProtectionService protectionService;
    private final AdminClaimService claimService;

    public AdminController(
        AdminDashboardService dashboardService,
        AdminProductService productService,
        AdminOrderService orderService,
        AdminProtectionService protectionService,
        AdminClaimService claimService
    ) {
        this.dashboardService = dashboardService;
        this.productService = productService;
        this.orderService = orderService;
        this.protectionService = protectionService;
        this.claimService = claimService;
    }

    @GetMapping("/summary")
    public ResponseEntity<AdminDashboardSummaryDto> getSummary() {
        return ResponseEntity.ok(dashboardService.getDashboardSummary());
    }

    // --- Product Management ---

    @GetMapping("/products")
    public ResponseEntity<List<ProductDto>> listProducts(
        @RequestParam(required = false) String q,
        @RequestParam(required = false) Boolean active
    ) {
        return ResponseEntity.ok(productService.listAllProducts(q, active));
    }

    @PostMapping("/products")
    public ResponseEntity<ProductDto> createProduct(@Valid @RequestBody AdminProductRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(productService.createProduct(request));
    }

    @PutMapping("/products/{id}")
    public ResponseEntity<ProductDto> updateProduct(
        @PathVariable Long id,
        @Valid @RequestBody AdminProductRequest request
    ) {
        return ResponseEntity.ok(productService.updateProduct(id, request));
    }

    @PatchMapping("/products/{id}/status")
    public ResponseEntity<ProductDto> updateProductStatus(
        @PathVariable Long id,
        @Valid @RequestBody AdminProductStatusRequest request
    ) {
        return ResponseEntity.ok(productService.updateProductStatus(id, request.active()));
    }

    // --- Order Management ---

    @GetMapping("/orders")
    public ResponseEntity<PagedResponse<AdminOrderSummaryDto>> listOrders(
        @RequestParam(required = false) String q,
        @RequestParam(required = false) OrderStatus status,
        @RequestParam(required = false) Boolean protectedOnly,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size
    ) {
        return ResponseEntity.ok(orderService.listOrders(q, status, protectedOnly, fromDate, toDate, page, size));
    }

    @GetMapping("/orders/{id}")
    public ResponseEntity<AdminOrderDetailDto> getOrderDetail(@PathVariable Long id) {
        return ResponseEntity.ok(orderService.getOrderDetail(id));
    }

    // --- Protection Records & Configuration ---

    @GetMapping("/protections")
    public ResponseEntity<PagedResponse<AdminProtectionDto>> listProtections(
        @RequestParam(required = false) String q,
        @RequestParam(required = false) ProtectionStatus status,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size
    ) {
        return ResponseEntity.ok(protectionService.listProtectionRecords(q, status, page, size));
    }

    @GetMapping("/protection-config")
    public ResponseEntity<AdminProtectionConfigDto> getProtectionConfig() {
        return ResponseEntity.ok(protectionService.getConfig());
    }

    @PutMapping("/protection-config")
    public ResponseEntity<AdminProtectionConfigDto> updateProtectionConfig(
        @Valid @RequestBody AdminProtectionConfigRequest request,
        @AuthenticationPrincipal AuthenticatedUserPrincipal principal
    ) {
        return ResponseEntity.ok(protectionService.updateConfig(request, principal.getUserId()));
    }

    // --- Claims Queue & Review ---

    @GetMapping("/claims")
    public ResponseEntity<PagedResponse<AdminClaimSummaryDto>> listClaims(
        @RequestParam(required = false) String q,
        @RequestParam(required = false) ClaimStatus status,
        @RequestParam(required = false) ClaimReason reason,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size
    ) {
        return ResponseEntity.ok(claimService.listClaims(q, status, reason, fromDate, toDate, page, size));
    }

    @GetMapping("/claims/{id}")
    public ResponseEntity<AdminClaimDetailDto> getClaimDetail(@PathVariable Long id) {
        return ResponseEntity.ok(claimService.getClaimDetail(id));
    }

    @PutMapping("/claims/{id}")
    public ResponseEntity<AdminClaimDetailDto> decideClaim(
        @PathVariable Long id,
        @Valid @RequestBody ClaimDecisionRequest request,
        @AuthenticationPrincipal AuthenticatedUserPrincipal principal
    ) {
        return ResponseEntity.ok(claimService.decideClaim(id, request, principal.getUserId()));
    }
}
