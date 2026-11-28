package com.auction.bidding.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class WalletDto {

    private Long id;
    private Long userId;
    private BigDecimal balance;
    private BigDecimal lockedBalance;
    private BigDecimal totalBalance;
    private LocalDateTime updatedAt;

    public WalletDto() {
    }

    public WalletDto(Long id, Long userId, BigDecimal balance, BigDecimal lockedBalance, BigDecimal totalBalance, LocalDateTime updatedAt) {
        this.id = id;
        this.userId = userId;
        this.balance = balance;
        this.lockedBalance = lockedBalance;
        this.totalBalance = totalBalance;
        this.updatedAt = updatedAt;
    }

    public static WalletDtoBuilder builder() {
        return new WalletDtoBuilder();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public BigDecimal getBalance() {
        return balance;
    }

    public void setBalance(BigDecimal balance) {
        this.balance = balance;
    }

    public BigDecimal getLockedBalance() {
        return lockedBalance;
    }

    public void setLockedBalance(BigDecimal lockedBalance) {
        this.lockedBalance = lockedBalance;
    }

    public BigDecimal getTotalBalance() {
        return totalBalance;
    }

    public void setTotalBalance(BigDecimal totalBalance) {
        this.totalBalance = totalBalance;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public static class WalletDtoBuilder {
        private Long id;
        private Long userId;
        private BigDecimal balance;
        private BigDecimal lockedBalance;
        private BigDecimal totalBalance;
        private LocalDateTime updatedAt;

        WalletDtoBuilder() {
        }

        public WalletDtoBuilder id(Long id) {
            this.id = id;
            return this;
        }

        public WalletDtoBuilder userId(Long userId) {
            this.userId = userId;
            return this;
        }

        public WalletDtoBuilder balance(BigDecimal balance) {
            this.balance = balance;
            return this;
        }

        public WalletDtoBuilder lockedBalance(BigDecimal lockedBalance) {
            this.lockedBalance = lockedBalance;
            return this;
        }

        public WalletDtoBuilder totalBalance(BigDecimal totalBalance) {
            this.totalBalance = totalBalance;
            return this;
        }

        public WalletDtoBuilder updatedAt(LocalDateTime updatedAt) {
            this.updatedAt = updatedAt;
            return this;
        }

        public WalletDto build() {
            return new WalletDto(id, userId, balance, lockedBalance, totalBalance, updatedAt);
        }
    }
}
