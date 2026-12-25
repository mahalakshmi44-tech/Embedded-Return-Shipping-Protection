package com.shieldcart.protection.controller;

import com.shieldcart.protection.entity.ProtectionConfig;
import com.shieldcart.protection.entity.enums.ClaimReason;
import com.shieldcart.protection.service.customer.ProtectionQuoteService;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Public embeddable widget configuration endpoint allowing external merchant storefronts
 * to render ShieldCart checkout protection options and fetch active pricing parameters.
 */
@RestController
@RequestMapping("/api/embed")
public class EmbedController {

    private final ProtectionQuoteService quoteService;

    public EmbedController(ProtectionQuoteService quoteService) {
        this.quoteService = quoteService;
    }

    @GetMapping("/widget-config")
    public ResponseEntity<Map<String, Object>> getWidgetConfig() {
        ProtectionConfig config = quoteService.getActiveConfig();
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("planName", config.getPlanName());
        body.put("pricingModel", config.getPricingModel());
        body.put("percentageRate", config.getPercentageRate());
        body.put("fixedFee", config.getFixedFee());
        body.put("tierLowThreshold", config.getTierLowThreshold());
        body.put("tierLowFee", config.getTierLowFee());
        body.put("tierHighFee", config.getTierHighFee());
        body.put("claimWindowDays", config.getClaimWindowDays());
        body.put("currency", "INR");
        body.put("defaultOptIn", false);
        body.put("coveredReasons", Arrays.stream(ClaimReason.values()).map(Enum::name).toList());
        return ResponseEntity.ok(body);
    }
}
