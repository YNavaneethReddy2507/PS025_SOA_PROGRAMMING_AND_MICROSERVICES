package com.auction.payment.service.impl;

import com.auction.payment.client.AuctionClient;
import com.auction.payment.dto.*;
import com.auction.payment.entity.AppliedCoupon;
import com.auction.payment.entity.Coupon;
import com.auction.payment.entity.DepositRequestStatus;
import com.auction.payment.entity.DiscountType;
import com.auction.payment.entity.Payment;
import com.auction.payment.entity.PaymentStatus;
import com.auction.payment.entity.PaymentTransaction;
import com.auction.payment.entity.TransactionType;
import com.auction.payment.entity.Wallet;
import com.auction.payment.entity.WalletDepositRequestEntity;
import com.auction.payment.exception.*;
import com.auction.payment.processor.PaymentProcessingRequest;
import com.auction.payment.processor.PaymentProcessingResult;
import com.auction.payment.processor.PaymentProcessor;
import com.auction.payment.repository.AppliedCouponRepository;
import com.auction.payment.repository.CouponRepository;
import com.auction.payment.repository.PaymentRepository;
import com.auction.payment.repository.PaymentTransactionRepository;
import com.auction.payment.repository.WalletDepositRequestRepository;
import com.auction.payment.repository.WalletRepository;
import com.auction.payment.service.PaymentService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.LinkedHashMap;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.locks.ReentrantLock;
import java.util.function.Supplier;
import java.util.stream.Collectors;

@Service
public class PaymentServiceImpl implements PaymentService {

    private static final Logger log = LoggerFactory.getLogger(PaymentServiceImpl.class);

    private final WalletRepository walletRepository;
    private final PaymentTransactionRepository transactionRepository;
    private final PaymentRepository paymentRepository;
    private final AuctionClient auctionClient;
    private final PaymentProcessor paymentProcessor;
    private final TransactionTemplate transactionTemplate;
    private final CouponRepository couponRepository;
    private final AppliedCouponRepository appliedCouponRepository;
    private final WalletDepositRequestRepository depositRequestRepository;

    private final ConcurrentHashMap<Long, ReentrantLock> auctionLocks = new ConcurrentHashMap<>();

    @Value("${payment.platform-fee-percentage:0.05}")
    private double platformFeePercentage;

    @Autowired
    public PaymentServiceImpl(
            WalletRepository walletRepository,
            PaymentTransactionRepository transactionRepository,
            @Autowired(required = false) PaymentRepository paymentRepository,
            @Autowired(required = false) AuctionClient auctionClient,
            @Autowired(required = false) PaymentProcessor paymentProcessor,
            @Autowired(required = false) PlatformTransactionManager transactionManager,
            @Autowired(required = false) CouponRepository couponRepository,
            @Autowired(required = false) AppliedCouponRepository appliedCouponRepository,
            @Autowired(required = false) WalletDepositRequestRepository depositRequestRepository) {
        this.walletRepository = walletRepository;
        this.transactionRepository = transactionRepository;
        this.paymentRepository = paymentRepository;
        this.auctionClient = auctionClient;
        this.paymentProcessor = paymentProcessor;
        this.transactionTemplate = transactionManager != null ? new TransactionTemplate(transactionManager) : null;
        this.couponRepository = couponRepository;
        this.appliedCouponRepository = appliedCouponRepository;
        this.depositRequestRepository = depositRequestRepository;
    }

    public PaymentServiceImpl(
            WalletRepository walletRepository,
            PaymentTransactionRepository transactionRepository,
            PaymentRepository paymentRepository,
            AuctionClient auctionClient,
            PaymentProcessor paymentProcessor,
            PlatformTransactionManager transactionManager,
            CouponRepository couponRepository,
            AppliedCouponRepository appliedCouponRepository) {
        this(walletRepository, transactionRepository, paymentRepository, auctionClient, paymentProcessor,
                transactionManager, couponRepository, appliedCouponRepository, null);
    }

    public PaymentServiceImpl(
            WalletRepository walletRepository,
            PaymentTransactionRepository transactionRepository,
            PaymentRepository paymentRepository,
            AuctionClient auctionClient,
            PaymentProcessor paymentProcessor,
            PlatformTransactionManager transactionManager) {
        this(walletRepository, transactionRepository, paymentRepository, auctionClient, paymentProcessor,
                transactionManager, null, null, null);
    }

    public PaymentServiceImpl(
            WalletRepository walletRepository,
            PaymentTransactionRepository transactionRepository,
            PaymentRepository paymentRepository,
            AuctionClient auctionClient,
            PaymentProcessor paymentProcessor) {
        this(walletRepository, transactionRepository, paymentRepository, auctionClient, paymentProcessor, null, null,
                null, null);
    }

    public PaymentServiceImpl(WalletRepository walletRepository, PaymentTransactionRepository transactionRepository) {
        this(walletRepository, transactionRepository, null, null, null, null, null, null, null);
    }

