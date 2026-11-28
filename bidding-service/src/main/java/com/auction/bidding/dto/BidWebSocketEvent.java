package com.auction.bidding.dto;

import java.math.BigDecimal;

public class BidWebSocketEvent {

    private String eventType;
    private Long auctionId;
    private Long bidId;
    private Long bidderId;
    private String bidderName;
    private BigDecimal amount;
    private BigDecimal currentHighestBid;
    private Long winningBidderId;
    private Long totalBids;
    private String timestamp;
    private String message;

    public BidWebSocketEvent() {
    }

    public BidWebSocketEvent(String eventType, Long auctionId, Long bidId, Long bidderId,
            BigDecimal amount, BigDecimal currentHighestBid, Long winningBidderId,
            Long totalBids, String timestamp, String message) {
        this(eventType, auctionId, bidId, bidderId, null, amount, currentHighestBid, winningBidderId, totalBids,
                timestamp, message);
    }

    public BidWebSocketEvent(String eventType, Long auctionId, Long bidId, Long bidderId, String bidderName,
            BigDecimal amount, BigDecimal currentHighestBid, Long winningBidderId,
            Long totalBids, String timestamp, String message) {
        this.eventType = eventType;
        this.auctionId = auctionId;
        this.bidId = bidId;
        this.bidderId = bidderId;
        this.bidderName = bidderName;
        this.amount = amount;
        this.currentHighestBid = currentHighestBid;
        this.winningBidderId = winningBidderId;
        this.totalBids = totalBids;
        this.timestamp = timestamp;
        this.message = message;
    }

    public static Builder builder() {
        return new Builder();
    }

    public String getEventType() {
        return eventType;
    }

    public void setEventType(String eventType) {
        this.eventType = eventType;
    }

    public Long getAuctionId() {
        return auctionId;
    }

    public void setAuctionId(Long auctionId) {
        this.auctionId = auctionId;
    }

    public Long getBidId() {
        return bidId;
    }

    public void setBidId(Long bidId) {
        this.bidId = bidId;
    }

    public Long getBidderId() {
        return bidderId;
    }

    public void setBidderId(Long bidderId) {
        this.bidderId = bidderId;
    }

    public String getBidderName() {
        return bidderName;
    }

    public void setBidderName(String bidderName) {
        this.bidderName = bidderName;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

    public BigDecimal getCurrentHighestBid() {
        return currentHighestBid;
    }

    public void setCurrentHighestBid(BigDecimal currentHighestBid) {
        this.currentHighestBid = currentHighestBid;
    }

    public Long getWinningBidderId() {
        return winningBidderId;
    }

    public void setWinningBidderId(Long winningBidderId) {
        this.winningBidderId = winningBidderId;
    }

    public Long getTotalBids() {
        return totalBids;
    }

    public void setTotalBids(Long totalBids) {
        this.totalBids = totalBids;
    }

    public String getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(String timestamp) {
        this.timestamp = timestamp;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public static class Builder {
        private String eventType;
        private Long auctionId;
        private Long bidId;
        private Long bidderId;
        private String bidderName;
        private BigDecimal amount;
        private BigDecimal currentHighestBid;
        private Long winningBidderId;
        private Long totalBids;
        private String timestamp;
        private String message;

        public Builder eventType(String eventType) {
            this.eventType = eventType;
            return this;
        }

        public Builder auctionId(Long auctionId) {
            this.auctionId = auctionId;
            return this;
        }

        public Builder bidId(Long bidId) {
            this.bidId = bidId;
            return this;
        }

        public Builder bidderId(Long bidderId) {
            this.bidderId = bidderId;
            return this;
        }

        public Builder bidderName(String bidderName) {
            this.bidderName = bidderName;
            return this;
        }

        public Builder amount(BigDecimal amount) {
            this.amount = amount;
            return this;
        }

        public Builder currentHighestBid(BigDecimal currentHighestBid) {
            this.currentHighestBid = currentHighestBid;
            return this;
        }

        public Builder winningBidderId(Long winningBidderId) {
            this.winningBidderId = winningBidderId;
            return this;
        }

        public Builder totalBids(Long totalBids) {
            this.totalBids = totalBids;
            return this;
        }

        public Builder timestamp(String timestamp) {
            this.timestamp = timestamp;
            return this;
        }

        public Builder message(String message) {
            this.message = message;
            return this;
        }

        public BidWebSocketEvent build() {
            return new BidWebSocketEvent(eventType, auctionId, bidId, bidderId, bidderName,
                    amount, currentHighestBid, winningBidderId, totalBids, timestamp, message);
        }
    }
}
