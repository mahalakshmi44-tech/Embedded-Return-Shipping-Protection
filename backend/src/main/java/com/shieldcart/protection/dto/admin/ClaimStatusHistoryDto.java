package com.shieldcart.protection.dto.admin;

import com.shieldcart.protection.entity.enums.ClaimStatus;
import java.time.LocalDateTime;

/**
 * Audit history entry DTO for claim status transitions (PRD Page 48).
 */
public record ClaimStatusHistoryDto(
    Long historyId,
    ClaimStatus oldStatus,
    ClaimStatus newStatus,
    String changedByName,
    LocalDateTime changedAt,
    String remarks
) {
}