    private <T> T executeInTransaction(Supplier<T> action) {
        if (transactionTemplate != null) {
            return transactionTemplate.execute(status -> action.get());
        } else {
            return action.get();
        }
    }

    @Override
    @Transactional
    public WalletResponse deposit(Long userId, WalletDepositRequest request) {
        return creditWalletAtomic(userId, request.getAmount(),
                request.getNote() != null && !request.getNote().isBlank() ? request.getNote().trim() : "Admin-approved wallet deposit");
    }

    private WalletResponse creditWalletAtomic(Long userId, BigDecimal amount, String remarks) {
        log.info("Crediting wallet of user ID {} with {}", userId, amount);

        Wallet wallet = findWalletForUpdateOrFind(userId).orElseGet(() -> Wallet.builder()
                .userId(userId)
                .balance(BigDecimal.ZERO)
                .lockedBalance(BigDecimal.ZERO)
                .build());

        wallet.setBalance(wallet.getBalance().add(amount));
        Wallet savedWallet = walletRepository.save(wallet);

        PaymentTransaction tx = PaymentTransaction.builder()
                .transactionId(UUID.randomUUID().toString())
                .buyerId(userId)
                .amount(amount)
                .platformFee(BigDecimal.ZERO)
                .netSellerPayout(BigDecimal.ZERO)
                .status(PaymentStatus.COMPLETED)
                .type(TransactionType.DEPOSIT)
                .remarks(remarks)
                .build();
        transactionRepository.save(tx);

        log.info("Wallet credited cleanly for user {}: newBalance={}", userId, savedWallet.getBalance());
        return mapToWalletResponse(savedWallet);
    }

    private Optional<Wallet> findWalletForUpdateOrFind(Long userId) {
        Optional<Wallet> locked = walletRepository.findByUserIdForUpdate(userId);
        return locked != null && locked.isPresent() ? locked : walletRepository.findByUserId(userId);
    }

    @Override
    @Transactional
    public WalletResponse initializeWallet(Long userId) {
        log.info("Initializing wallet for user ID: {}", userId);
        Wallet wallet = walletRepository.findByUserId(userId).orElseGet(() -> walletRepository.save(Wallet.builder()
                .userId(userId)
                .balance(BigDecimal.ZERO)
                .lockedBalance(BigDecimal.ZERO)
                .build()));
        return mapToWalletResponse(wallet);
    }

    @Override
    @Transactional(readOnly = true)
    public WalletResponse getWalletByUserId(Long userId) {
        Wallet wallet = walletRepository.findByUserId(userId).orElseGet(() -> Wallet.builder()
                .userId(userId)
                .balance(BigDecimal.ZERO)
                .lockedBalance(BigDecimal.ZERO)
                .build());
        return mapToWalletResponse(wallet);
    }

