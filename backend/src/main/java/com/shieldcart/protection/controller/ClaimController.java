package com.shieldcart.protection.controller;

import com.shieldcart.protection.dto.customer.CustomerClaimDetailDto;
import com.shieldcart.protection.dto.customer.CustomerClaimSummaryDto;
import com.shieldcart.protection.security.AuthenticatedUserPrincipal;
import com.shieldcart.protection.service.customer.CustomerClaimService;
import com.shieldcart.protection.service.customer.EvidenceStorageService;
import java.util.List;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

/**
 * Customer claim submission, tracking, and evidence retrieval REST endpoints (PRD Page 55).
 */
@RestController
@RequestMapping("/api/claims")
public class ClaimController {

    private final CustomerClaimService claimService;

    public ClaimController(CustomerClaimService claimService) {
        this.claimService = claimService;
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<CustomerClaimDetailDto> submitClaimMultipart(
        @RequestParam("orderId") Long orderId,
        @RequestParam("reason") String reason,
        @RequestParam("description") String description,
        @RequestPart(value = "evidence", required = false) MultipartFile evidence,
        @AuthenticationPrincipal AuthenticatedUserPrincipal principal
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(claimService.submitClaim(orderId, reason, description, evidence, principal.getUserId()));
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<CustomerClaimDetailDto> submitClaimJson(
        @RequestBody ClaimJsonRequest request,
        @AuthenticationPrincipal AuthenticatedUserPrincipal principal
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(claimService.submitClaim(
                request.orderId(),
                request.reason(),
                request.description(),
                null,
                principal.getUserId()
            ));
    }

    @GetMapping("/my-claims")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<List<CustomerClaimSummaryDto>> myClaims(
        @AuthenticationPrincipal AuthenticatedUserPrincipal principal
    ) {
        return ResponseEntity.ok(claimService.listMyClaims(principal.getUserId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<CustomerClaimDetailDto> getClaim(
        @PathVariable Long id,
        @AuthenticationPrincipal AuthenticatedUserPrincipal principal
    ) {
        return ResponseEntity.ok(claimService.getClaimDetail(id, principal));
    }

    @GetMapping("/{id}/evidence")
    public ResponseEntity<byte[]> getEvidence(
        @PathVariable Long id,
        @AuthenticationPrincipal AuthenticatedUserPrincipal principal
    ) {
        EvidenceStorageService.EvidenceResource resource = claimService.loadClaimEvidence(id, principal);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType(resource.contentType()));
        headers.setContentDisposition(ContentDisposition.inline().filename(resource.fileName()).build());
        return new ResponseEntity<>(resource.bytes(), headers, HttpStatus.OK);
    }

    public record ClaimJsonRequest(Long orderId, String reason, String description) {
    }
}
