package com.shieldcart.protection.dto.admin;

import com.shieldcart.protection.entity.enums.ProtectionStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Protection record DTO for admin monitoring and order context (PRD Page 30).
 */
public record AdminProtectionDto(
    Long protectionId,
    Long orderId,
    String orderNumber,
    Long customerId,
    String customerName,
    String customerEmail,
    String protectionType,
    BigDecimal protectionFee,
    ProtectionStatus protectionStatus,
    LocalDateTime createdAt
) {
}
