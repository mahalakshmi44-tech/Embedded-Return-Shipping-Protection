package com.shieldcart.protection.dto.admin;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

/**
 * Request DTO for creating or updating a product in the admin catalogue (PRD Page 28 & Appendix B).
 */
public record AdminProductRequest(
    @NotBlank(message = "Product name is required.")
    @Size(min = 2, max = 160, message = "Product name must be between 2 and 160 characters.")
    String productName,

    @Size(max = 4000, message = "Description must not exceed 4000 characters.")
    String description,

    @NotNull(message = "Price is required.")
    @DecimalMin(value = "0.00", inclusive = true, message = "Price must be non-negative.")
    @Digits(integer = 10, fraction = 2, message = "Price must have at most 2 decimal places.")
    BigDecimal price,

    @Size(max = 500, message = "Image URL must not exceed 500 characters.")
    String imageUrl,

    Boolean active
) {
}
