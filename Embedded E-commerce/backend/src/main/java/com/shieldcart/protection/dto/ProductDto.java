package com.shieldcart.protection.dto;

import java.math.BigDecimal;

/**
 * Public catalogue product DTO (PRD Page 44 & 52).
 */
public record ProductDto(
    Long productId,
    String productName,
    String description,
    BigDecimal price,
    String imageUrl,
    boolean active
) {
}
