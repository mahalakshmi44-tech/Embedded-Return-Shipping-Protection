package com.shieldcart.protection.dto.admin;

import com.shieldcart.protection.entity.enums.PricingModel;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

/**
 * Request DTO to update protection fee formula and claim policy rules.
 */
public record AdminProtectionConfigRequest(
    @NotBlank(message = "Plan name is required.")
    @Size(max = 60, message = "Plan name must not exceed 60 characters.")
    String planName,

    @NotNull(message = "Pricing model is required.")
    PricingModel pricingModel,

    @NotNull(message = "Percentage rate is required.")
    @DecimalMin(value = "0.00", message = "Percentage rate must be non-negative.")
    @Digits(integer = 4, fraction = 2, message = "Percentage rate format is invalid.")
    BigDecimal percentageRate,

    @NotNull(message = "Fixed fee is required.")
    @DecimalMin(value = "0.00", message = "Fixed fee must be non-negative.")
    @Digits(integer = 10, fraction = 2, message = "Fixed fee format is invalid.")
    BigDecimal fixedFee,

    @NotNull(message = "Tier threshold is required.")
    @DecimalMin(value = "0.00", message = "Tier threshold must be non-negative.")
    @Digits(integer = 10, fraction = 2, message = "Tier threshold format is invalid.")
    BigDecimal tierLowThreshold,

    @NotNull(message = "Lower tier fee is required.")
    @DecimalMin(value = "0.00", message = "Lower tier fee must be non-negative.")
    @Digits(integer = 10, fraction = 2, message = "Lower tier fee format is invalid.")
    BigDecimal tierLowFee,

    @NotNull(message = "Higher tier fee is required.")
    @DecimalMin(value = "0.00", message = "Higher tier fee must be non-negative.")
    @Digits(integer = 10, fraction = 2, message = "Higher tier fee format is invalid.")
    BigDecimal tierHighFee,

    @NotNull(message = "Claim window days is required.")
    @Min(value = 1, message = "Claim window must be at least 1 day.")
    @Max(value = 365, message = "Claim window must not exceed 365 days.")
    Integer claimWindowDays,

    boolean requireRejectRemarks
) {
}
