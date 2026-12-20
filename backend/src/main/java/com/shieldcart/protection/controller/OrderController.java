package com.shieldcart.protection.controller;

import com.shieldcart.protection.dto.customer.CreateOrderRequest;
import com.shieldcart.protection.dto.customer.CustomerOrderDetailDto;
import com.shieldcart.protection.dto.customer.CustomerOrderSummaryDto;
import com.shieldcart.protection.security.AuthenticatedUserPrincipal;
import com.shieldcart.protection.service.customer.CustomerOrderService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/**
 * Customer order creation and retrieval REST endpoints (PRD Page 54).
 */
@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final CustomerOrderService orderService;

    public OrderController(CustomerOrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<CustomerOrderDetailDto> createOrder(
        @Valid @RequestBody CreateOrderRequest request,
        @AuthenticationPrincipal AuthenticatedUserPrincipal principal
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(orderService.createOrder(request, principal.getUserId()));
    }

    @GetMapping("/my-orders")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<List<CustomerOrderSummaryDto>> myOrders(
        @AuthenticationPrincipal AuthenticatedUserPrincipal principal
    ) {
        return ResponseEntity.ok(orderService.listMyOrders(principal.getUserId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<CustomerOrderDetailDto> getOrder(
        @PathVariable Long id,
        @AuthenticationPrincipal AuthenticatedUserPrincipal principal
    ) {
        return ResponseEntity.ok(orderService.getOrderDetail(id, principal));
    }
}
