package com.shieldcart.protection.dto.admin;

import com.shieldcart.protection.entity.enums.OrderStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Full order detail DTO for admin order inspection (PRD Page 29).
 */
public record AdminOrderDetailDto(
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
    List<AdminOrderItemDto> items,
    AdminProtectionDto protection
) {
}