    @Override
    @Transactional
    public PaymentSettlementResponse settleAuctionPayment(PaymentSettlementRequest request) {
        Long auctionId = request.getAuctionId();
        Long sellerId = request.getSellerId();
        Long buyerId = request.getBuyerId();
        BigDecimal amount = request.getAmount();

        log.info("Initiating settlement for auction {}: buyer={}, seller={}, amount={}",
                auctionId, buyerId, sellerId, amount);

        // 1. Idempotency check: Check if auction was already settled
        Optional<PaymentTransaction> existingTx = transactionRepository.findByAuctionId(auctionId);
        if (existingTx.isPresent() && existingTx.get().getStatus() == PaymentStatus.COMPLETED) {
            log.info("Auction {} was already settled under transaction {}", auctionId,
                    existingTx.get().getTransactionId());
            PaymentTransaction tx = existingTx.get();
            return mapToSettlementResponse(tx);
        }

        // 2. Fetch or initialize buyer wallet (never pre-populate phantom balance)
        Wallet buyerWallet = findWalletForUpdateOrFind(buyerId).orElseGet(() -> Wallet.builder()
                .userId(buyerId)
                .balance(BigDecimal.ZERO)
                .lockedBalance(BigDecimal.ZERO)
                .build());

        // Check if winning buyer applied an active coupon to this auction
        BigDecimal payableAmount = amount;
        String remarkNote = String.format("Clearance settlement for auction #%d", auctionId);
        Coupon usedCoupon = null;
        if (appliedCouponRepository != null && couponRepository != null) {
            Optional<AppliedCoupon> appliedOpt = appliedCouponRepository.findByAuctionIdAndBuyerId(auctionId, buyerId);
            if (appliedOpt.isPresent()) {
                String code = appliedOpt.get().getCouponCode();
                Optional<Coupon> couponOpt = couponRepository.findByCodeIgnoreCase(code);
                if (couponOpt.isPresent() && isCouponValidForAmount(couponOpt.get(), amount)) {
                    usedCoupon = couponOpt.get();
                    BigDecimal discount = computeCouponDiscount(usedCoupon, amount);
                    payableAmount = amount.subtract(discount).max(BigDecimal.ZERO);
                    remarkNote = String.format(
                            "Clearance settlement for auction #%d (Coupon %s applied: -₹%.2f off ₹%.2f)",
                            auctionId, usedCoupon.getCode(), discount, amount);
                }
            }
        }

        if (buyerWallet.getBalance().compareTo(payableAmount) < 0) {
            log.warn("Settlement failed: Buyer {} has insufficient balance (balance={}, required={})",
                    buyerId, buyerWallet.getBalance(), payableAmount);
            throw new InsufficientBalanceException("Buyer has insufficient funds for settlement");
        }

        // 3. Fetch or initialize seller wallet
        Wallet sellerWallet = findWalletForUpdateOrFind(sellerId).orElseGet(() -> Wallet.builder()
                .userId(sellerId)
                .balance(BigDecimal.ZERO)
                .lockedBalance(BigDecimal.ZERO)
                .build());

        // 4. Calculate fee and net payout
        BigDecimal fee = payableAmount.multiply(BigDecimal.valueOf(platformFeePercentage)).setScale(4,
                RoundingMode.HALF_UP);
        BigDecimal netSellerPayout = payableAmount.subtract(fee);

        // 5. Transfer funds
        buyerWallet.setBalance(buyerWallet.getBalance().subtract(payableAmount));
        sellerWallet.setBalance(sellerWallet.getBalance().add(netSellerPayout));

        walletRepository.save(buyerWallet);
        walletRepository.save(sellerWallet);

        if (usedCoupon != null) {
            usedCoupon.setUsedCount((usedCoupon.getUsedCount() != null ? usedCoupon.getUsedCount() : 0) + 1);
            couponRepository.save(usedCoupon);
        }

        // 6. Record completed settlement transaction
        String txId = "tx-" + UUID.randomUUID();
        PaymentTransaction tx = PaymentTransaction.builder()
                .transactionId(txId)
                .auctionId(auctionId)
                .buyerId(buyerId)
                .sellerId(sellerId)
                .amount(payableAmount)
                .platformFee(fee)
                .netSellerPayout(netSellerPayout)
                .status(PaymentStatus.COMPLETED)
                .type(TransactionType.SETTLEMENT)
                .remarks(remarkNote)
                .build();

        PaymentTransaction savedTx = transactionRepository.save(tx);
        log.info("Payment settlement completed successfully for auction {}: txId={}, payable={}",
                auctionId, txId, payableAmount);

        return mapToSettlementResponse(savedTx);
    }

