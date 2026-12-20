package com.shieldcart.protection.mapper;

import com.shieldcart.protection.dto.ProductDto;
import com.shieldcart.protection.dto.UserSummaryDto;
import com.shieldcart.protection.dto.admin.*;
import com.shieldcart.protection.entity.*;
import java.math.BigDecimal;
import java.util.List;

/**
 * Entity-to-DTO mapper utilities (PRD Page 59).
 */
public final class DtoMapper {

    private DtoMapper() {
    }

    public static UserSummaryDto toUserSummary(User user) {
        return new UserSummaryDto(
            user.getUserId(),
            user.getName(),
            user.getEmail(),
            user.getRole()
        );
    }

    public static ProductDto toProductDto(Product product) {
        return new ProductDto(
            product.getProductId(),
            product.getProductName(),
            product.getDescription(),
            product.getPrice(),
            product.getImageUrl(),
            product.isActive()
        );
    }

    public static AdminOrderItemDto toAdminOrderItemDto(OrderItem item) {
        BigDecimal lineTotal = item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
        return new AdminOrderItemDto(
            item.getOrderItemId(),
            item.getProduct().getProductId(),
            item.getProduct().getProductName(),
            item.getQuantity(),
            item.getUnitPrice(),
            lineTotal
        );
    }

    public static AdminProtectionDto toAdminProtectionDto(Protection protection) {
        Order order = protection.getOrder();
        User customer = order.getUser();
        return new AdminProtectionDto(
            protection.getProtectionId(),
            order.getOrderId(),
            order.getOrderNumber(),
            customer.getUserId(),
            customer.getName(),
            customer.getEmail(),
            protection.getProtectionType(),
            protection.getProtectionFee(),
            protection.getProtectionStatus(),
            protection.getCreatedAt()
        );
    }

    public static AdminOrderSummaryDto toAdminOrderSummaryDto(Order order) {
        Protection protection = order.getProtection();
        boolean hasProtection = protection != null;
        return new AdminOrderSummaryDto(
            order.getOrderId(),
            order.getOrderNumber(),
            order.getUser().getUserId(),
            order.getUser().getName(),
            order.getUser().getEmail(),
            order.getOrderDate(),
            order.getSubtotal(),
            order.getProtectionFee(),
            order.getTotalAmount(),
            order.getOrderStatus(),
            hasProtection,
            hasProtection ? protection.getProtectionStatus().name() : "NONE"
        );
    }

    public static AdminOrderDetailDto toAdminOrderDetailDto(Order order) {
        List<AdminOrderItemDto> items = order.getItems().stream()
            .map(DtoMapper::toAdminOrderItemDto)
            .toList();
        AdminProtectionDto protectionDto = order.getProtection() != null
            ? toAdminProtectionDto(order.getProtection())
            : null;
        return new AdminOrderDetailDto(
            order.getOrderId(),
            order.getOrderNumber(),
            order.getUser().getUserId(),
            order.getUser().getName(),
            order.getUser().getEmail(),
            order.getOrderDate(),
            order.getSubtotal(),
            order.getProtectionFee(),
            order.getTotalAmount(),
            order.getOrderStatus(),
            items,
            protectionDto
        );
    }

    public static AdminProtectionConfigDto toAdminProtectionConfigDto(ProtectionConfig config) {
        return new AdminProtectionConfigDto(
            config.getConfigId(),
            config.getPlanName(),
            config.getPricingModel(),
            config.getPercentageRate(),
            config.getFixedFee(),
            config.getTierLowThreshold(),
            config.getTierLowFee(),
            config.getTierHighFee(),
            config.getClaimWindowDays(),
            config.isRequireRejectRemarks(),
            config.getUpdatedAt(),
            config.getUpdatedBy() != null ? config.getUpdatedBy().getName() : "System"
        );
    }

    public static ClaimStatusHistoryDto toClaimStatusHistoryDto(ClaimStatusHistory history) {
        return new ClaimStatusHistoryDto(
            history.getHistoryId(),
            history.getOldStatus(),
            history.getNewStatus(),
            history.getChangedBy() != null ? history.getChangedBy().getName() : "System",
            history.getChangedAt(),
            history.getRemarks()
        );
    }

    public static AdminClaimSummaryDto toAdminClaimSummaryDto(Claim claim) {
        Protection protection = claim.getProtection();
        Order order = protection.getOrder();
        User customer = claim.getUser();
        return new AdminClaimSummaryDto(
            claim.getClaimId(),
            claim.getClaimNumber(),
            order.getOrderId(),
            order.getOrderNumber(),
            customer.getUserId(),
            customer.getName(),
            customer.getEmail(),
            claim.getClaimReason(),
            claim.getClaimStatus(),
            order.getTotalAmount(),
            protection.getProtectionFee(),
            claim.getSubmittedDate(),
            claim.getReviewedAt()
        );
    }
}
