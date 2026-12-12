package com.shieldcart.protection.repository;

import com.shieldcart.protection.entity.Order;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByUserUserIdOrderByOrderDateDesc(Long userId);
    Optional<Order> findByOrderIdAndUserUserId(Long orderId, Long userId);
}
