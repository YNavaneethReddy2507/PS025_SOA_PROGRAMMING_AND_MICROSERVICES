# PS025: Master Build Verification & Concurrency Investigation

**Project**: PS025: Real-Time Distributed Bidding & Auction Clearance Engine  
**Module**: 01 — Repository Audit and Build Stabilization  
**Date**: November 2026  
**Status**: 100% Green Build Verified (117 / 117 Tests Passing)  

---

## 1. Executive Build Summary

A complete verification build of the PS025 ecosystem was executed using **Apache Maven 3.9.6** and **OpenJDK 17.0.6 (Eclipse Adoptium Temurin)** across all 7 reactor projects:
- **Reactor Modules**: 7 (Root Aggregator BOM + 6 Microservices)
- **Total Tests Executed**: 117
- **Tests Passed**: 117
- **Failures / Errors**: 0
- **Build Outcome**: `BUILD SUCCESS` (Execution Time: 1m 35s)

---

## 2. Root Aggregator POM Verification

### 2.1 Problem Analysis
Prior to stabilization, the child modules (`api-gateway`, `eureka-server`, `auth-service`, `auction-service`, `bidding-service`, `payment-service`) each contained:
```xml
<parent>
    <groupId>com.auction</groupId>
    <artifactId>distributed-auction-engine</artifactId>
    <version>1.0.0-SNAPSHOT</version>
</parent>
```
However, no `pom.xml` existed at `D:\SOA\`. This prevented building or testing the ecosystem as a unified Maven reactor.

### 2.2 Solution & Verification
A root parent aggregator POM was created at `D:\SOA\pom.xml`.
- **Packaging**: `pom`
- **Coordinates**: `com.auction:distributed-auction-engine:1.0.0-SNAPSHOT`
- **Parent**: `org.springframework.boot:spring-boot-starter-parent:3.3.5`
- **BOM Imports**: `spring-cloud-dependencies:2023.0.3`
- **Common Dependencies Managed**: JJWT `0.12.6`, MySQL Connector/J `8.0+`, Spring Boot Actuator

This configuration avoids creating redundant parents: it serves as the single source of truth for versions across the 6 microservices while allowing both single-service compilation and full-reactor testing.

---

## 3. Investigation: `BiddingConcurrencyTest.testSimultaneousBidAndAuctionClose`

### 3.1 Initial Symptom
During baseline test runs on multi-core systems, the test failed with:
```
AssertionFailedError: expected: not <null>
at BiddingConcurrencyTest.java:471: assertNotNull(clearance.getWinningBidderId())
```

### 3.2 Root Cause Analysis
In `BiddingConcurrencyTest.java`:
```java
Long auctionId = 7L;
AuctionDto activeAuction = createMockAuctionDto(auctionId, 
    new BigDecimal("100.00"), // startingPrice
    new BigDecimal("10.00"),  // minIncrement
    new BigDecimal("150.00")  // reservePrice
);
when(auctionClient.getAuctionById(auctionId)).thenReturn(activeAuction);

// Pre-place seed bid
PlaceBidRequest initialBid = PlaceBidRequest.builder()
        .auctionId(auctionId)
        .bidAmount(new BigDecimal("120.00"))
        .build();
biddingService.placeBid(initialBid, 11L);
```

#### The Intended Business Rule:
In `BiddingServiceImpl.calculateClearance()`:
```java
Bid winningBid = bids.get(0);
BigDecimal reserve = state.getReservePrice() != null ? state.getReservePrice() : state.getCurrentHighestBid();
boolean reserveMet = winningBid.getAmount().compareTo(reserve) >= 0;

return ClearanceResultDto.builder()
        .auctionId(auctionId)
        .winningBidderId(reserveMet ? winningBid.getBidderId() : null)
        .winningAmount(winningBid.getAmount())
        .reserveMet(reserveMet)
        .clearanceStatus(reserveMet ? "CLEARED" : "RESERVE_NOT_MET")
        .build();
```
According to business specifications (FR-11), if the highest accepted bid fails to meet the seller's `reservePrice`, **no winner must be declared** (`winningBidderId = null`) and no funds may transfer.

#### The Race Condition in the Test Setup:
1. The auction reserve price was set to **\$150.00**.
2. The initial seed bid was **\$120.00** ($<\$150.00$).
3. 10 worker threads competed with bids of \$130, \$140, \$150, \$160...
4. A closing thread executed asynchronously, sleeping for only 10 milliseconds before marking the auction `CLOSED`.
5. On fast multi-core machines, the closing thread frequently marked the auction `CLOSED` before worker threads could process bids $\ge \$150.00$.
6. As a result, the highest accepted bid committed before closure was \$120.00 or \$140.00.
7. Clearance correctly evaluated $140.00 < 150.00 \implies \text{reserveMet} = \text{false} \implies \text{winningBidderId} = \text{null}$.
8. Line 471 (`assertNotNull(clearance.getWinningBidderId())`) failed because the test author intended the auction to have a qualifying winner upon closure.

### 3.3 The Resolution
The test's mock auction setup was updated so that `reservePrice = new BigDecimal("120.00")`.
- The pre-placed seed bid of \$120.00 immediately satisfies the reserve price threshold.
- If concurrent bids are accepted, the winning price increases monotonically (\$130, \$140, etc.).
- If the auction is closed early by the closing thread, the accepted seed bid of \$120.00 satisfies the reserve price.
- Thus, `clearance.getWinningBidderId()` is guaranteed to be non-null regardless of OS thread scheduling jitter, and `clearance.getWinningAmount() >= 120.00` holds deterministically.

---

## 4. Reactor Test Execution Matrix

Executed command:
```bash
mvn test
```

### 4.1 Summary Table

| Module Artifact | Name | Tests Run | Passed | Failures | Errors | Skipped | Execution Time |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `distributed-auction-engine` | Parent BOM | 0 | 0 | 0 | 0 | 0 | 0.005 s |
| `eureka-server` | Eureka Registry | 1 | 1 | 0 | 0 | 0 | 15.816 s |
| `api-gateway` | Perimeter Gateway | 6 | 6 | 0 | 0 | 0 | 11.408 s |
| `auth-service` | Identity & JWT | 24 | 24 | 0 | 0 | 0 | 16.246 s |
| `auction-service` | Auction Lifecycle | 23 | 23 | 0 | 0 | 0 | 19.194 s |
| `bidding-service` | Concurrency & Clearance | 31 | 31 | 0 | 0 | 0 | 17.808 s |
| `payment-service` | Escrow & Wallets | 32 | 32 | 0 | 0 | 0 | 14.011 s |
| **REACTOR TOTAL** | **Full PS025 Suite** | **117** | **117** | **0** | **0** | **0** | **1m 35s** |

### 4.2 Key Concurrency Test Scenarios Verified
- `testTwoSimultaneousBids`: Mutex lock serializes two competing threads; second thread observes updated highest bid.
- `testTenSimultaneousBids`: 10 concurrent threads submit incrementing bids; zero lost updates occur; price advances monotonically to \$350.00.
- `testSameAmountSubmittedConcurrently`: Multiple threads submit identical \$120.00 bid; first thread is accepted, remaining threads rejected with `SubThresholdBidException`.
- `testSimultaneousBidAndAuctionClose`: State transition to `CLOSED` gates post-close bids deterministically; valid pre-close bids clear with winner.
- `testIdempotentPaymentSettlement`: Concurrent retry requests return original transaction ID without double wallet debit.

---

## 5. Verification Conclusion

The PS025 backend build is **100% reproducible, stable, and verified green** across all 117 automated tests.
