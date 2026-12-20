package com.shieldcart.protection.dto.customer;

import com.shieldcart.protection.entity.enums.OrderStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Customer order list item DTO (PRD Page 23).
 */
public record CustomerOrderSummaryDto(
    Long orderId,
    String orderNumber,
    LocalDateTime orderDate,
    BigDecimal subtotal,
    BigDecimal protectionFee,
    BigDecimal totalAmount,
    OrderStatus orderStatus,
    boolean protectionSelected,
    String protectionStatus,
    int claimCount,
    boolean eligibleForClaim,
    String ineligibleReason
) {
}
