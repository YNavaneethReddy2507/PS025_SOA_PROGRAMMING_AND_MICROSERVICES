package com.auction.auction.controller;

import com.auction.auction.client.BiddingClient;
import com.auction.auction.dto.*;
import com.auction.auction.entity.AuctionStatus;
import com.auction.auction.exception.UnauthorizedActionException;
import com.auction.auction.security.JwtUtil;
import com.auction.auction.service.AuctionService;
import io.jsonwebtoken.Claims;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping({"/api/auctions", "/api/v1/auctions"})
public class AuctionController {

    private static final Logger log = LoggerFactory.getLogger(AuctionController.class);

    private final AuctionService auctionService;
    private final JwtUtil jwtUtil;
    private final BiddingClient biddingClient;
    private final boolean allowHeaderAuth;

    @Autowired
    public AuctionController(
            AuctionService auctionService,
            JwtUtil jwtUtil,
            @Autowired(required = false) BiddingClient biddingClient,
            @Value("${app.security.allow-header-auth:false}") boolean allowHeaderAuth) {
        this.auctionService = auctionService;
        this.jwtUtil = jwtUtil;
        this.biddingClient = biddingClient;
        this.allowHeaderAuth = allowHeaderAuth;
    }

    public AuctionController(AuctionService auctionService, JwtUtil jwtUtil, BiddingClient biddingClient) {
        this(auctionService, jwtUtil, biddingClient, false);
    }

    public AuctionController(AuctionService auctionService, JwtUtil jwtUtil) {
        this(auctionService, jwtUtil, null, false);
    }

