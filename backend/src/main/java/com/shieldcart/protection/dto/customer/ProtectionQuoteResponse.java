package com.shieldcart.protection.dto.customer;

import com.shieldcart.protection.entity.enums.PricingModel;
import java.math.BigDecimal;

/**
 * Protection quote calculation result (PRD Page 53 & 56).
 */
public record ProtectionQuoteResponse(
    boolean protectionSelected,
    String planName,
    PricingModel pricingModel,
    BigDecimal subtotal,
    BigDecimal protectionFee,
    BigDecimal totalEstimate,
    String currency,
    Integer claimWindowDays
) {
}
