package com.shieldcart.protection.dto.admin;

import com.shieldcart.protection.entity.enums.ClaimReason;
import com.shieldcart.protection.entity.enums.ClaimStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Claim summary row DTO for the admin claims queue (PRD Page 31).
 */
public record AdminClaimSummaryDto(
    Long claimId,
    String claimNumber,
    Long orderId,
    String orderNumber,
    Long customerId,
    String customerName,
    String customerEmail,
    ClaimReason claimReason,
    ClaimStatus claimStatus,
    BigDecimal orderTotal,
    BigDecimal protectionFee,
    LocalDateTime submittedDate,
    LocalDateTime reviewedAt
) {
}
