package com.auction.gateway.filter;

import org.springframework.http.HttpMethod;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.function.Predicate;

@Component
public class RouteValidator {

    public static final List<String> OPEN_API_ENDPOINTS = List.of(
            "/api/auth/register",
            "/api/auth/login",
            "/api/auth/validate",
            "/api/v1/auth/register",
            "/api/v1/auth/login",
            "/api/v1/auth/validate",
            "/eureka",
            "/actuator",
            "/ws"
    );

    public Predicate<ServerHttpRequest> isSecured =
            request -> {
                String path = request.getURI().getPath();
                if (OPEN_API_ENDPOINTS.stream().anyMatch(path::startsWith)) {
                    return false;
                }
                // Allow public GET operations for catalog discovery and transparent auction bidding metrics
                if (HttpMethod.GET.equals(request.getMethod())) {
                    if (path.startsWith("/api/auctions") || path.startsWith("/api/v1/auctions")) {
                        return false;
                    }
                    if (path.startsWith("/api/bids/auction") || path.startsWith("/api/v1/bids/auction")) {
                        return false;
                    }
                }
                return true;
            };
}
