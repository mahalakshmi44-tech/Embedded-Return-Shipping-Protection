package com.shieldcart.protection.service.customer;

import com.shieldcart.protection.dto.customer.OrderItemRequest;
import com.shieldcart.protection.dto.customer.ProtectionQuoteRequest;
import com.shieldcart.protection.dto.customer.ProtectionQuoteResponse;
import com.shieldcart.protection.entity.Product;
import com.shieldcart.protection.entity.ProtectionConfig;
import com.shieldcart.protection.exception.ResourceNotFoundException;
import com.shieldcart.protection.repository.ProductRepository;
import com.shieldcart.protection.repository.ProtectionConfigRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Server-authoritative shipping protection quote and pricing calculation service (PRD Pages 38, 53).
 */
@Service
public class ProtectionQuoteService {

    private static final BigDecimal HUNDRED = new BigDecimal("100");
    private static final BigDecimal MAX_SUPPORTED_SUBTOTAL = new BigDecimal("100000.00");

    private final ProtectionConfigRepository configRepository;
    private final ProductRepository productRepository;

    public ProtectionQuoteService(
        ProtectionConfigRepository configRepository,
        ProductRepository productRepository
    ) {
        this.configRepository = configRepository;
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public ProtectionQuoteResponse calculateQuote(ProtectionQuoteRequest request) {
        BigDecimal subtotal = resolveSubtotal(request);
        if (subtotal.compareTo(BigDecimal.ZERO) <= 0 || subtotal.compareTo(MAX_SUPPORTED_SUBTOTAL) > 0) {
            throw new IllegalArgumentException("Order subtotal must be positive and within supported monetary limits.");
        }

        ProtectionConfig config = getActiveConfig();
        BigDecimal fee = request.protectionSelected()
            ? computeFee(subtotal, config)
            : BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        BigDecimal totalEstimate = subtotal.add(fee).setScale(2, RoundingMode.HALF_UP);

        return new ProtectionQuoteResponse(
            request.protectionSelected(),
            config.getPlanName(),
            config.getPricingModel(),
            subtotal.setScale(2, RoundingMode.HALF_UP),
            fee,
            totalEstimate,
            "USD",
            config.getClaimWindowDays()
        );
    }

    @Transactional(readOnly = true)
    public ProtectionConfig getActiveConfig() {
        return configRepository.findTopByOrderByConfigIdAsc()
            .orElseGet(ProtectionConfig::new);
    }

    public BigDecimal computeFee(BigDecimal subtotal, ProtectionConfig config) {
        BigDecimal rawFee = switch (config.getPricingModel()) {
            case PERCENTAGE -> subtotal
                .multiply(config.getPercentageRate())
                .divide(HUNDRED, 2, RoundingMode.HALF_UP);
            case FIXED -> config.getFixedFee();
            case TIERED -> subtotal.compareTo(config.getTierLowThreshold()) <= 0
                ? config.getTierLowFee()
                : config.getTierHighFee();
        };
        return rawFee.max(BigDecimal.ZERO).setScale(2, RoundingMode.HALF_UP);
    }

    private BigDecimal resolveSubtotal(ProtectionQuoteRequest request) {
        List<OrderItemRequest> items = request.items();
        if (items != null && !items.isEmpty()) {
            BigDecimal sum = BigDecimal.ZERO;
            for (OrderItemRequest item : items) {
                Product product = productRepository.findByProductIdAndActiveTrue(item.productId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product #" + item.productId() + " is unavailable."));
                sum = sum.add(product.getPrice().multiply(BigDecimal.valueOf(item.quantity())));
            }
            return sum;
        }
        if (request.subtotal() == null) {
            throw new IllegalArgumentException("Either cart items or a positive subtotal must be provided.");
        }
        return request.subtotal();
    }
}
