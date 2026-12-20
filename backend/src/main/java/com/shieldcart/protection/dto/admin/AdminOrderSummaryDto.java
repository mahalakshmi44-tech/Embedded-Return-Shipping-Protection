package com.shieldcart.protection.dto.admin;

import com.shieldcart.protection.entity.enums.OrderStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Order summary row DTO for the admin order management table (PRD Page 29).
 */
public record AdminOrderSummaryDto(
    Long orderId,
    String orderNumber,
    Long customerId,
    String customerName,
    String customerEmail,
    LocalDateTime orderDate,
    BigDecimal subtotal,
    BigDecimal protectionFee,
    BigDecimal totalAmount,
    OrderStatus orderStatus,
    boolean protectionSelected,
    String protectionStatus
) {
}
