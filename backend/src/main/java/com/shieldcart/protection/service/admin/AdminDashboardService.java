package com.shieldcart.protection.service.admin;

import com.shieldcart.protection.dto.admin.AdminClaimSummaryDto;
import com.shieldcart.protection.dto.admin.AdminDashboardSummaryDto;
import com.shieldcart.protection.dto.admin.AdminOrderSummaryDto;
import com.shieldcart.protection.entity.Claim;
import com.shieldcart.protection.entity.Order;
import com.shieldcart.protection.entity.enums.ClaimStatus;
import com.shieldcart.protection.mapper.DtoMapper;
import com.shieldcart.protection.repository.ClaimRepository;
import com.shieldcart.protection.repository.OrderRepository;
import com.shieldcart.protection.repository.ProductRepository;
import com.shieldcart.protection.repository.ProtectionRepository;
import java.util.Comparator;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Computes consistent dashboard overview metrics from persisted data (PRD Page 27).
 */
@Service
@Transactional(readOnly = true)
public class AdminDashboardService {

    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final ProtectionRepository protectionRepository;
    private final ClaimRepository claimRepository;

    public AdminDashboardService(
        ProductRepository productRepository,
        OrderRepository orderRepository,
        ProtectionRepository protectionRepository,
        ClaimRepository claimRepository
    ) {
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
        this.protectionRepository = protectionRepository;
        this.claimRepository = claimRepository;
    }

    public AdminDashboardSummaryDto getDashboardSummary() {
        List<AdminClaimSummaryDto> recentClaims = claimRepository.findAll().stream()
            .sorted(Comparator.comparing(Claim::getSubmittedDate).reversed())
            .limit(5)
            .map(DtoMapper::toAdminClaimSummaryDto)
            .toList();

        List<AdminOrderSummaryDto> recentOrders = orderRepository.findAll().stream()
            .sorted(Comparator.comparing(Order::getOrderDate).reversed())
            .limit(5)
            .map(DtoMapper::toAdminOrderSummaryDto)
            .toList();

        return new AdminDashboardSummaryDto(
            productRepository.count(),
            productRepository.countByActiveTrue(),
            orderRepository.count(),
            protectionRepository.count(),
            claimRepository.count(),
            claimRepository.countByClaimStatus(ClaimStatus.PENDING),
            claimRepository.countByClaimStatus(ClaimStatus.APPROVED),
            claimRepository.countByClaimStatus(ClaimStatus.REJECTED),
            recentClaims,
            recentOrders
        );
    }
}
