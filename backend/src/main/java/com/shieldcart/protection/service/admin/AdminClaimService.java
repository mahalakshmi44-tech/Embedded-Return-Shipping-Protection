package com.shieldcart.protection.service.admin;

import com.shieldcart.protection.dto.admin.*;
import com.shieldcart.protection.entity.*;
import com.shieldcart.protection.entity.enums.ClaimReason;
import com.shieldcart.protection.entity.enums.ClaimStatus;
import com.shieldcart.protection.exception.ConflictException;
import com.shieldcart.protection.exception.ResourceNotFoundException;
import com.shieldcart.protection.mapper.DtoMapper;
import com.shieldcart.protection.repository.ClaimRepository;
import com.shieldcart.protection.repository.ClaimStatusHistoryRepository;
import com.shieldcart.protection.repository.ProtectionConfigRepository;
import com.shieldcart.protection.repository.UserRepository;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Admin claims queue, review, and decision lifecycle service (PRD Pages 31-33, 41, 48).
 */
@Service
public class AdminClaimService {

    private final ClaimRepository claimRepository;
    private final ClaimStatusHistoryRepository historyRepository;
    private final ProtectionConfigRepository configRepository;
    private final UserRepository userRepository;

    public AdminClaimService(
        ClaimRepository claimRepository,
        ClaimStatusHistoryRepository historyRepository,
        ProtectionConfigRepository configRepository,
        UserRepository userRepository
    ) {
        this.claimRepository = claimRepository;
        this.historyRepository = historyRepository;
        this.configRepository = configRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public PagedResponse<AdminClaimSummaryDto> listClaims(
        String query,
        ClaimStatus status,
        ClaimReason reason,
        LocalDate fromDate,
        LocalDate toDate,
        int page,
        int size
    ) {
        String normalized = query == null ? "" : query.trim().toLowerCase();
        int safePage = Math.max(0, page);
        int safeSize = Math.min(100, Math.max(1, size));

        // Sort PENDING claims first, then newest submittedDate first (PRD Page 31)
        Comparator<Claim> queueOrder = Comparator
            .comparing((Claim c) -> c.getClaimStatus() != ClaimStatus.PENDING)
            .thenComparing(Claim::getSubmittedDate, Comparator.reverseOrder());

        List<AdminClaimSummaryDto> filtered = claimRepository.findAll().stream()
            .sorted(queueOrder)
            .filter(c -> status == null || c.getClaimStatus() == status)
            .filter(c -> reason == null || c.getClaimReason() == reason)
            .filter(c -> fromDate == null || !c.getSubmittedDate().toLocalDate().isBefore(fromDate))
            .filter(c -> toDate == null || !c.getSubmittedDate().toLocalDate().isAfter(toDate))
            .filter(c -> normalized.isEmpty()
                || c.getClaimNumber().toLowerCase().contains(normalized)
                || c.getProtection().getOrder().getOrderNumber().toLowerCase().contains(normalized)
                || c.getUser().getName().toLowerCase().contains(normalized)
                || c.getUser().getEmail().toLowerCase().contains(normalized))
            .map(DtoMapper::toAdminClaimSummaryDto)
            .toList();

        int totalElements = filtered.size();
        int totalPages = totalElements == 0 ? 1 : (int) Math.ceil((double) totalElements / safeSize);
        int fromIndex = Math.min(safePage * safeSize, totalElements);
        int toIndex = Math.min(fromIndex + safeSize, totalElements);
        return new PagedResponse<>(filtered.subList(fromIndex, toIndex), safePage, safeSize, totalElements, totalPages);
    }

    @Transactional(readOnly = true)
    public AdminClaimDetailDto getClaimDetail(Long claimId) {
        Claim claim = claimRepository.findById(claimId)
            .orElseThrow(() -> new ResourceNotFoundException("Claim not found."));
        return toDetailDto(claim);
    }

    @Transactional
    public AdminClaimDetailDto decideClaim(Long claimId, ClaimDecisionRequest request, Long adminUserId) {
        if (request.decision() != ClaimStatus.APPROVED && request.decision() != ClaimStatus.REJECTED) {
            throw new IllegalArgumentException("Decision must be APPROVED or REJECTED.");
        }

        Claim claim = claimRepository.findById(claimId)
            .orElseThrow(() -> new ResourceNotFoundException("Claim not found."));

        if (claim.getClaimStatus() != ClaimStatus.PENDING) {
            throw new ConflictException("Only PENDING claims can be approved or rejected.");
        }

        String trimmedRemarks = request.adminRemarks() == null ? "" : request.adminRemarks().trim();
        boolean requireRejectRemarks = configRepository.findTopByOrderByConfigIdAsc()
            .map(ProtectionConfig::isRequireRejectRemarks)
            .orElse(true);

        if (request.decision() == ClaimStatus.REJECTED && requireRejectRemarks && trimmedRemarks.isEmpty()) {
            throw new IllegalArgumentException("Admin remarks are required when rejecting a claim.");
        }

        User admin = userRepository.findById(adminUserId)
            .orElseThrow(() -> new ResourceNotFoundException("Administrator account not found."));

        ClaimStatus previousStatus = claim.getClaimStatus();
        claim.setClaimStatus(request.decision());
        claim.setAdminRemarks(trimmedRemarks.isEmpty() ? null : trimmedRemarks);
        claim.setReviewedBy(admin);
        claim.setReviewedAt(LocalDateTime.now());
        Claim saved = claimRepository.save(claim);

        ClaimStatusHistory history = new ClaimStatusHistory();
        history.setClaim(saved);
        history.setOldStatus(previousStatus);
        history.setNewStatus(request.decision());
        history.setChangedBy(admin);
        history.setRemarks(trimmedRemarks.isEmpty() ? "Decision recorded by administrator." : trimmedRemarks);
        historyRepository.save(history);

        return toDetailDto(saved);
    }

    private AdminClaimDetailDto toDetailDto(Claim claim) {
        Protection protection = claim.getProtection();
        Order order = protection.getOrder();
        User customer = claim.getUser();
        List<AdminOrderItemDto> items = order.getItems().stream()
            .map(DtoMapper::toAdminOrderItemDto)
            .toList();
        List<ClaimStatusHistoryDto> history = historyRepository.findByClaimClaimIdOrderByChangedAtDesc(claim.getClaimId())
            .stream()
            .map(DtoMapper::toClaimStatusHistoryDto)
            .toList();

        boolean hasEvidence = claim.getEvidencePath() != null && !claim.getEvidencePath().isBlank();
        String evidenceRef = hasEvidence ? extractSafeFilename(claim.getEvidencePath()) : null;

        return new AdminClaimDetailDto(
            claim.getClaimId(),
            claim.getClaimNumber(),
            claim.getClaimReason(),
            claim.getClaimDescription(),
            claim.getClaimStatus(),
            claim.getAdminRemarks(),
            hasEvidence,
            evidenceRef,
            claim.getSubmittedDate(),
            claim.getReviewedBy() != null ? claim.getReviewedBy().getName() : null,
            claim.getReviewedAt(),
            customer.getUserId(),
            customer.getName(),
            customer.getEmail(),
            order.getOrderId(),
            order.getOrderNumber(),
            order.getOrderDate(),
            order.getOrderStatus(),
            order.getSubtotal(),
            order.getTotalAmount(),
            protection.getProtectionId(),
            protection.getProtectionType(),
            protection.getProtectionFee(),
            protection.getProtectionStatus(),
            items,
            history
        );
    }

    private String extractSafeFilename(String path) {
        int slash = Math.max(path.lastIndexOf('/'), path.lastIndexOf('\\'));
        return slash >= 0 ? path.substring(slash + 1) : path;
    }
}
