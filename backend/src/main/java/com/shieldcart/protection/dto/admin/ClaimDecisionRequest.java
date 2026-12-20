package com.shieldcart.protection.dto.admin;

import com.shieldcart.protection.entity.enums.ClaimStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Request DTO for administrator claim approve/reject decision (PRD Page 32-33, 56).
 */
public record ClaimDecisionRequest(
    @NotNull(message = "Decision is required (APPROVED or REJECTED).")
    ClaimStatus decision,

    @Size(max = 2000, message = "Admin remarks must not exceed 2000 characters.")
    String adminRemarks
) {
}
