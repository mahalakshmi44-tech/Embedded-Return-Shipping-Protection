package com.shieldcart.protection.repository;

import com.shieldcart.protection.entity.Claim;
import com.shieldcart.protection.entity.enums.ClaimStatus;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ClaimRepository extends JpaRepository<Claim, Long> {
    List<Claim> findByUserUserIdOrderBySubmittedDateDesc(Long userId);
    List<Claim> findByProtectionProtectionIdOrderBySubmittedDateDesc(Long protectionId);
    boolean existsByProtectionProtectionId(Long protectionId);
    Optional<Claim> findByClaimIdAndUserUserId(Long claimId, Long userId);
    long countByClaimStatus(ClaimStatus status);
}
