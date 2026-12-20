package com.shieldcart.protection.dto.admin;

import com.shieldcart.protection.entity.enums.PricingModel;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Protection fee and policy configuration DTO (PRD Pages 30, 38).
 */
public record AdminProtectionConfigDto(
    Long configId,
    String planName,
    PricingModel pricingModel,
    BigDecimal percentageRate,
    BigDecimal fixedFee,
    BigDecimal tierLowThreshold,
    BigDecimal tierLowFee,
    BigDecimal tierHighFee,
    Integer claimWindowDays,
    boolean requireRejectRemarks,
    LocalDateTime updatedAt,
    String updatedByName
) {
}
