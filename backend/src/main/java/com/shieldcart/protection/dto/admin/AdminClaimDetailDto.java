package com.shieldcart.protection.dto.admin;

import com.shieldcart.protection.entity.enums.ClaimReason;
import com.shieldcart.protection.entity.enums.ClaimStatus;
import com.shieldcart.protection.entity.enums.OrderStatus;
import com.shieldcart.protection.entity.enums.ProtectionStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Full claim review detail DTO for administrator adjudication (PRD Page 32).
 */
public record AdminClaimDetailDto(
    Long claimId,
    String claimNumber,
    ClaimReason claimReason,
    String claimDescription,
    ClaimStatus claimStatus,
    String adminRemarks,
    boolean hasEvidence,
    String evidenceReference,
    LocalDateTime submittedDate,
    String reviewedByName,
    LocalDateTime reviewedAt,
    Long customerId,
    String customerName,
    String customerEmail,
    Long orderId,
    String orderNumber,
    LocalDateTime orderDate,
    OrderStatus orderStatus,
    BigDecimal orderSubtotal,
    BigDecimal orderTotal,
    Long protectionId,
    String protectionType,
    BigDecimal protectionFee,
    ProtectionStatus protectionStatus,
    List<AdminOrderItemDto> orderItems,
    List<ClaimStatusHistoryDto> statusHistory
) {
}
