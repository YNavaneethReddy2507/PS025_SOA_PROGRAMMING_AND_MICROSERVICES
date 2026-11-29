package com.auction.gateway.filter;

import org.springframework.http.HttpMethod;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.function.Predicate;
import java.util.regex.Pattern;

@Component
public class RouteValidator {

    public static final List<String> OPEN_API_ENDPOINTS = List.of(
            "/api/auth/register",
            "/api/auth/login",
            "/api/v1/auth/register",
            "/api/v1/auth/login",
            "/ws/"
    );

    private static final Pattern PUBLIC_AUCTION_LIST = Pattern.compile("^/api(/v1)?/auctions/?$");
    private static final Pattern PUBLIC_AUCTION_DETAIL = Pattern.compile("^/api(/v1)?/auctions/\\d+(/bids|/highest)?/?$");
    private static final Pattern PUBLIC_BID_AUCTION = Pattern.compile("^/api(/v1)?/bids/auction/\\d+(/highest)?/?$");

    public Predicate<ServerHttpRequest> isSecured =
            request -> {
                String path = request.getURI().getPath();
                if (OPEN_API_ENDPOINTS.stream().anyMatch(open -> path.equals(open) || path.startsWith(open))) {
                    return false;
                }
                if (HttpMethod.GET.equals(request.getMethod())) {
                    if (PUBLIC_AUCTION_LIST.matcher(path).matches()
                            || PUBLIC_AUCTION_DETAIL.matcher(path).matches()
                            || PUBLIC_BID_AUCTION.matcher(path).matches()) {
                        return false;
                    }
                }
                return true;
            };
}
