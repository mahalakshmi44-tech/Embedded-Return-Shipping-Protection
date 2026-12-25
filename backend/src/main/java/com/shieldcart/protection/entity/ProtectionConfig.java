package com.shieldcart.protection.entity;

import com.shieldcart.protection.entity.enums.PricingModel;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Configurable protection pricing and claim policy rules (PRD Pages 30, 38).
 * Changes affect future quotes only and never rewrite historical order snapshots.
 */
@Entity
@Table(name = "protection_config")
public class ProtectionConfig {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "config_id")
    private Long configId;

    @Column(name = "plan_name", nullable = false, length = 60)
    private String planName = "Return & Shipping Protection";

    @Enumerated(EnumType.STRING)
    @Column(name = "pricing_model", nullable = false, length = 20)
    private PricingModel pricingModel = PricingModel.PERCENTAGE;

    @Column(name = "percentage_rate", nullable = false, precision = 6, scale = 2)
    private BigDecimal percentageRate = new BigDecimal("5.00");

    @Column(name = "fixed_fee", nullable = false, precision = 12, scale = 2)
    private BigDecimal fixedFee = new BigDecimal("49.00");

    @Column(name = "tier_low_threshold", nullable = false, precision = 12, scale = 2)
    private BigDecimal tierLowThreshold = new BigDecimal("2000.00");

    @Column(name = "tier_low_fee", nullable = false, precision = 12, scale = 2)
    private BigDecimal tierLowFee = new BigDecimal("39.00");

    @Column(name = "tier_high_fee", nullable = false, precision = 12, scale = 2)
    private BigDecimal tierHighFee = new BigDecimal("99.00");

    @Column(name = "claim_window_days", nullable = false)
    private Integer claimWindowDays = 30;

    @Column(name = "require_reject_remarks", nullable = false)
    private boolean requireRejectRemarks = true;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "updated_by", foreignKey = @ForeignKey(name = "fk_config_updated_by"))
    private User updatedBy;

    @PrePersist
    @PreUpdate
    protected void onSave() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getConfigId() {
        return configId;
    }

    public String getPlanName() {
        return planName;
    }

    public void setPlanName(String planName) {
        this.planName = planName;
    }

    public PricingModel getPricingModel() {
        return pricingModel;
    }

    public void setPricingModel(PricingModel pricingModel) {
        this.pricingModel = pricingModel;
    }

    public BigDecimal getPercentageRate() {
        return percentageRate;
    }

    public void setPercentageRate(BigDecimal percentageRate) {
        this.percentageRate = percentageRate;
    }

    public BigDecimal getFixedFee() {
        return fixedFee;
    }

    public void setFixedFee(BigDecimal fixedFee) {
        this.fixedFee = fixedFee;
    }

    public BigDecimal getTierLowThreshold() {
        return tierLowThreshold;
    }

    public void setTierLowThreshold(BigDecimal tierLowThreshold) {
        this.tierLowThreshold = tierLowThreshold;
    }

    public BigDecimal getTierLowFee() {
        return tierLowFee;
    }

    public void setTierLowFee(BigDecimal tierLowFee) {
        this.tierLowFee = tierLowFee;
    }

    public BigDecimal getTierHighFee() {
        return tierHighFee;
    }

    public void setTierHighFee(BigDecimal tierHighFee) {
        this.tierHighFee = tierHighFee;
    }

    public Integer getClaimWindowDays() {
        return claimWindowDays;
    }

    public void setClaimWindowDays(Integer claimWindowDays) {
        this.claimWindowDays = claimWindowDays;
    }

    public boolean isRequireRejectRemarks() {
        return requireRejectRemarks;
    }

    public void setRequireRejectRemarks(boolean requireRejectRemarks) {
        this.requireRejectRemarks = requireRejectRemarks;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public User getUpdatedBy() {
        return updatedBy;
    }

    public void setUpdatedBy(User updatedBy) {
        this.updatedBy = updatedBy;
    }
}
