package com.shieldcart.protection.dto.admin;

import java.math.BigDecimal;

/**
 * Order line item snapshot DTO for admin inspection.
 */
public record AdminOrderItemDto(
    Long orderItemId,
    Long productId,
    String productName,
    Integer quantity,
    BigDecimal unitPrice,
    BigDecimal lineTotal
) {
}
