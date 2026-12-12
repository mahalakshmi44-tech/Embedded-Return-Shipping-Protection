package com.shieldcart.protection.repository;

import com.shieldcart.protection.entity.Protection;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProtectionRepository extends JpaRepository<Protection, Long> {
    Optional<Protection> findByOrderOrderId(Long orderId);
}
