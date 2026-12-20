package com.shieldcart.protection.service.admin;

import com.shieldcart.protection.dto.admin.AdminOrderDetailDto;
import com.shieldcart.protection.dto.admin.AdminOrderSummaryDto;
import com.shieldcart.protection.dto.admin.PagedResponse;
import com.shieldcart.protection.entity.Order;
import com.shieldcart.protection.entity.enums.OrderStatus;
import com.shieldcart.protection.exception.ResourceNotFoundException;
import com.shieldcart.protection.mapper.DtoMapper;
import com.shieldcart.protection.repository.OrderRepository;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Admin order monitoring and inspection service (PRD Page 29).
 */
@Service
@Transactional(readOnly = true)
public class AdminOrderService {

    private final OrderRepository orderRepository;

    public AdminOrderService(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    public PagedResponse<AdminOrderSummaryDto> listOrders(
        String query,
        OrderStatus status,
        Boolean protectedOnly,
        LocalDate fromDate,
        LocalDate toDate,
        int page,
        int size
    ) {
        String normalized = query == null ? "" : query.trim().toLowerCase();
        int safePage = Math.max(0, page);
        int safeSize = Math.min(100, Math.max(1, size));

        List<AdminOrderSummaryDto> filtered = orderRepository.findAll().stream()
            .sorted(Comparator.comparing(Order::getOrderDate).reversed())
            .filter(o -> status == null || o.getOrderStatus() == status)
            .filter(o -> protectedOnly == null || (o.getProtection() != null) == protectedOnly)
            .filter(o -> fromDate == null || !o.getOrderDate().toLocalDate().isBefore(fromDate))
            .filter(o -> toDate == null || !o.getOrderDate().toLocalDate().isAfter(toDate))
            .filter(o -> normalized.isEmpty()
                || o.getOrderNumber().toLowerCase().contains(normalized)
                || String.valueOf(o.getOrderId()).equals(normalized)
                || o.getUser().getName().toLowerCase().contains(normalized)
                || o.getUser().getEmail().toLowerCase().contains(normalized))
            .map(DtoMapper::toAdminOrderSummaryDto)
            .toList();

        return paginate(filtered, safePage, safeSize);
    }

    public AdminOrderDetailDto getOrderDetail(Long orderId) {
        Order order = orderRepository.findById(orderId)
            .orElseThrow(() -> new ResourceNotFoundException("Order not found."));
        return DtoMapper.toAdminOrderDetailDto(order);
    }

    private <T> PagedResponse<T> paginate(List<T> all, int page, int size) {
        int totalElements = all.size();
        int totalPages = totalElements == 0 ? 1 : (int) Math.ceil((double) totalElements / size);
        int fromIndex = Math.min(page * size, totalElements);
        int toIndex = Math.min(fromIndex + size, totalElements);
        return new PagedResponse<>(all.subList(fromIndex, toIndex), page, size, totalElements, totalPages);
    }
}
