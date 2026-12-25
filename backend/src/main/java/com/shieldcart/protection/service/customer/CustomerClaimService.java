package com.shieldcart.protection.service.customer;

import com.shieldcart.protection.dto.admin.ClaimStatusHistoryDto;
import com.shieldcart.protection.dto.customer.CustomerClaimDetailDto;
import com.shieldcart.protection.dto.customer.CustomerClaimSummaryDto;
import com.shieldcart.protection.entity.*;
import com.shieldcart.protection.entity.enums.*;
import com.shieldcart.protection.exception.ConflictException;
import com.shieldcart.protection.exception.ResourceNotFoundException;
import com.shieldcart.protection.mapper.DtoMapper;
import com.shieldcart.protection.repository.ClaimRepository;
import com.shieldcart.protection.repository.ClaimStatusHistoryRepository;
import com.shieldcart.protection.repository.OrderRepository;
import com.shieldcart.protection.security.AuthenticatedUserPrincipal;
import java.time.LocalDateTime;
import java.time.Year;
import java.util.List;
import java.util.UUID;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

/**
 * Customer claim submission, tracking, and ownership-verified retrieval service (PRD Pages 24-25, 39-41, 55, 63).
 */
@Service
public class CustomerClaimService {

    private final ClaimRepository claimRepository;
    private final ClaimStatusHistoryRepository historyRepository;
    private final OrderRepository orderRepository;
    private final ProtectionQuoteService quoteService;
    private final EvidenceStorageService evidenceStorageService;

    public CustomerClaimService(
        ClaimRepository claimRepository,
        ClaimStatusHistoryRepository historyRepository,
        OrderRepository orderRepository,
        ProtectionQuoteService quoteService,
        EvidenceStorageService evidenceStorageService
    ) {
        this.claimRepository = claimRepository;
        this.historyRepository = historyRepository;
        this.orderRepository = orderRepository;
        this.quoteService = quoteService;
        this.evidenceStorageService = evidenceStorageService;
    }

    @Transactional
    public CustomerClaimDetailDto submitClaim(
        Long orderId,
        String reasonRaw,
        String descriptionRaw,
        MultipartFile evidenceFile,
        Long customerId
    ) {
        if (orderId == null) {
            throw new IllegalArgumentException("Order ID is required.");
        }
        ClaimReason reason = parseReason(reasonRaw);
        String description = validateDescription(descriptionRaw);

        Order order = orderRepository.findById(orderId)
            .orElseThrow(() -> new ResourceNotFoundException("Order not found."));

        if (!order.getUser().getUserId().equals(customerId)) {
            throw new AccessDeniedException("You cannot submit a claim against another customer's order.");
        }
        if (order.getOrderStatus() != OrderStatus.PLACED) {
            throw new IllegalArgumentException("Claims cannot be submitted for cancelled orders.");
        }

        Protection protection = order.getProtection();
        if (protection == null || protection.getProtectionStatus() != ProtectionStatus.ACTIVE) {
            throw new IllegalArgumentException("This order does not have active shipping protection.");
        }

        int claimWindowDays = quoteService.getActiveConfig().getClaimWindowDays();
        if (LocalDateTime.now().isAfter(order.getOrderDate().plusDays(claimWindowDays))) {
            throw new IllegalArgumentException("The " + claimWindowDays + "-day claim filing window has expired.");
        }

        if (claimRepository.existsByProtectionProtectionId(protection.getProtectionId())) {
            throw new ConflictException("A claim has already been submitted for this protected order.");
        }

        String storedEvidenceName = evidenceStorageService.storeEvidence(evidenceFile);

        Claim claim = new Claim();
        claim.setClaimNumber(generateClaimNumber());
        claim.setProtection(protection);
        claim.setUser(order.getUser());
        claim.setClaimReason(reason);
        claim.setClaimDescription(description);
        claim.setEvidencePath(storedEvidenceName);
        claim.setClaimStatus(ClaimStatus.PENDING);

        Claim saved = claimRepository.save(claim);

        ClaimStatusHistory history = new ClaimStatusHistory();
        history.setClaim(saved);
        history.setOldStatus(null);
        history.setNewStatus(ClaimStatus.PENDING);
        history.setChangedBy(order.getUser());
        history.setRemarks("Claim submitted by customer.");
        historyRepository.save(history);

        return toCustomerClaimDetail(saved);
    }

