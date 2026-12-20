package com.shieldcart.protection.repository;

import com.shieldcart.protection.entity.ProtectionConfig;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProtectionConfigRepository extends JpaRepository<ProtectionConfig, Long> {
    Optional<ProtectionConfig> findTopByOrderByConfigIdAsc();
}
