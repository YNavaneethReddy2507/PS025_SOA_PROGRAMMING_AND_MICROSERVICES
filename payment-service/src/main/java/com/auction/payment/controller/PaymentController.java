package com.auction.payment.controller;

import com.auction.payment.dto.*;
import com.auction.payment.exception.*;
import com.auction.payment.security.JwtUtil;
import com.auction.payment.service.PaymentService;
import io.jsonwebtoken.Claims;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping({"/api/payments", "/api/v1/payments"})
public class PaymentController {

    private static final Logger log = LoggerFactory.getLogger(PaymentController.class);

    private final PaymentService paymentService;
    private final JwtUtil jwtUtil;

    @Autowired
    public PaymentController(PaymentService paymentService, @Autowired(required = false) JwtUtil jwtUtil) {
        this.paymentService = paymentService;
        this.jwtUtil = jwtUtil;
    }

    public PaymentController(PaymentService paymentService) {
        this(paymentService, null);
    }

    @PostMapping
    public ResponseEntity<PaymentResponse> makePayment(
            @Valid @RequestBody PaymentRequest request,
            @RequestHeader(value = "X-User-Id", required = false) Long headerUserId,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        Long userId = resolveUserIdStrict(headerUserId, authHeader);
        log.info("Received winner payment request: auctionId={}, userId={}, amount={}",
                request.getAuctionId(), userId, request.getAmount());

        PaymentResponse response = paymentService.processWinnerPayment(request, userId);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<PaymentResponse> getPaymentById(
            @PathVariable("id") Long id,
            @RequestHeader(value = "X-User-Id", required = false) Long headerUserId,
            @RequestHeader(value = "X-User-Role", required = false) String headerRole,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Long userId = resolveUserIdOptional(headerUserId, authHeader);
        String role = resolveUserRole(headerRole, authHeader);
        PaymentResponse response = (userId != null)
                ? paymentService.getPaymentById(id, userId, role)
                : paymentService.getPaymentById(id);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/auction/{auctionId}")
    public ResponseEntity<PaymentResponse> getPaymentByAuctionId(
            @PathVariable("auctionId") Long auctionId,
            @RequestHeader(value = "X-User-Id", required = false) Long headerUserId,
            @RequestHeader(value = "X-User-Role", required = false) String headerRole,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Long userId = resolveUserIdOptional(headerUserId, authHeader);
        String role = resolveUserRole(headerRole, authHeader);
        PaymentResponse response = (userId != null)
                ? paymentService.getPaymentByAuctionId(auctionId, userId, role)
                : paymentService.getPaymentByAuctionId(auctionId);
        return ResponseEntity.ok(response);
    }

    @PostMapping({"/wallet/init", "/wallet/initialize"})
    public ResponseEntity<WalletResponse> initializeWallet(
            @RequestHeader(value = "X-User-Id", required = false) Long headerUserId,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Long userId = resolveUserIdStrict(headerUserId, authHeader);
        log.info("Processing wallet initialization for user ID: {}", userId);
        WalletResponse response = paymentService.initializeWallet(userId);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/wallet/deposit")
    public ResponseEntity<WalletResponse> deposit(
            @Valid @RequestBody WalletDepositRequest request,
            @RequestHeader(value = "X-User-Id", required = false) Long headerUserId,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Long userId = resolveUserIdStrict(headerUserId, authHeader);
        log.info("Processing deposit request for user ID: {}", userId);
        WalletResponse response = paymentService.deposit(userId, request);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/wallet")
    public ResponseEntity<WalletResponse> getWallet(
            @RequestHeader(value = "X-User-Id", required = false) Long headerUserId,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Long userId = resolveUserIdStrict(headerUserId, authHeader);
        WalletResponse response = paymentService.getWalletByUserId(userId);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/wallet/{userId:[0-9]+}")
    public ResponseEntity<WalletResponse> getWalletByUserId(
            @PathVariable("userId") Long userId,
            @RequestHeader(value = "X-User-Id", required = false) Long headerUserId,
            @RequestHeader(value = "X-User-Role", required = false) String headerRole,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Long callerUserId = resolveUserIdOptional(headerUserId, authHeader);
        String callerRole = resolveUserRole(headerRole, authHeader);
        WalletResponse response = paymentService.getWalletByUserId(userId, callerUserId, callerRole);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/settle")
    public ResponseEntity<PaymentSettlementResponse> settlePayment(@Valid @RequestBody PaymentSettlementRequest request) {
        log.info("Received payment settlement request for auction ID: {}", request.getAuctionId());
        PaymentSettlementResponse response = paymentService.settleAuctionPayment(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/transactions/{transactionId}")
    public ResponseEntity<TransactionResponse> getTransaction(@PathVariable("transactionId") String transactionId) {
        TransactionResponse response = paymentService.getTransactionById(transactionId);
        return ResponseEntity.ok(response);
    }

    @GetMapping({"/transactions/me", "/transactions/my"})
    public ResponseEntity<List<TransactionResponse>> getMyTransactions(
            @RequestHeader(value = "X-User-Id", required = false) Long headerUserId,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Long userId = resolveUserIdStrict(headerUserId, authHeader);
        List<TransactionResponse> response = paymentService.getTransactionsByUserId(userId);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/transactions/user/{userId}")
    public ResponseEntity<List<TransactionResponse>> getTransactionsByUserId(
            @PathVariable("userId") Long userId,
            @RequestHeader(value = "X-User-Id", required = false) Long headerUserId,
            @RequestHeader(value = "X-User-Role", required = false) String headerRole,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Long callerUserId = resolveUserIdOptional(headerUserId, authHeader);
        String callerRole = resolveUserRole(headerRole, authHeader);
        if (callerUserId != null && !callerUserId.equals(userId) && !"ROLE_ADMIN".equalsIgnoreCase(callerRole) && !"ADMIN".equalsIgnoreCase(callerRole)) {
            throw new AccessDeniedException("You are not authorized to view transactions for user ID: " + userId);
        }
        List<TransactionResponse> response = paymentService.getTransactionsByUserId(userId);
        return ResponseEntity.ok(response);
    }

    // --- Coupon Management & Buyer Application Endpoints ---

    @PostMapping("/coupons")
    public ResponseEntity<CouponResponse> createCoupon(
            @Valid @RequestBody CreateCouponRequest request,
            @RequestHeader(value = "X-User-Role", required = false) String headerRole,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        String callerRole = resolveUserRole(headerRole, authHeader);
        return ResponseEntity.status(HttpStatus.CREATED).body(paymentService.createCoupon(request, callerRole));
    }

    @GetMapping("/coupons")
    public ResponseEntity<List<CouponResponse>> listCoupons(
            @RequestParam(value = "activeOnly", defaultValue = "false") boolean activeOnly) {
        return ResponseEntity.ok(paymentService.getAllCoupons(activeOnly));
    }

    @PutMapping("/coupons/{id}/toggle")
    public ResponseEntity<CouponResponse> toggleCouponStatus(
            @PathVariable("id") Long id,
            @RequestParam(value = "active", required = false) Boolean active,
            @RequestHeader(value = "X-User-Role", required = false) String headerRole,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        String callerRole = resolveUserRole(headerRole, authHeader);
        return ResponseEntity.ok(paymentService.toggleCouponStatus(id, active, callerRole));
    }

    @DeleteMapping("/coupons/{id}")
    public ResponseEntity<Void> deleteCoupon(
            @PathVariable("id") Long id,
            @RequestHeader(value = "X-User-Role", required = false) String headerRole,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        String callerRole = resolveUserRole(headerRole, authHeader);
        paymentService.deleteCoupon(id, callerRole);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/coupons/apply")
    public ResponseEntity<CouponApplicationResponse> applyCoupon(
            @Valid @RequestBody ApplyCouponRequest request,
            @RequestHeader(value = "X-User-Id", required = false) Long headerUserId,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Long buyerId = resolveUserIdStrict(headerUserId, authHeader);
        CouponApplicationResponse response = paymentService.applyCouponToAuction(
                request.getAuctionId(), buyerId, request.getCode(), request.getAmount());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/coupons/applied/{auctionId}")
    public ResponseEntity<CouponApplicationResponse> getAppliedCoupon(
            @PathVariable("auctionId") Long auctionId,
            @RequestParam(value = "amount", required = false) BigDecimal amount,
            @RequestHeader(value = "X-User-Id", required = false) Long headerUserId,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Long buyerId = resolveUserIdOptional(headerUserId, authHeader);
        CouponApplicationResponse response = paymentService.getAppliedCoupon(auctionId, buyerId, amount);
        if (response == null) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(response);
    }

    private Long resolveUserIdStrict(Long headerUserId, String authHeader) {
        if (authHeader != null && authHeader.startsWith("Bearer ") && jwtUtil != null) {
            String token = authHeader.substring(7);
            if (!jwtUtil.validateToken(token)) {
                throw new UnauthorizedException("Invalid or expired JWT token");
            }
            Claims claims = jwtUtil.extractAllClaims(token);
            Object claimId = claims.get("userId");
            if (claimId != null) {
                try {
                    return Long.valueOf(claimId.toString());
                } catch (NumberFormatException ignored) {
                }
            }
        }
        if (headerUserId != null) {
            return headerUserId;
        }
        throw new UnauthorizedException("User must be authenticated to process payment");
    }

    private Long resolveUserIdOptional(Long headerUserId, String authHeader) {
        if (authHeader != null && authHeader.startsWith("Bearer ") && jwtUtil != null) {
            String token = authHeader.substring(7);
            if (jwtUtil.validateToken(token)) {
                Claims claims = jwtUtil.extractAllClaims(token);
                Object claimId = claims.get("userId");
                if (claimId != null) {
                    try {
                        return Long.valueOf(claimId.toString());
                    } catch (NumberFormatException ignored) {
                    }
                }
            }
        }
        return headerUserId;
    }

    private String resolveUserRole(String headerRole, String authHeader) {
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
        return headerRole;
    }
}
