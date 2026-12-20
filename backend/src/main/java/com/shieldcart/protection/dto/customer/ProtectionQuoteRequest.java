package com.shieldcart.protection.dto.customer;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import java.math.BigDecimal;
import java.util.List;

/**
 * Protection quote request payload (PRD Page 53 & 56).
 */
public record ProtectionQuoteRequest(
    @Valid
    List<OrderItemRequest> items,

    @DecimalMin(value = "0.01", message = "Subtotal must be positive.")
    BigDecimal subtotal,

    boolean protectionSelected
) {
}
