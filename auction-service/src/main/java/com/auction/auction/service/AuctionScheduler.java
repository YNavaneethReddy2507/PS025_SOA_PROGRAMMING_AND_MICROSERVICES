package com.auction.auction.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

/**
 * Retained for backwards compatibility; periodic expiration sweeps are handled by AuctionExpirationScheduler.
 */
@Component
public class AuctionScheduler {

    private static final Logger log = LoggerFactory.getLogger(AuctionScheduler.class);

    private final AuctionService auctionService;

    public AuctionScheduler(AuctionService auctionService) {
        this.auctionService = auctionService;
    }

    public void processExpiredAuctions() {
        log.debug("Delegated auction expiration check...");
        auctionService.checkAndCloseExpiredAuctions();
    }
}
