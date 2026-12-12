package com.shieldcart.protection.entity;

import com.shieldcart.protection.entity.enums.ProtectionStatus;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Protection entity recording the optional shipping protection attached to an order (PRD Table: Protection).
 */
@Entity
@Table(
    name = "protection",
    uniqueConstraints = {
        @UniqueConstraint(name = "uq_protection_order", columnNames = "order_id")
    }
)
public class Protection {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "protection_id")
    private Long protectionId;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "order_id", nullable = false, foreignKey = @ForeignKey(name = "fk_protection_order"))
    private Order order;

    @Column(name = "protection_type", nullable = false, length = 60)
    private String protectionType;

    @Column(name = "protection_fee", nullable = false, precision = 12, scale = 2)
    private BigDecimal protectionFee;

    @Enumerated(EnumType.STRING)
    @Column(name = "protection_status", nullable = false, length = 30)
    private ProtectionStatus protectionStatus;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (this.createdAt == null) {
            this.createdAt = LocalDateTime.now();
        }
    }

    public Long getProtectionId() {
        return protectionId;
    }

    public void setProtectionId(Long protectionId) {
        this.protectionId = protectionId;
    }

    public Order getOrder() {
        return order;
    }

    public void setOrder(Order order) {
        this.order = order;
    }

    public String getProtectionType() {
        return protectionType;
    }

    public void setProtectionType(String protectionType) {
        this.protectionType = protectionType;
    }

    public BigDecimal getProtectionFee() {
        return protectionFee;
    }

    public void setProtectionFee(BigDecimal protectionFee) {
        this.protectionFee = protectionFee;
    }

    public ProtectionStatus getProtectionStatus() {
        return protectionStatus;
    }

    public void setProtectionStatus(ProtectionStatus protectionStatus) {
        this.protectionStatus = protectionStatus;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
