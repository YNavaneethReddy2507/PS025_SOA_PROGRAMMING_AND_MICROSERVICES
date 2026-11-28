package com.auction.payment.dto;

import jakarta.validation.constraints.NotBlank;

import java.math.BigDecimal;

public class ApplyCouponRequest {

    private Long auctionId;

    @NotBlank(message = "Coupon code is required")
    private String code;

    private BigDecimal amount;

    public Long getAuctionId() {
        return auctionId;
    }

    public void setAuctionId(Long auctionId) {
        this.auctionId = auctionId;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }
}
