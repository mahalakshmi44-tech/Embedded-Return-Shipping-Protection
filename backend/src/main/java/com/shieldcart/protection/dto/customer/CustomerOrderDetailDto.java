package com.shieldcart.protection.dto.customer;

import com.shieldcart.protection.dto.admin.AdminOrderItemDto;
import com.shieldcart.protection.entity.enums.OrderStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Customer order confirmation and detail DTO (PRD Page 22-23).
 */
public record CustomerOrderDetailDto(
    Long orderId,
    String orderNumber,
    LocalDateTime orderDate,
    BigDecimal subtotal,
    BigDecimal protectionFee,
    BigDecimal totalAmount,
    OrderStatus orderStatus,
    boolean protectionSelected,
    String protectionType,
    String protectionStatus,
    boolean eligibleForClaim,
    String ineligibleReason,
    List<AdminOrderItemDto> items,
    List<CustomerClaimSummaryDto> claims
) {
}
