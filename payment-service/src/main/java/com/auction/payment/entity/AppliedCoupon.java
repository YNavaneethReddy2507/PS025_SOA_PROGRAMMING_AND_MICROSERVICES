package com.auction.payment.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "applied_coupons",
        uniqueConstraints = @UniqueConstraint(name = "uk_auction_buyer_coupon", columnNames = {"auction_id", "buyer_id"})
)
public class AppliedCoupon {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "auction_id", nullable = false)
    private Long auctionId;

    @Column(name = "buyer_id", nullable = false)
    private Long buyerId;

    @Column(name = "coupon_code", nullable = false, length = 32)
    private String couponCode;

    @UpdateTimestamp
    @Column(name = "applied_at")
    private LocalDateTime appliedAt;

    public AppliedCoupon() {
    }

    public AppliedCoupon(Long auctionId, Long buyerId, String couponCode) {
        this.auctionId = auctionId;
        this.buyerId = buyerId;
        this.couponCode = couponCode;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getAuctionId() {
        return auctionId;
    }

    public void setAuctionId(Long auctionId) {
        this.auctionId = auctionId;
    }

    public Long getBuyerId() {
        return buyerId;
    }

    public void setBuyerId(Long buyerId) {
        this.buyerId = buyerId;
    }

    public String getCouponCode() {
        return couponCode;
    }

    public void setCouponCode(String couponCode) {
        this.couponCode = couponCode;
    }

    public LocalDateTime getAppliedAt() {
        return appliedAt;
    }

    public void setAppliedAt(LocalDateTime appliedAt) {
        this.appliedAt = appliedAt;
    }
}
