package com.auction.bidding.client;

import com.auction.bidding.dto.UserSummaryDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "auth-service")
public interface AuthClient {

    @GetMapping("/api/auth/users/{id}/summary")
    UserSummaryDto getUserSummary(@PathVariable("id") Long id);
}
