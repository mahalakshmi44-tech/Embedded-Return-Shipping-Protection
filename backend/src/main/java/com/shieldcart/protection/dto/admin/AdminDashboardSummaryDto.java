package com.shieldcart.protection.dto.admin;

import java.util.List;

/**
 * Dashboard operational summary DTO (PRD Page 27).
 */
public record AdminDashboardSummaryDto(
    long totalProducts,
    long activeProducts,
    long totalOrders,
    long protectedOrders,
    long totalClaims,
    long pendingClaims,
    long approvedClaims,
    long rejectedClaims,
    List<AdminClaimSummaryDto> recentClaims,
    List<AdminOrderSummaryDto> recentOrders
) {
}
