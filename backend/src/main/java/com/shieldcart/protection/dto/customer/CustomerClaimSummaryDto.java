package com.shieldcart.protection.dto.customer;

import com.shieldcart.protection.entity.enums.ClaimReason;
import com.shieldcart.protection.entity.enums.ClaimStatus;
import java.time.LocalDateTime;

/**
 * Customer claim list summary DTO (PRD Page 25).
 */
public record CustomerClaimSummaryDto(
    Long claimId,
    String claimNumber,
    Long orderId,
    String orderNumber,
    ClaimReason claimReason,
    ClaimStatus claimStatus,
    LocalDateTime submittedDate,
    LocalDateTime reviewedAt
) {
}