    @Override
    @Transactional(readOnly = true)
    public TransactionResponse getTransactionById(String transactionId) {
        PaymentTransaction tx = transactionRepository.findByTransactionId(transactionId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found: " + transactionId));
        return mapToTransactionResponse(tx);
    }

    @Override
    @Transactional(readOnly = true)
    public TransactionResponse getTransactionById(String transactionId, Long callerUserId, String callerRole) {
        PaymentTransaction tx = transactionRepository.findByTransactionId(transactionId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found: " + transactionId));
        if (!isAdmin(callerRole) && !isInternalService(callerRole)) {
            if (callerUserId == null || (!callerUserId.equals(tx.getBuyerId()) && !callerUserId.equals(tx.getSellerId()))) {
                throw new AccessDeniedException("You are not authorized to view this transaction");
            }
        }
        return mapToTransactionResponse(tx);
    }

    @Override
    @Transactional(readOnly = true)
    public List<TransactionResponse> getTransactionsByUserId(Long userId) {
        List<PaymentTransaction> buyerTxs = transactionRepository.findByBuyerId(userId);
        List<PaymentTransaction> sellerTxs = transactionRepository.findBySellerId(userId);

        Map<Long, PaymentTransaction> uniqueMap = new LinkedHashMap<>();
        if (buyerTxs != null) {
            for (PaymentTransaction tx : buyerTxs) {
                if (tx.getId() != null) {
                    uniqueMap.put(tx.getId(), tx);
                }
            }
        }
        if (sellerTxs != null) {
            for (PaymentTransaction tx : sellerTxs) {
                if (tx.getId() != null) {
                    uniqueMap.put(tx.getId(), tx);
                }
            }
        }

        return uniqueMap.values().stream()
                .sorted((a, b) -> {
                    if (a.getCreatedAt() != null && b.getCreatedAt() != null) {
                        return b.getCreatedAt().compareTo(a.getCreatedAt());
                    }
                    if (a.getId() != null && b.getId() != null) {
                        return b.getId().compareTo(a.getId());
                    }
                    return 0;
                })
                .map(this::mapToTransactionResponse)
                .collect(Collectors.toList());
    }

    private TransactionResponse mapToTransactionResponse(PaymentTransaction tx) {
        return TransactionResponse.builder()
                .id(tx.getId())
                .transactionId(tx.getTransactionId())
                .auctionId(tx.getAuctionId())
                .buyerId(tx.getBuyerId())
                .sellerId(tx.getSellerId())
                .amount(tx.getAmount())
                .platformFee(tx.getPlatformFee())
                .netSellerPayout(tx.getNetSellerPayout())
                .status(tx.getStatus())
                .type(tx.getType())
                .remarks(tx.getRemarks())
                .createdAt(tx.getCreatedAt())
                .build();
    }

    private WalletResponse mapToWalletResponse(Wallet w) {
        BigDecimal total = (w.getBalance() != null ? w.getBalance() : BigDecimal.ZERO)
                .add(w.getLockedBalance() != null ? w.getLockedBalance() : BigDecimal.ZERO);

        return WalletResponse.builder()
                .id(w.getId())
                .userId(w.getUserId())
                .balance(w.getBalance())
                .lockedBalance(w.getLockedBalance())
                .totalBalance(total)
                .updatedAt(w.getUpdatedAt() != null ? w.getUpdatedAt() : LocalDateTime.now())
                .build();
    }

    private PaymentSettlementResponse mapToSettlementResponse(PaymentTransaction tx) {
        return PaymentSettlementResponse.builder()
                .transactionId(tx.getTransactionId())
                .auctionId(tx.getAuctionId())
                .sellerId(tx.getSellerId())
                .buyerId(tx.getBuyerId())
                .amount(tx.getAmount())
                .platformFee(tx.getPlatformFee())
                .netSellerPayout(tx.getNetSellerPayout())
                .status(tx.getStatus().name())
                .settledAt(tx.getCreatedAt() != null ? tx.getCreatedAt() : LocalDateTime.now())
                .build();
    }

    @Override
    public PaymentResponse processWinnerPayment(PaymentRequest request, Long authenticatedUserId) {
        Long auctionId = request.getAuctionId();
        BigDecimal paymentAmount = request.getAmount();

        if (authenticatedUserId == null) {
            throw new UnauthorizedException("User must be authenticated to process payment");
        }

        ReentrantLock lock = auctionLocks.computeIfAbsent(auctionId, k -> new ReentrantLock(true));
        lock.lock();
        try {
            return executeInTransaction(() -> {
                // 1. Fetch auction details from Auction Service
                AuctionDto auction = auctionClient != null ? auctionClient.getAuctionById(auctionId) : null;
                if (auction == null) {
                    throw new ResourceNotFoundException("Auction not found with ID: " + auctionId);
                }

                // 2. Requirement 1: Only auction winner can make payment
                if (auction.getWinnerId() == null || !auction.getWinnerId().equals(authenticatedUserId)) {
                    log.warn("Payment rejected: User {} is not the winner of auction {} (winner is {})",
                            authenticatedUserId, auctionId, auction.getWinnerId());
                    throw new InvalidPaymentException("Only auction winner can make payment");
                }

                // 3. Requirement 2: Payment amount must equal winning bid
                BigDecimal winningBid = auction.getCurrentPrice();
                if (paymentAmount == null || winningBid == null || paymentAmount.compareTo(winningBid) != 0) {
                    log.warn("Payment rejected: Amount {} does not match winning bid {} for auction {}",
                            paymentAmount, winningBid, auctionId);
                    throw new InvalidPaymentException("Payment amount must equal winning bid");
                }

                // 4. Requirements 3, 4, 5: Idempotency & One successful payment per auction
                Optional<Payment> existingSuccess = paymentRepository.findByAuctionIdAndStatus(auctionId,
                        PaymentStatus.SUCCESS);
                if (existingSuccess.isPresent()) {
                    log.info("Auction {} was already successfully paid. Idempotent return of txRef: {}",
                            auctionId, existingSuccess.get().getTransactionReference());
                    return mapToPaymentResponse(existingSuccess.get(), "Payment was already completed successfully");
                }

                // 5. Build payment processor request (sensitive data masked / never logged)
                PaymentProcessingRequest procReq = PaymentProcessingRequest.builder()
                        .auctionId(auctionId)
                        .winnerId(authenticatedUserId)
                        .amount(paymentAmount)
                        .paymentMethod(request.getPaymentMethod())
                        .maskedCardNumber(request.getMaskedCardNumber())
                        .simulateFailure(request.isSimulateFailure())
                        .build();

                // 6. Execute pluggable processor
                PaymentProcessingResult procResult = paymentProcessor.process(procReq);

                PaymentStatus status = procResult.isSuccess() ? PaymentStatus.SUCCESS : PaymentStatus.FAILED;
                LocalDateTime paidAt = procResult.isSuccess() ? procResult.getProcessedAt() : null;

                Payment payment = Payment.builder()
                        .auctionId(auctionId)
                        .winnerId(authenticatedUserId)
                        .amount(paymentAmount)
                        .status(status)
                        .transactionReference(procResult.getTransactionReference())
                        .createdAt(LocalDateTime.now())
                        .paidAt(paidAt)
                        .build();

                Payment saved = paymentRepository.save(payment);

                if (!procResult.isSuccess()) {
                    log.warn("Payment failed for auction {}: ref={}, reason={}", auctionId,
                            procResult.getTransactionReference(), procResult.getMessage());
                    return mapToPaymentResponse(saved, "Payment processing failed: " + procResult.getMessage());
                }

                log.info("Payment successfully processed for auction {}: ref={}", auctionId,
                        saved.getTransactionReference());
                return mapToPaymentResponse(saved, "Payment processed successfully");
            });
        } finally {
            lock.unlock();
        }
    }

    @Override
    @Transactional(readOnly = true)
    public PaymentResponse getPaymentById(Long id) {
        Payment payment = paymentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found with ID: " + id));
        return mapToPaymentResponse(payment, "Payment retrieved successfully");
    }

    @Override
    @Transactional(readOnly = true)
    public PaymentResponse getPaymentById(Long id, Long callerUserId, String callerRole) {
        Payment payment = paymentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found with ID: " + id));
        verifyPaymentAccess(payment, callerUserId, callerRole);
        return mapToPaymentResponse(payment, "Payment retrieved successfully");
    }

    @Override
    @Transactional(readOnly = true)
    public PaymentResponse getPaymentByAuctionId(Long auctionId) {
        Optional<Payment> successPayment = paymentRepository.findByAuctionIdAndStatus(auctionId, PaymentStatus.SUCCESS);
        if (successPayment.isPresent()) {
            return mapToPaymentResponse(successPayment.get(), "Successful payment record");
        }

        Payment payment = paymentRepository.findByAuctionId(auctionId)
                .orElseThrow(() -> new ResourceNotFoundException("No payment found for auction: " + auctionId));
        return mapToPaymentResponse(payment, "Payment record");
    }

    @Override
    @Transactional(readOnly = true)
    public PaymentResponse getPaymentByAuctionId(Long auctionId, Long callerUserId, String callerRole) {
        Payment payment = paymentRepository.findByAuctionIdAndStatus(auctionId, PaymentStatus.SUCCESS)
                .or(() -> paymentRepository.findByAuctionId(auctionId))
                .orElseThrow(() -> new ResourceNotFoundException("No payment found for auction: " + auctionId));
        verifyPaymentAccess(payment, callerUserId, callerRole);
        return mapToPaymentResponse(payment, "Payment record");
    }

    @Override
    @Transactional(readOnly = true)
    public WalletResponse getWalletByUserId(Long userId, Long callerUserId, String callerRole) {
        if (!isAdmin(callerRole) && !isInternalService(callerRole)
                && (callerUserId == null || !callerUserId.equals(userId))) {
            throw new AccessDeniedException("You are not authorized to view another user's wallet");
        }
        return getWalletByUserId(userId);
    }

    @Override
    @Transactional
    public WalletDepositRequestResponse submitDepositRequest(Long userId, WalletDepositRequest request) {
        if (userId == null) {
            throw new UnauthorizedException("User must be authenticated to request wallet funds");
        }
        WalletDepositRequestEntity entity = new WalletDepositRequestEntity();
        entity.setRequestId("req-" + UUID.randomUUID());
        entity.setUserId(userId);
        entity.setAmount(request.getAmount().setScale(4, RoundingMode.HALF_UP));
        entity.setPaymentReference(request.getPaymentReference() != null ? request.getPaymentReference().trim() : null);
        entity.setUserNote(request.getNote() != null ? request.getNote().trim() : null);
        entity.setStatus(DepositRequestStatus.PENDING);

        WalletDepositRequestEntity saved = depositRequestRepository.save(entity);
        log.info("Submitted pending wallet deposit request {} for user ID {}: amount={}",
                saved.getRequestId(), userId, saved.getAmount());
        return mapToDepositRequestResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<WalletDepositRequestResponse> getMyDepositRequests(Long userId) {
        if (userId == null) {
            throw new UnauthorizedException("Authentication required");
        }
        return depositRequestRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::mapToDepositRequestResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<WalletDepositRequestResponse> getAllDepositRequests(String status, String callerRole) {
        if (!isAdmin(callerRole)) {
            throw new AccessDeniedException("Administrator privileges required to review deposit requests");
        }
        List<WalletDepositRequestEntity> list;
        if (status != null && !status.isBlank()) {
            DepositRequestStatus parsed = DepositRequestStatus.valueOf(status.trim().toUpperCase());
            list = depositRequestRepository.findByStatusOrderByCreatedAtDesc(parsed);
        } else {
            list = depositRequestRepository.findAllByOrderByCreatedAtDesc();
        }
        return list.stream().map(this::mapToDepositRequestResponse).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public WalletDepositRequestResponse approveDepositRequest(Long id, Long adminUserId, String callerRole, String remarks) {
        if (!isAdmin(callerRole)) {
            throw new AccessDeniedException("Administrator privileges required to approve wallet deposits");
        }
        WalletDepositRequestEntity req = depositRequestRepository.findByIdForUpdate(id)
                .or(() -> depositRequestRepository.findById(id))
                .orElseThrow(() -> new ResourceNotFoundException("Deposit request not found with ID: " + id));
        if (req.getStatus() != DepositRequestStatus.PENDING) {
            throw new InvalidPaymentException("Deposit request #" + id + " was already " + req.getStatus());
        }

        String refPart = req.getPaymentReference() != null && !req.getPaymentReference().isBlank()
                ? " (Ref: " + req.getPaymentReference() + ")"
                : "";
        String notePart = remarks != null && !remarks.isBlank() ? " - " + remarks.trim() : "";
        String txRemark = "Admin-approved deposit request " + req.getRequestId() + refPart + notePart;
        if (txRemark.length() > 255) {
            txRemark = txRemark.substring(0, 255);
        }

        creditWalletAtomic(req.getUserId(), req.getAmount(), txRemark);

        req.setStatus(DepositRequestStatus.APPROVED);
        req.setReviewedByAdminId(adminUserId);
        req.setAdminRemarks(remarks != null ? remarks.trim() : "Approved by Admin");
        req.setReviewedAt(LocalDateTime.now());
        WalletDepositRequestEntity saved = depositRequestRepository.save(req);

        log.info("Admin {} approved deposit request {} for user {}: amount={}",
                adminUserId, saved.getRequestId(), saved.getUserId(), saved.getAmount());
        return mapToDepositRequestResponse(saved);
    }

    @Override
    @Transactional
    public WalletDepositRequestResponse rejectDepositRequest(Long id, Long adminUserId, String callerRole, String remarks) {
        if (!isAdmin(callerRole)) {
            throw new AccessDeniedException("Administrator privileges required to reject wallet deposits");
        }
        WalletDepositRequestEntity req = depositRequestRepository.findByIdForUpdate(id)
                .or(() -> depositRequestRepository.findById(id))
                .orElseThrow(() -> new ResourceNotFoundException("Deposit request not found with ID: " + id));
        if (req.getStatus() != DepositRequestStatus.PENDING) {
            throw new InvalidPaymentException("Deposit request #" + id + " was already " + req.getStatus());
        }

        req.setStatus(DepositRequestStatus.REJECTED);
        req.setReviewedByAdminId(adminUserId);
        req.setAdminRemarks(remarks != null && !remarks.isBlank() ? remarks.trim() : "Rejected by Admin");
        req.setReviewedAt(LocalDateTime.now());
        WalletDepositRequestEntity saved = depositRequestRepository.save(req);

        log.info("Admin {} rejected deposit request {} for user {}", adminUserId, saved.getRequestId(), saved.getUserId());
        return mapToDepositRequestResponse(saved);
    }

    private WalletDepositRequestResponse mapToDepositRequestResponse(WalletDepositRequestEntity e) {
        WalletDepositRequestResponse r = new WalletDepositRequestResponse();
        r.setId(e.getId());
        r.setRequestId(e.getRequestId());
        r.setUserId(e.getUserId());
        r.setAmount(e.getAmount());
        r.setPaymentReference(e.getPaymentReference());
        r.setUserNote(e.getUserNote());
        r.setStatus(e.getStatus());
        r.setReviewedByAdminId(e.getReviewedByAdminId());
        r.setAdminRemarks(e.getAdminRemarks());
        r.setCreatedAt(e.getCreatedAt());
        r.setReviewedAt(e.getReviewedAt());
        return r;
    }

    private void verifyPaymentAccess(Payment payment, Long callerUserId, String callerRole) {
        if (isAdmin(callerRole)) {
            return;
        }
        if (callerUserId == null) {
            throw new UnauthorizedException("Authentication required to view payment information");
        }
        if (!callerUserId.equals(payment.getWinnerId())) {
            if (auctionClient != null) {
                try {
                    AuctionDto auction = auctionClient.getAuctionById(payment.getAuctionId());
                    if (auction != null && callerUserId.equals(auction.getSellerId())) {
                        return;
                    }
                } catch (Exception ignored) {
                }
            }
            log.warn("Access denied: User {} is not authorized to view payment {} (winner is {})",
                    callerUserId, payment.getId(), payment.getWinnerId());
            throw new AccessDeniedException("You are not authorized to view this payment information");
        }
    }

    private boolean isAdmin(String role) {
        return role != null && ("ROLE_ADMIN".equalsIgnoreCase(role) || "ADMIN".equalsIgnoreCase(role));
    }

    private boolean isInternalService(String role) {
        return role != null && ("INTERNAL_SERVICE".equalsIgnoreCase(role) || "ROLE_INTERNAL_SERVICE".equalsIgnoreCase(role));
    }

    private PaymentResponse mapToPaymentResponse(Payment p, String message) {
        return PaymentResponse.builder()
                .id(p.getId())
                .auctionId(p.getAuctionId())
                .winnerId(p.getWinnerId())
                .amount(p.getAmount())
                .status(p.getStatus())
                .transactionReference(p.getTransactionReference())
                .createdAt(p.getCreatedAt())
                .paidAt(p.getPaidAt())
                .message(message)
                .build();
    }

    // --- Coupon Management & Settlement Integration ---

    @Override
    @Transactional
    public CouponResponse createCoupon(CreateCouponRequest request, String callerRole) {
        if (!isAdmin(callerRole)) {
            throw new AccessDeniedException("Administrator privileges required to create coupons");
        }
        String normalizedCode = request.getCode().trim().toUpperCase();
        if (couponRepository.findByCodeIgnoreCase(normalizedCode).isPresent()) {
            throw new InvalidPaymentException("Coupon code already exists: " + normalizedCode);
        }
        if (request.getDiscountType() == DiscountType.PERCENTAGE
                && request.getDiscountValue().compareTo(new BigDecimal("100")) > 0) {
            throw new InvalidPaymentException("Percentage discount cannot exceed 100%");
        }

        Coupon coupon = new Coupon();
        coupon.setCode(normalizedCode);
        coupon.setDescription(request.getDescription());
        coupon.setDiscountType(request.getDiscountType());
        coupon.setDiscountValue(request.getDiscountValue());
        coupon.setMaxDiscountAmount(request.getMaxDiscountAmount());
        coupon.setMinOrderAmount(request.getMinOrderAmount() != null ? request.getMinOrderAmount() : BigDecimal.ZERO);
        coupon.setMaxUses(request.getMaxUses());
        coupon.setUsedCount(0);
        coupon.setActive(true);
        coupon.setExpiresAt(request.getExpiresAt());

        Coupon saved = couponRepository.save(coupon);
        log.info("Admin created coupon code: {} ({} {})", saved.getCode(), saved.getDiscountType(),
                saved.getDiscountValue());
        return mapToCouponResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CouponResponse> getAllCoupons(boolean activeOnly) {
        if (activeOnly) {
            LocalDateTime now = LocalDateTime.now();
            return couponRepository.findByActiveTrueOrderByCreatedAtDesc().stream()
                    .filter(c -> c.getExpiresAt() == null || !c.getExpiresAt().isBefore(now))
                    .filter(c -> c.getMaxUses() == null || c.getUsedCount() < c.getMaxUses())
                    .map(this::mapToCouponResponse)
                    .collect(Collectors.toList());
        }
        return couponRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::mapToCouponResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public CouponResponse toggleCouponStatus(Long id, Boolean active, String callerRole) {
        if (!isAdmin(callerRole)) {
            throw new AccessDeniedException("Administrator privileges required to manage coupons");
        }
        Coupon coupon = couponRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Coupon not found with ID: " + id));
        coupon.setActive(active != null ? active : !coupon.isActive());
        return mapToCouponResponse(couponRepository.save(coupon));
    }

    @Override
    @Transactional
    public void deleteCoupon(Long id, String callerRole) {
        if (!isAdmin(callerRole)) {
            throw new AccessDeniedException("Administrator privileges required to delete coupons");
        }
        Coupon coupon = couponRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Coupon not found with ID: " + id));
        couponRepository.delete(coupon);
    }

    @Override
    @Transactional
    public CouponApplicationResponse applyCouponToAuction(Long auctionId, Long buyerId, String code,
            BigDecimal baseAmount) {
        if (buyerId == null) {
            throw new UnauthorizedException("Sign in to apply a coupon");
        }
        String normalizedCode = code.trim().toUpperCase();
        Coupon coupon = couponRepository.findByCodeIgnoreCase(normalizedCode)
                .orElseThrow(() -> new InvalidPaymentException("Invalid coupon code: " + normalizedCode));

        BigDecimal evalAmount = baseAmount != null && baseAmount.compareTo(BigDecimal.ZERO) > 0
                ? baseAmount
                : BigDecimal.ZERO;
        if (evalAmount.compareTo(BigDecimal.ZERO) <= 0 && auctionId != null && auctionClient != null) {
            try {
                AuctionDto auction = auctionClient.getAuctionById(auctionId);
                if (auction != null && auction.getCurrentPrice() != null) {
                    evalAmount = auction.getCurrentPrice();
                }
            } catch (Exception ignored) {
            }
        }
        validateCouponOrThrow(coupon, evalAmount);

        if (auctionId != null) {
            AppliedCoupon applied = appliedCouponRepository.findByAuctionIdAndBuyerId(auctionId, buyerId)
                    .orElseGet(() -> new AppliedCoupon(auctionId, buyerId, coupon.getCode()));
            applied.setCouponCode(coupon.getCode());
            appliedCouponRepository.save(applied);
        }

        return buildApplicationResponse(coupon, evalAmount, "Coupon " + coupon.getCode() + " applied successfully");
    }

    @Override
    @Transactional(readOnly = true)
    public CouponApplicationResponse getAppliedCoupon(Long auctionId, Long buyerId, BigDecimal baseAmount) {
        if (auctionId == null || buyerId == null) {
            return null;
        }
        Optional<AppliedCoupon> appliedOpt = appliedCouponRepository.findByAuctionIdAndBuyerId(auctionId, buyerId);
        if (appliedOpt.isEmpty()) {
            return null;
        }
        Optional<Coupon> couponOpt = couponRepository.findByCodeIgnoreCase(appliedOpt.get().getCouponCode());
        if (couponOpt.isEmpty()) {
            return null;
        }
        Coupon coupon = couponOpt.get();
        BigDecimal evalAmount = baseAmount != null && baseAmount.compareTo(BigDecimal.ZERO) > 0
                ? baseAmount
                : BigDecimal.ZERO;
        if (!isCouponValidForAmount(coupon, evalAmount)) {
            return null;
        }
        return buildApplicationResponse(coupon, evalAmount, "Applied coupon " + coupon.getCode());
    }

    private void validateCouponOrThrow(Coupon coupon, BigDecimal amount) {
        if (!coupon.isActive()) {
            throw new InvalidPaymentException("Coupon " + coupon.getCode() + " is currently inactive");
        }
        if (coupon.getExpiresAt() != null && coupon.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new InvalidPaymentException("Coupon " + coupon.getCode() + " has expired");
        }
        if (coupon.getMaxUses() != null && coupon.getUsedCount() >= coupon.getMaxUses()) {
            throw new InvalidPaymentException("Coupon " + coupon.getCode() + " has reached maximum usage limit");
        }
        if (amount.compareTo(BigDecimal.ZERO) > 0 && coupon.getMinOrderAmount() != null
                && amount.compareTo(coupon.getMinOrderAmount()) < 0) {
            throw new InvalidPaymentException(String.format(
                    "Coupon %s requires a minimum bid amount of ₹%.2f", coupon.getCode(), coupon.getMinOrderAmount()));
        }
    }

    private boolean isCouponValidForAmount(Coupon coupon, BigDecimal amount) {
        if (!coupon.isActive())
            return false;
        if (coupon.getExpiresAt() != null && coupon.getExpiresAt().isBefore(LocalDateTime.now()))
            return false;
        if (coupon.getMaxUses() != null && coupon.getUsedCount() >= coupon.getMaxUses())
            return false;
        if (amount.compareTo(BigDecimal.ZERO) > 0 && coupon.getMinOrderAmount() != null
                && amount.compareTo(coupon.getMinOrderAmount()) < 0)
            return false;
        return true;
    }

    private BigDecimal computeCouponDiscount(Coupon coupon, BigDecimal amount) {
        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            return BigDecimal.ZERO;
        }
        BigDecimal discount;
        if (coupon.getDiscountType() == DiscountType.PERCENTAGE) {
            discount = amount.multiply(coupon.getDiscountValue())
                    .divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);
            if (coupon.getMaxDiscountAmount() != null && coupon.getMaxDiscountAmount().compareTo(BigDecimal.ZERO) > 0) {
                discount = discount.min(coupon.getMaxDiscountAmount());
            }
        } else {
            discount = coupon.getDiscountValue();
        }
        return discount.min(amount).max(BigDecimal.ZERO);
    }

    private CouponApplicationResponse buildApplicationResponse(Coupon coupon, BigDecimal baseAmount, String msg) {
        BigDecimal discount = computeCouponDiscount(coupon, baseAmount);
        BigDecimal finalAmount = baseAmount.subtract(discount).max(BigDecimal.ZERO);
        CouponApplicationResponse resp = new CouponApplicationResponse();
        resp.setValid(true);
        resp.setCode(coupon.getCode());
        resp.setDiscountType(coupon.getDiscountType());
        resp.setDiscountValue(coupon.getDiscountValue());
        resp.setOriginalAmount(baseAmount);
        resp.setDiscountAmount(discount);
        resp.setFinalAmount(finalAmount);
        resp.setMessage(msg);
        return resp;
    }

    private CouponResponse mapToCouponResponse(Coupon c) {
        CouponResponse r = new CouponResponse();
        r.setId(c.getId());
        r.setCode(c.getCode());
        r.setDescription(c.getDescription());
        r.setDiscountType(c.getDiscountType());
        r.setDiscountValue(c.getDiscountValue());
        r.setMaxDiscountAmount(c.getMaxDiscountAmount());
        r.setMinOrderAmount(c.getMinOrderAmount());
        r.setMaxUses(c.getMaxUses());
        r.setUsedCount(c.getUsedCount());
        r.setActive(c.isActive());
        r.setExpiresAt(c.getExpiresAt());
        r.setCreatedAt(c.getCreatedAt());
        return r;
    }
}
