package com.shieldcart.protection.repository;

import com.shieldcart.protection.entity.ClaimStatusHistory;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ClaimStatusHistoryRepository extends JpaRepository<ClaimStatusHistory, Long> {
    List<ClaimStatusHistory> findByClaimClaimIdOrderByChangedAtDesc(Long claimId);
}
