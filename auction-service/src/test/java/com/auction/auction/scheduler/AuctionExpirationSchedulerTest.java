package com.auction.auction.scheduler;

import com.auction.auction.service.AuctionService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;

class AuctionExpirationSchedulerTest {

    @Test
    @DisplayName("Verify scanAndCloseExpiredAuctions invokes checkAndCloseExpiredAuctions on AuctionService")
    void testScanAndCloseExpiredAuctions() {
        AuctionService auctionService = Mockito.mock(AuctionService.class);
        AuctionExpirationScheduler scheduler = new AuctionExpirationScheduler(auctionService);

        scheduler.scanAndCloseExpiredAuctions();

        verify(auctionService, times(1)).checkAndCloseExpiredAuctions();
    }
}
