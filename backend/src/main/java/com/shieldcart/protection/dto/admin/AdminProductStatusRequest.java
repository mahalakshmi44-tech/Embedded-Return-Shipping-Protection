package com.shieldcart.protection.dto.admin;

import jakarta.validation.constraints.NotNull;

/**
 * Request DTO for soft-activating or deactivating a product (PRD Page 28 & 52).
 */
public record AdminProductStatusRequest(
    @NotNull(message = "Active status is required.")
    Boolean active
) {
}
