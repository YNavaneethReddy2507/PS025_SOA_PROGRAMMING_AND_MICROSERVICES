package com.auction.bidding.client;

import com.auction.bidding.dto.WalletDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;

@FeignClient(name = "payment-service")
public interface PaymentClient {

    @GetMapping("/api/payments/wallet/{userId}")
    WalletDto getWalletByUserId(@PathVariable("userId") Long userId, @RequestHeader("X-User-Id") Long callerUserId);
}
