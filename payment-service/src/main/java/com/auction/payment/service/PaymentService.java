package com.auction.payment.service;

import com.auction.payment.dto.*;

import java.math.BigDecimal;
import java.util.List;

public interface PaymentService {
    WalletResponse initializeWallet(Long userId);
    WalletResponse deposit(Long userId, WalletDepositRequest request);
    WalletResponse getWalletByUserId(Long userId);
    PaymentSettlementResponse settleAuctionPayment(PaymentSettlementRequest request);
    TransactionResponse getTransactionById(String transactionId);
    TransactionResponse getTransactionById(String transactionId, Long callerUserId, String callerRole);
    List<TransactionResponse> getTransactionsByUserId(Long userId);
    PaymentResponse processWinnerPayment(PaymentRequest request, Long authenticatedUserId);
    PaymentResponse getPaymentById(Long id);
    PaymentResponse getPaymentById(Long id, Long callerUserId, String callerRole);
    PaymentResponse getPaymentByAuctionId(Long auctionId);
    PaymentResponse getPaymentByAuctionId(Long auctionId, Long callerUserId, String callerRole);
    WalletResponse getWalletByUserId(Long userId, Long callerUserId, String callerRole);

    // Admin-approved wallet deposit request workflow
    WalletDepositRequestResponse submitDepositRequest(Long userId, WalletDepositRequest request);
    List<WalletDepositRequestResponse> getMyDepositRequests(Long userId);
    List<WalletDepositRequestResponse> getAllDepositRequests(String status, String callerRole);
    WalletDepositRequestResponse approveDepositRequest(Long id, Long adminUserId, String callerRole, String remarks);
    WalletDepositRequestResponse rejectDepositRequest(Long id, Long adminUserId, String callerRole, String remarks);

    // Coupon management & checkout integration
    CouponResponse createCoupon(CreateCouponRequest request, String callerRole);
    List<CouponResponse> getAllCoupons(boolean activeOnly);
    CouponResponse toggleCouponStatus(Long id, Boolean active, String callerRole);
    void deleteCoupon(Long id, String callerRole);
    CouponApplicationResponse applyCouponToAuction(Long auctionId, Long buyerId, String code, BigDecimal baseAmount);
    CouponApplicationResponse getAppliedCoupon(Long auctionId, Long buyerId, BigDecimal baseAmount);
}
