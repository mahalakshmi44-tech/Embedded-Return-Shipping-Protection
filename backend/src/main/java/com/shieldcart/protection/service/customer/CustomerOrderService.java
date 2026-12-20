package com.shieldcart.protection.service.customer;

import com.shieldcart.protection.dto.admin.AdminOrderItemDto;
import com.shieldcart.protection.dto.customer.*;
import com.shieldcart.protection.entity.*;
import com.shieldcart.protection.entity.enums.OrderStatus;
import com.shieldcart.protection.entity.enums.ProtectionStatus;
import com.shieldcart.protection.entity.enums.UserRole;
import com.shieldcart.protection.exception.ResourceNotFoundException;
import com.shieldcart.protection.mapper.DtoMapper;
import com.shieldcart.protection.repository.ClaimRepository;
import com.shieldcart.protection.repository.OrderRepository;
import com.shieldcart.protection.repository.ProductRepository;
import com.shieldcart.protection.repository.UserRepository;
import com.shieldcart.protection.security.AuthenticatedUserPrincipal;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.Year;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Customer order creation and ownership-verified retrieval service (PRD Pages 22-23, 37-39, 54, 62).
 */
@Service
public class CustomerOrderService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final ClaimRepository claimRepository;
    private final ProtectionQuoteService quoteService;

    public CustomerOrderService(
        OrderRepository orderRepository,
        ProductRepository productRepository,
        UserRepository userRepository,
        ClaimRepository claimRepository,
        ProtectionQuoteService quoteService
    ) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.claimRepository = claimRepository;
        this.quoteService = quoteService;
    }

    @Transactional
    public CustomerOrderDetailDto createOrder(CreateOrderRequest request, Long customerId) {
        User customer = userRepository.findById(customerId)
            .orElseThrow(() -> new ResourceNotFoundException("Customer account not found."));

        // Merge quantities if the same productId appears more than once
        Map<Long, Integer> mergedQuantities = new LinkedHashMap<>();
        for (OrderItemRequest itemReq : request.items()) {
            mergedQuantities.merge(itemReq.productId(), itemReq.quantity(), Integer::sum);
        }

        Order order = new Order();
        order.setOrderNumber(generateOrderNumber());
        order.setUser(customer);
        order.setOrderStatus(OrderStatus.PLACED);

        BigDecimal subtotal = BigDecimal.ZERO;
        for (Map.Entry<Long, Integer> entry : mergedQuantities.entrySet()) {
            Long productId = entry.getKey();
            int qty = entry.getValue();
            if (qty < 1 || qty > 10) {
                throw new IllegalArgumentException("Item quantity must be between 1 and 10.");
            }
            Product product = productRepository.findByProductIdAndActiveTrue(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product #" + productId + " is unavailable."));

            BigDecimal unitPrice = product.getPrice().setScale(2, RoundingMode.HALF_UP);
            subtotal = subtotal.add(unitPrice.multiply(BigDecimal.valueOf(qty)));

            OrderItem item = new OrderItem();
            item.setOrder(order);
            item.setProduct(product);
            item.setQuantity(qty);
            item.setUnitPrice(unitPrice);
            order.getItems().add(item);
        }

        subtotal = subtotal.setScale(2, RoundingMode.HALF_UP);
        ProtectionConfig config = quoteService.getActiveConfig();
        BigDecimal protectionFee = request.protectionSelected()
            ? quoteService.computeFee(subtotal, config)
            : BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        BigDecimal totalAmount = subtotal.add(protectionFee).setScale(2, RoundingMode.HALF_UP);

        order.setSubtotal(subtotal);
        order.setProtectionFee(protectionFee);
        order.setTotalAmount(totalAmount);

        if (request.protectionSelected()) {
            Protection protection = new Protection();
            protection.setOrder(order);
            protection.setProtectionType(config.getPlanName());
            protection.setProtectionFee(protectionFee);
            protection.setProtectionStatus(ProtectionStatus.ACTIVE);
            order.setProtection(protection);
        }

        Order saved = orderRepository.save(order);
        return toCustomerOrderDetail(saved, config.getClaimWindowDays());
    }

    @Transactional(readOnly = true)
    public List<CustomerOrderSummaryDto> listMyOrders(Long customerId) {
        int claimWindowDays = quoteService.getActiveConfig().getClaimWindowDays();
        return orderRepository.findByUserUserIdOrderByOrderDateDesc(customerId).stream()
            .map(order -> toCustomerOrderSummary(order, claimWindowDays))
            .toList();
    }

    @Transactional(readOnly = true)
    public CustomerOrderDetailDto getOrderDetail(Long orderId, AuthenticatedUserPrincipal principal) {
        Order order = orderRepository.findById(orderId)
            .orElseThrow(() -> new ResourceNotFoundException("Order not found."));

        if (principal.getRole() != UserRole.ADMIN && !order.getUser().getUserId().equals(principal.getUserId())) {
            throw new AccessDeniedException("You do not have permission to view this order.");
        }

        int claimWindowDays = quoteService.getActiveConfig().getClaimWindowDays();
        return toCustomerOrderDetail(order, claimWindowDays);
    }

    private CustomerOrderSummaryDto toCustomerOrderSummary(Order order, int claimWindowDays) {
        Protection protection = order.getProtection();
        List<Claim> claims = protection != null
            ? claimRepository.findByProtectionProtectionIdOrderBySubmittedDateDesc(protection.getProtectionId())
            : List.of();
        EligibilityResult eligibility = evaluateClaimEligibility(order, protection, claims, claimWindowDays);

        return new CustomerOrderSummaryDto(
            order.getOrderId(),
            order.getOrderNumber(),
            order.getOrderDate(),
            order.getSubtotal(),
            order.getProtectionFee(),
            order.getTotalAmount(),
            order.getOrderStatus(),
            protection != null,
            protection != null ? protection.getProtectionStatus().name() : "NONE",
            claims.size(),
            eligibility.eligible(),
            eligibility.reason()
        );
    }

    private CustomerOrderDetailDto toCustomerOrderDetail(Order order, int claimWindowDays) {
        Protection protection = order.getProtection();
        List<Claim> claims = protection != null
            ? claimRepository.findByProtectionProtectionIdOrderBySubmittedDateDesc(protection.getProtectionId())
            : List.of();
        EligibilityResult eligibility = evaluateClaimEligibility(order, protection, claims, claimWindowDays);

        List<AdminOrderItemDto> items = order.getItems().stream()
            .map(DtoMapper::toAdminOrderItemDto)
            .toList();
        List<CustomerClaimSummaryDto> claimDtos = claims.stream()
            .map(c -> new CustomerClaimSummaryDto(
                c.getClaimId(),
                c.getClaimNumber(),
                order.getOrderId(),
                order.getOrderNumber(),
                c.getClaimReason(),
                c.getClaimStatus(),
                c.getSubmittedDate(),
                c.getReviewedAt()
            ))
            .toList();

        return new CustomerOrderDetailDto(
            order.getOrderId(),
            order.getOrderNumber(),
            order.getOrderDate(),
            order.getSubtotal(),
            order.getProtectionFee(),
            order.getTotalAmount(),
            order.getOrderStatus(),
            protection != null,
            protection != null ? protection.getProtectionType() : null,
            protection != null ? protection.getProtectionStatus().name() : "NONE",
            eligibility.eligible(),
            eligibility.reason(),
            items,
            claimDtos
        );
    }

    private EligibilityResult evaluateClaimEligibility(
        Order order,
        Protection protection,
        List<Claim> existingClaims,
        int claimWindowDays
    ) {
        if (order.getOrderStatus() != OrderStatus.PLACED) {
            return new EligibilityResult(false, "Cancelled orders are not eligible for protection claims.");
        }
        if (protection == null) {
            return new EligibilityResult(false, "Protection was not selected for this order.");
        }
        if (protection.getProtectionStatus() != ProtectionStatus.ACTIVE) {
            return new EligibilityResult(false, "Protection coverage is inactive.");
        }
        if (!existingClaims.isEmpty()) {
            return new EligibilityResult(false, "A claim has already been submitted for this protected order.");
        }
        LocalDateTime deadline = order.getOrderDate().plusDays(claimWindowDays);
        if (LocalDateTime.now().isAfter(deadline)) {
            return new EligibilityResult(false, "The " + claimWindowDays + "-day claim window has expired.");
        }
        return new EligibilityResult(true, null);
    }

    private String generateOrderNumber() {
        String suffix = UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        return "ORD-" + Year.now().getValue() + "-" + suffix;
    }

    private record EligibilityResult(boolean eligible, String reason) {
    }
}
