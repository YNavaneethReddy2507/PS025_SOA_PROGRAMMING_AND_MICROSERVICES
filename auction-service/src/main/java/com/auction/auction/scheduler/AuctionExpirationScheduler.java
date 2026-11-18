package com.auction.auction.scheduler;

import com.auction.auction.service.AuctionService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class AuctionExpirationScheduler {

    private static final Logger log = LoggerFactory.getLogger(AuctionExpirationScheduler.class);

    private final AuctionService auctionService;

    public AuctionExpirationScheduler(AuctionService auctionService) {
        this.auctionService = auctionService;
    }

    /**
     * Periodically inspect active auctions whose end time has passed,
     * deterministically close them, compute winning clearance, and trigger payment settlement.
     */
    @Scheduled(fixedDelayString = "${auction.expiration-check-interval-ms:10000}")
    public void scanAndCloseExpiredAuctions() {
        try {
            auctionService.checkAndCloseExpiredAuctions();
        } catch (Exception e) {
            log.error("Unexpected error during scheduled auction expiration sweep: {}", e.getMessage(), e);
        }
    }
}