    @Transactional(readOnly = true)
    public List<CustomerClaimSummaryDto> listMyClaims(Long customerId) {
        return claimRepository.findByUserUserIdOrderBySubmittedDateDesc(customerId).stream()
            .map(claim -> {
                Order order = claim.getProtection().getOrder();
                return new CustomerClaimSummaryDto(
                    claim.getClaimId(),
                    claim.getClaimNumber(),
                    order.getOrderId(),
                    order.getOrderNumber(),
                    claim.getClaimReason(),
                    claim.getClaimStatus(),
                    claim.getSubmittedDate(),
                    claim.getReviewedAt()
                );
            })
            .toList();
    }

    @Transactional(readOnly = true)
    public CustomerClaimDetailDto getClaimDetail(Long claimId, AuthenticatedUserPrincipal principal) {
        Claim claim = loadAuthorizedClaim(claimId, principal);
        return toCustomerClaimDetail(claim);
    }

    @Transactional(readOnly = true)
    public EvidenceStorageService.EvidenceResource loadClaimEvidence(Long claimId, AuthenticatedUserPrincipal principal) {
        Claim claim = loadAuthorizedClaim(claimId, principal);
        return evidenceStorageService.loadEvidence(claim.getEvidencePath());
    }

    private Claim loadAuthorizedClaim(Long claimId, AuthenticatedUserPrincipal principal) {
        Claim claim = claimRepository.findById(claimId)
            .orElseThrow(() -> new ResourceNotFoundException("Claim not found."));
        if (principal.getRole() != UserRole.ADMIN && !claim.getUser().getUserId().equals(principal.getUserId())) {
            throw new AccessDeniedException("You do not have permission to access this claim.");
        }
        return claim;
    }

    private ClaimReason parseReason(String reasonRaw) {
        if (reasonRaw == null || reasonRaw.isBlank()) {
            throw new IllegalArgumentException("Claim reason is required (LOST, STOLEN, DAMAGED, or RETURN_SHIPPING).");
        }
        try {
            return ClaimReason.valueOf(reasonRaw.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new IllegalArgumentException(
                "Unsupported claim reason. Allowed values: LOST, STOLEN, DAMAGED, RETURN_SHIPPING."
            );
        }
    }

    private String validateDescription(String descriptionRaw) {
        String trimmed = descriptionRaw == null ? "" : descriptionRaw.trim();
        if (trimmed.length() < 10 || trimmed.length() > 2000) {
            throw new IllegalArgumentException("Incident description must be between 10 and 2000 characters.");
        }
        return trimmed;
    }

    private CustomerClaimDetailDto toCustomerClaimDetail(Claim claim) {
        Protection protection = claim.getProtection();
        Order order = protection.getOrder();
        List<ClaimStatusHistoryDto> history = historyRepository.findByClaimClaimIdOrderByChangedAtDesc(claim.getClaimId())
            .stream()
            .map(DtoMapper::toClaimStatusHistoryDto)
            .toList();

        boolean hasEvidence = claim.getEvidencePath() != null && !claim.getEvidencePath().isBlank();
        return new CustomerClaimDetailDto(
            claim.getClaimId(),
            claim.getClaimNumber(),
            order.getOrderId(),
            order.getOrderNumber(),
            order.getOrderDate(),
            order.getTotalAmount(),
            protection.getProtectionType(),
            protection.getProtectionFee(),
            claim.getClaimReason(),
            claim.getClaimDescription(),
            claim.getClaimStatus(),
            hasEvidence,
            hasEvidence ? claim.getEvidencePath() : null,
            claim.getAdminRemarks(),
            claim.getSubmittedDate(),
            claim.getReviewedAt(),
            history
        );
    }

    private String generateClaimNumber() {
        String suffix = UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        return "CLM-" + Year.now().getValue() + "-" + suffix;
    }
}
