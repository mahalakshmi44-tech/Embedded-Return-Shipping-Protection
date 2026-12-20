package com.shieldcart.protection.dto.customer;

import com.shieldcart.protection.dto.admin.ClaimStatusHistoryDto;
import com.shieldcart.protection.entity.enums.ClaimReason;
import com.shieldcart.protection.entity.enums.ClaimStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Customer-visible claim detail DTO (PRD Page 25 & 34).
 * Never exposes internal server filesystem paths or private admin-only metadata.
 */
public record CustomerClaimDetailDto(
    Long claimId,
    String claimNumber,
    Long orderId,
    String orderNumber,
    LocalDateTime orderDate,
    BigDecimal orderTotal,
    String protectionType,
    BigDecimal protectionFee,
    ClaimReason claimReason,
    String claimDescription,
    ClaimStatus claimStatus,
    boolean hasEvidence,
    String evidenceReference,
    String adminRemarks,
    LocalDateTime submittedDate,
    LocalDateTime reviewedAt,
    List<ClaimStatusHistoryDto> statusHistory
) {
}
