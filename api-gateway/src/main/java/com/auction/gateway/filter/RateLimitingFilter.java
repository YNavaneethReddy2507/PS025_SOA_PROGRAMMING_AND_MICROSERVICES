package com.auction.gateway.filter;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.HttpStatus;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.net.InetSocketAddress;
import java.util.Deque;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedDeque;

/**
 * Lightweight per-IP sliding-window rate limiter on sensitive authentication and bidding endpoints.
 */
@Component
public class RateLimitingFilter implements GlobalFilter, Ordered {

    private static final long WINDOW_MS = 60_000L;
    private static final int MAX_TRACKED_KEYS = 10_000;

    private final int authMaxRequestsPerMinute;
    private final int bidMaxRequestsPerMinute;
    private final ConcurrentHashMap<String, Deque<Long>> requestWindows = new ConcurrentHashMap<>();

    public RateLimitingFilter(
            @Value("${rate-limit.auth-rpm:60}") int authMaxRequestsPerMinute,
            @Value("${rate-limit.bid-rpm:120}") int bidMaxRequestsPerMinute) {
        this.authMaxRequestsPerMinute = authMaxRequestsPerMinute;
        this.bidMaxRequestsPerMinute = bidMaxRequestsPerMinute;
    }

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        ServerHttpRequest request = exchange.getRequest();
        String path = request.getURI().getPath();

        int limit = resolveLimit(path);
        if (limit <= 0) {
            return chain.filter(exchange);
        }

        String clientIp = resolveClientIp(request);
        String key = clientIp + ":" + bucketGroup(path);
        long now = System.currentTimeMillis();

        if (requestWindows.size() > MAX_TRACKED_KEYS) {
            requestWindows.clear();
        }

        Deque<Long> timestamps = requestWindows.computeIfAbsent(key, k -> new ConcurrentLinkedDeque<>());
        synchronized (timestamps) {
            while (!timestamps.isEmpty() && now - timestamps.peekFirst() > WINDOW_MS) {
                timestamps.pollFirst();
            }
            if (timestamps.size() >= limit) {
                exchange.getResponse().setStatusCode(HttpStatus.TOO_MANY_REQUESTS);
                return exchange.getResponse().setComplete();
            }
            timestamps.addLast(now);
        }

        return chain.filter(exchange);
    }

    private int resolveLimit(String path) {
        if (path.startsWith("/api/auth/login") || path.startsWith("/api/auth/register")
                || path.startsWith("/api/v1/auth/login") || path.startsWith("/api/v1/auth/register")) {
            return authMaxRequestsPerMinute;
        }
        if (path.startsWith("/api/bids") || path.startsWith("/api/v1/bids")) {
            return bidMaxRequestsPerMinute;
        }
        return -1;
    }

    private String bucketGroup(String path) {
        return (path.contains("/auth/")) ? "auth" : "bids";
    }

    private String resolveClientIp(ServerHttpRequest request) {
        String forwarded = request.getHeaders().getFirst("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        InetSocketAddress remote = request.getRemoteAddress();
        return remote != null && remote.getAddress() != null ? remote.getAddress().getHostAddress() : "unknown";
    }

    @Override
    public int getOrder() {
        return Ordered.HIGHEST_PRECEDENCE + 10;
    }
}
