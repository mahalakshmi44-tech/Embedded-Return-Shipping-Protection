package com.shieldcart.protection.service.admin;

import com.shieldcart.protection.dto.admin.AdminProtectionConfigDto;
import com.shieldcart.protection.dto.admin.AdminProtectionConfigRequest;
import com.shieldcart.protection.dto.admin.AdminProtectionDto;
import com.shieldcart.protection.dto.admin.PagedResponse;
import com.shieldcart.protection.entity.Protection;
import com.shieldcart.protection.entity.ProtectionConfig;
import com.shieldcart.protection.entity.User;
import com.shieldcart.protection.entity.enums.ProtectionStatus;
import com.shieldcart.protection.exception.ResourceNotFoundException;
import com.shieldcart.protection.mapper.DtoMapper;
import com.shieldcart.protection.repository.ProtectionConfigRepository;
import com.shieldcart.protection.repository.ProtectionRepository;
import com.shieldcart.protection.repository.UserRepository;
import java.util.Comparator;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Admin protection records and fee configuration service (PRD Pages 30, 38).
 */
@Service
public class AdminProtectionService {

    private final ProtectionRepository protectionRepository;
    private final ProtectionConfigRepository configRepository;
    private final UserRepository userRepository;

    public AdminProtectionService(
        ProtectionRepository protectionRepository,
        ProtectionConfigRepository configRepository,
        UserRepository userRepository
    ) {
        this.protectionRepository = protectionRepository;
        this.configRepository = configRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public PagedResponse<AdminProtectionDto> listProtectionRecords(
        String query,
        ProtectionStatus status,
        int page,
        int size
    ) {
        String normalized = query == null ? "" : query.trim().toLowerCase();
        int safePage = Math.max(0, page);
        int safeSize = Math.min(100, Math.max(1, size));

        List<AdminProtectionDto> filtered = protectionRepository.findAll().stream()
            .sorted(Comparator.comparing(Protection::getCreatedAt).reversed())
            .filter(p -> status == null || p.getProtectionStatus() == status)
            .filter(p -> normalized.isEmpty()
                || p.getOrder().getOrderNumber().toLowerCase().contains(normalized)
                || String.valueOf(p.getProtectionId()).equals(normalized)
                || p.getOrder().getUser().getName().toLowerCase().contains(normalized)
                || p.getOrder().getUser().getEmail().toLowerCase().contains(normalized))
            .map(DtoMapper::toAdminProtectionDto)
            .toList();

        int totalElements = filtered.size();
        int totalPages = totalElements == 0 ? 1 : (int) Math.ceil((double) totalElements / safeSize);
        int fromIndex = Math.min(safePage * safeSize, totalElements);
        int toIndex = Math.min(fromIndex + safeSize, totalElements);
        return new PagedResponse<>(filtered.subList(fromIndex, toIndex), safePage, safeSize, totalElements, totalPages);
    }

    @Transactional
    public AdminProtectionConfigDto getConfig() {
        ProtectionConfig config = configRepository.findTopByOrderByConfigIdAsc()
            .orElseGet(() -> configRepository.save(new ProtectionConfig()));
        return DtoMapper.toAdminProtectionConfigDto(config);
    }

    @Transactional
    public AdminProtectionConfigDto updateConfig(AdminProtectionConfigRequest request, Long adminUserId) {
        ProtectionConfig config = configRepository.findTopByOrderByConfigIdAsc()
            .orElseGet(ProtectionConfig::new);
        User admin = userRepository.findById(adminUserId)
            .orElseThrow(() -> new ResourceNotFoundException("Administrator user not found."));

        config.setPlanName(request.planName().trim());
        config.setPricingModel(request.pricingModel());
        config.setPercentageRate(request.percentageRate());
        config.setFixedFee(request.fixedFee());
        config.setTierLowThreshold(request.tierLowThreshold());
        config.setTierLowFee(request.tierLowFee());
        config.setTierHighFee(request.tierHighFee());
        config.setClaimWindowDays(request.claimWindowDays());
        config.setRequireRejectRemarks(request.requireRejectRemarks());
        config.setUpdatedBy(admin);

        return DtoMapper.toAdminProtectionConfigDto(configRepository.save(config));
    }
}