    @PostMapping
    public ResponseEntity<AuctionResponse> createAuction(
            @Valid @RequestBody CreateAuctionRequest request,
            @RequestHeader(value = "X-User-Id", required = false) Long headerUserId,
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authHeader) {
        Long sellerId = extractUserId(headerUserId, authHeader);
        log.info("Creating auction request from seller ID: {}", sellerId);
        AuctionResponse response = auctionService.createAuction(request, sellerId);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<List<AuctionResponse>> getAuctions(
            @RequestParam(value = "status", required = false) AuctionStatus status,
            @RequestParam(value = "category", required = false) String category,
            @RequestHeader(value = "X-User-Id", required = false) Long headerUserId,
            @RequestHeader(value = "X-User-Role", required = false) String headerRole,
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authHeader) {
        Long callerId = extractOptionalUserId(headerUserId, authHeader);
        String callerRole = extractOptionalUserRole(headerRole, authHeader);
        List<AuctionResponse> responses = auctionService.getAuctions(status, category);
        responses.forEach(r -> sanitizePublicFields(r, callerId, callerRole));
        return ResponseEntity.ok(responses);
    }

    @GetMapping("/{id}")
    public ResponseEntity<AuctionResponse> getAuctionById(
            @PathVariable("id") Long id,
            @RequestHeader(value = "X-User-Id", required = false) Long headerUserId,
            @RequestHeader(value = "X-User-Role", required = false) String headerRole,
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authHeader) {
        Long callerId = extractOptionalUserId(headerUserId, authHeader);
        String callerRole = extractOptionalUserRole(headerRole, authHeader);
        AuctionResponse response = auctionService.getAuctionById(id);
        sanitizePublicFields(response, callerId, callerRole);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/seller/{sellerId}")
    public ResponseEntity<List<AuctionResponse>> getAuctionsBySeller(
            @PathVariable("sellerId") Long sellerId,
            @RequestHeader(value = "X-User-Id", required = false) Long headerUserId,
            @RequestHeader(value = "X-User-Role", required = false) String headerRole,
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authHeader) {
        Long callerId = extractOptionalUserId(headerUserId, authHeader);
        String callerRole = extractOptionalUserRole(headerRole, authHeader);
        List<AuctionResponse> responses = auctionService.getAuctionsBySeller(sellerId);
        responses.forEach(r -> sanitizePublicFields(r, callerId, callerRole));
        return ResponseEntity.ok(responses);
    }

    @GetMapping("/winner/{winnerId}")
    public ResponseEntity<List<AuctionResponse>> getAuctionsByWinner(
            @PathVariable("winnerId") Long winnerId,
            @RequestHeader(value = "X-User-Id", required = false) Long headerUserId,
            @RequestHeader(value = "X-User-Role", required = false) String headerRole,
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authHeader) {
        Long callerId = extractUserId(headerUserId, authHeader);
        String callerRole = extractUserRole(headerRole, authHeader);
        if (!isAdmin(callerRole) && !callerId.equals(winnerId)) {
            throw new UnauthorizedActionException("You are not authorized to view another user's won auctions");
        }
        List<AuctionResponse> responses = auctionService.getAuctionsByWinner(winnerId);
        responses.forEach(r -> sanitizePublicFields(r, callerId, callerRole));
        return ResponseEntity.ok(responses);
    }

    @PutMapping("/{id}")
    public ResponseEntity<AuctionResponse> updateAuction(
            @PathVariable("id") Long id,
            @Valid @RequestBody UpdateAuctionRequest request,
            @RequestHeader(value = "X-User-Id", required = false) Long headerUserId,
            @RequestHeader(value = "X-User-Role", required = false) String headerRole,
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authHeader) {
        Long userId = extractUserId(headerUserId, authHeader);
        String userRole = extractUserRole(headerRole, authHeader);
        AuctionResponse response = auctionService.updateAuction(id, request, userId, userRole);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAuction(
            @PathVariable("id") Long id,
            @RequestHeader(value = "X-User-Id", required = false) Long headerUserId,
            @RequestHeader(value = "X-User-Role", required = false) String headerRole,
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authHeader) {
        Long userId = extractUserId(headerUserId, authHeader);
        String userRole = extractUserRole(headerRole, authHeader);
        auctionService.deleteAuction(id, userId, userRole);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/start")
    public ResponseEntity<AuctionResponse> startAuction(
            @PathVariable("id") Long id,
            @RequestHeader(value = "X-User-Id", required = false) Long headerUserId,
            @RequestHeader(value = "X-User-Role", required = false) String headerRole,
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authHeader) {
        Long userId = extractUserId(headerUserId, authHeader);
        String userRole = extractUserRole(headerRole, authHeader);
        AuctionResponse response = auctionService.startAuction(id, userId, userRole);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/activate")
    public ResponseEntity<AuctionResponse> activateAuction(
            @PathVariable("id") Long id,
            @RequestHeader(value = "X-User-Id", required = false) Long headerUserId,
            @RequestHeader(value = "X-User-Role", required = false) String headerRole,
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authHeader) {
        Long userId = extractUserId(headerUserId, authHeader);
        String userRole = extractUserRole(headerRole, authHeader);
        AuctionResponse response = auctionService.activateAuction(id, userId, userRole);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/close")
    public ResponseEntity<AuctionResponse> closeAuction(
            @PathVariable("id") Long id,
            @RequestHeader(value = "X-User-Id", required = false) Long headerUserId,
            @RequestHeader(value = "X-User-Role", required = false) String headerRole,
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authHeader) {
        Long userId = extractUserId(headerUserId, authHeader);
        String userRole = extractUserRole(headerRole, authHeader);
        AuctionResponse response = auctionService.closeAuction(id, userId, userRole);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/extend")
    public ResponseEntity<AuctionResponse> extendAuction(
            @PathVariable("id") Long id,
            @RequestParam(value = "minutes", defaultValue = "15") int minutes,
            @RequestHeader(value = "X-User-Id", required = false) Long headerUserId,
            @RequestHeader(value = "X-User-Role", required = false) String headerRole,
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authHeader) {
        Long userId = extractUserId(headerUserId, authHeader);
        String userRole = extractUserRole(headerRole, authHeader);
        AuctionResponse response = auctionService.extendAuction(id, minutes, userId, userRole);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<AuctionResponse> cancelAuction(
            @PathVariable("id") Long id,
            @RequestHeader(value = "X-User-Id", required = false) Long headerUserId,
            @RequestHeader(value = "X-User-Role", required = false) String headerRole,
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authHeader) {
        Long userId = extractUserId(headerUserId, authHeader);
        String userRole = extractUserRole(headerRole, authHeader);
        AuctionResponse response = auctionService.cancelAuction(id, userId, userRole);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}/highest-bid")
    public ResponseEntity<AuctionResponse> updateHighestBid(
            @PathVariable("id") Long id,
            @Valid @RequestBody UpdateHighestBidRequest request,
            @RequestHeader(value = "X-User-Role", required = false) String headerRole,
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authHeader) {
        String callerRole = extractUserRole(headerRole, authHeader);
        if (!isInternalService(callerRole) && !isAdmin(callerRole)) {
            throw new UnauthorizedActionException("Internal service or administrator authorization required");
        }
        AuctionResponse response = auctionService.updateHighestBid(id, request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/clear")
    public ResponseEntity<ClearanceResultDto> closeAndClearAuction(
            @PathVariable("id") Long id,
            @RequestHeader(value = "X-User-Role", required = false) String headerRole,
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authHeader) {
        String callerRole = extractUserRole(headerRole, authHeader);
        if (!isInternalService(callerRole) && !isAdmin(callerRole)) {
            throw new UnauthorizedActionException("Internal service or administrator authorization required");
        }
        ClearanceResultDto response = auctionService.closeAndClearAuction(id);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}/bids")
    public ResponseEntity<List<Map<String, Object>>> getAuctionBids(@PathVariable("id") Long id) {
        if (biddingClient != null) {
            return ResponseEntity.ok(biddingClient.getBidsByAuction(id));
        }
        return ResponseEntity.ok(List.of());
    }

    @GetMapping("/{id}/highest")
    public ResponseEntity<Map<String, Object>> getHighestBid(@PathVariable("id") Long id) {
        if (biddingClient != null) {
            return ResponseEntity.ok(biddingClient.getHighestBid(id));
        }
        return ResponseEntity.notFound().build();
    }

    private void sanitizePublicFields(AuctionResponse response, Long callerId, String callerRole) {
        if (response == null) {
            return;
        }
        boolean privileged = isAdmin(callerRole) || isInternalService(callerRole)
                || (callerId != null && callerId.equals(response.getSellerId()));
        if (!privileged) {
            response.setReservePrice(null);
        }
    }

    private Long extractOptionalUserId(Long headerUserId, String authHeader) {
        if (authHeader != null && authHeader.startsWith("Bearer ") && jwtUtil != null) {
            String token = authHeader.substring(7);
            if (jwtUtil.validateToken(token)) {
                Claims claims = jwtUtil.extractAllClaims(token);
                Object userIdClaim = claims.get("userId");
                if (userIdClaim != null) {
                    try {
                        return Long.valueOf(userIdClaim.toString());
                    } catch (NumberFormatException ignored) {
                    }
                }
            }
        }
        return allowHeaderAuth ? headerUserId : null;
    }

    private String extractOptionalUserRole(String headerRole, String authHeader) {
        if (authHeader != null && authHeader.startsWith("Bearer ") && jwtUtil != null) {
            String token = authHeader.substring(7);
            if (jwtUtil.validateToken(token)) {
                Claims claims = jwtUtil.extractAllClaims(token);
                Object roleClaim = claims.get("role");
                if (roleClaim != null) {
                    return roleClaim.toString();
                }
            }
        }
        return allowHeaderAuth ? headerRole : "";
    }

    private Long extractUserId(Long headerUserId, String authHeader) {
        if (authHeader != null && authHeader.startsWith("Bearer ") && jwtUtil != null) {
            String token = authHeader.substring(7);
            if (!jwtUtil.validateToken(token)) {
                throw new UnauthorizedActionException("Invalid or expired authentication token");
            }
            Claims claims = jwtUtil.extractAllClaims(token);
            Object userIdClaim = claims.get("userId");
            if (userIdClaim != null) {
                return Long.valueOf(userIdClaim.toString());
            }
            throw new UnauthorizedActionException("Authentication token missing userId claim");
        }
        if (allowHeaderAuth && headerUserId != null) {
            return headerUserId;
        }
        throw new UnauthorizedActionException("Authentication token or user identity is missing or invalid");
    }

    private String extractUserRole(String headerRole, String authHeader) {
        if (authHeader != null && authHeader.startsWith("Bearer ") && jwtUtil != null) {
            String token = authHeader.substring(7);
            if (!jwtUtil.validateToken(token)) {
                throw new UnauthorizedActionException("Invalid or expired authentication token");
            }
            Claims claims = jwtUtil.extractAllClaims(token);
            Object roleClaim = claims.get("role");
            return roleClaim != null ? roleClaim.toString() : "";
        }
        if (allowHeaderAuth && headerRole != null) {
            return headerRole;
        }
        return "";
    }

    private boolean isAdmin(String role) {
        return "ROLE_ADMIN".equalsIgnoreCase(role) || "ADMIN".equalsIgnoreCase(role);
    }

    private boolean isInternalService(String role) {
        return "INTERNAL_SERVICE".equalsIgnoreCase(role) || "ROLE_INTERNAL_SERVICE".equalsIgnoreCase(role);
    }
}
