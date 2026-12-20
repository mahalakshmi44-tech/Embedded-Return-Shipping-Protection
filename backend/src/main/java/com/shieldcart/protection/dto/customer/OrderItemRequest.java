package com.shieldcart.protection.dto.customer;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

/**
 * Line item input for quote calculation and order creation.
 */
public record OrderItemRequest(
    @NotNull(message = "Product ID is required.")
    Long productId,

    @NotNull(message = "Quantity is required.")
    @Min(value = 1, message = "Quantity must be at least 1.")
    @Max(value = 10, message = "Quantity cannot exceed 10 per item.")
    Integer quantity
) {
}
