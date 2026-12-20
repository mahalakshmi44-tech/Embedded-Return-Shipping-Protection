package com.shieldcart.protection.controller;

import com.shieldcart.protection.dto.customer.ProtectionQuoteRequest;
import com.shieldcart.protection.dto.customer.ProtectionQuoteResponse;
import com.shieldcart.protection.service.customer.ProtectionQuoteService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/**
 * Protection quote calculation REST endpoint (PRD Page 53).
 */
@RestController
@RequestMapping("/api/protection")
public class ProtectionController {

    private final ProtectionQuoteService quoteService;

    public ProtectionController(ProtectionQuoteService quoteService) {
        this.quoteService = quoteService;
    }

    @PostMapping("/quote")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ProtectionQuoteResponse> calculateQuote(@Valid @RequestBody ProtectionQuoteRequest request) {
        return ResponseEntity.ok(quoteService.calculateQuote(request));
    }
}
