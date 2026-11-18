# PS025 — Backend Microservice Functionality Verification Report

## 1. Executive Summary

This document verifies the complete, production-grade functionality of the six backend microservices comprising **PS025: Real-Time Distributed Bidding & Auction Clearance Engine**.

Following the Module 02 implementation and verification phase, all six Spring Boot microservices are stabilized, fully integrated via Eureka Service Discovery and Spring Cloud Gateway, communicate over OpenFeign with load-balancing, and enforce strict database ownership across their four respective MySQL databases.

### Verification Scorecard

| Microservice | Port | Database Schema | Test Count | Test Status | Build Result |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **eureka-server** | `8761` | None (Registry) | 1 | 1/1 Passing (100%) | **SUCCESS** |
| **api-gateway** | `8080` | None (Routing/Auth) | 9 | 9/9 Passing (100%) | **SUCCESS** |
| **auth-service** | `8081` | `auth_db` | 39 | 39/39 Passing (100%) | **SUCCESS** |
| **auction-service** | `8082` | `auction_db` | 46 | 46/46 Passing (100%) | **SUCCESS** |
| **bidding-service** | `8083` | `bidding_db` | 31 | 31/31 Passing (100%) | **SUCCESS** |
| **payment-service** | `8084` | `payment_db` | 34 | 34/34 Passing (100%) | **SUCCESS** |
| **Total Reactor** | — | — | **160** | **160/160 Passing (100%)** | **BUILD SUCCESS** |

---

## 2. Service-by-Service Functional Verification

### 2.1 Eureka Service Registry (`eureka-server`)
- **Port**: `8761`
- **Capabilities**:
  - Self-contained discovery engine (`register-with-eureka: false`, `fetch-registry: false`).
  - Automated heartbeat management (`lease-renewal-interval-in-seconds: 10`, `lease-expiration-duration-in-seconds: 30`).
  - Real-time instance metadata tracking and multi-instance round-robin load distribution.

### 2.2 API Gateway (`api-gateway`)
- **Port**: `8080`
- **Capabilities**:
  - Dynamic discovery locator integration with Eureka (`lower-case-service-id: true`).
  - Load-balanced reverse proxy routing using `lb://<service-name>`.
  - Non-blocking reactive `AuthenticationFilter`:
    - Strips spoofed client headers (`X-User-Id`, `X-User-Email`, `X-User-Role`).
    - Validates HMAC-SHA256 JWT tokens.
    - Extracts claims and safely injects verified user identity downstream.
  - Whitelists public GET endpoints (`/api/auctions/**`, `/api/bids/auction/**`) for transparent catalog browsing and bid history.
  - Full CORS policy with pre-flight OPTIONS support for `http://localhost:5173`.

### 2.3 Authentication & User Service (`auth-service`)
- **Port**: `8081` | **Database**: `auth_db`
- **Capabilities**:
  - **Registration** (`POST /api/auth/register`, `/api/v1/auth/register`): Unique username and email validation, BCrypt password hashing ($2a$), default role assignment (`BUYER`/`SELLER`/`ADMIN`).
  - **Dual-Identifier Login** (`POST /api/auth/login`, `/api/v1/auth/login`): Single input field supports authentication using either username or email.
  - **JWT Issuance & Verification**: 24-hour signed JWT tokens containing `userId`, `username`, `email`, and `role`.
  - **User Profile** (`GET /api/users/{id}`, `GET /api/users/me`): Returns profile details, creation timestamps, and role information.
  - **Role Management** (`PUT /api/users/{id}/role`, `PUT /api/users/{id}`): Dynamic role transition (e.g. upgrading BUYER to SELLER).

### 2.4 Auction Management Service (`auction-service`)
- **Port**: `8082` | **Database**: `auction_db`
- **Capabilities**:
  - **Create Auction** (`POST /api/auctions`): Validates starting price, reserve price, minimum increment, start/end dates, and image URL.
  - **Catalog Retrieval & Filtering** (`GET /api/auctions`): Filterable by status (`SCHEDULED`, `ACTIVE`, `CLOSED`, `CANCELLED`) and category string.
  - **Auction Details** (`GET /api/auctions/{id}`): Detailed view including current price, minimum increment, and highest bidder.
  - **Auction Lifecycle Operations**:
    - `POST /api/auctions/{id}/start` & `activate`: Transitions scheduled auctions to ACTIVE.
    - `POST /api/auctions/{id}/close`: Closes auction, calls `bidding-service` via OpenFeign to calculate clearance, and records winner.
    - `POST /api/auctions/{id}/cancel`: Cancels non-closed auctions.
    - `DELETE /api/auctions/{id}`: Deletes scheduled auctions; strictly prevents deleting active or closed auctions.
  - **Automated Expiration Scheduler**: Background scheduled worker (`AuctionExpirationScheduler`) scans for expired auctions every 10 seconds, initiates deterministic closure, and triggers automated escrow settlement.
  - **Subresource Bid Proxying**: Direct proxy endpoints for `/api/auctions/{id}/bids` and `/api/auctions/{id}/highest` via OpenFeign `BiddingClient`.

### 2.5 Real-Time Bidding Service (`bidding-service`)
- **Port**: `8083` | **Database**: `bidding_db`
- **Capabilities**:
  - **Place Bid** (`POST /api/bids`):
    - Concurrency control via per-auction `ReentrantLock`.
    - Enforces state validation (must be `ACTIVE` and before `endTime`).
    - Validates that the seller cannot bid on their own auction.
    - Enforces bid price thresholds: First bid $\ge$ starting price; subsequent bids $\ge \text{current} + \text{increment}$.
    - Asynchronously syncs highest bid to `auction-service` via `AuctionClient`.
  - **Bid Retrieval & History**:
    - `GET /api/bids/{id}`: Single bid details.
    - `GET /api/bids/auction/{auctionId}`: Chronological descending bids for a given auction.
    - `GET /api/bids/bidder/{bidderId}`: Complete bid history for an authenticated bidder.
    - `GET /api/bids/auction/{auctionId}/highest`: Current winning bid.
  - **Clearance Engine** (`GET /api/bids/auction/{auctionId}/clearance`):
    - Deterministic tie-breaking: `ORDER BY amount DESC, acceptedAt ASC`.
    - Evaluates reserve price threshold (`isReserveMet`).
    - Produces authoritative clearance outcome (`CLEARED`, `RESERVE_NOT_MET`, `NO_BIDS`).

### 2.6 Escrow Payment & Wallet Service (`payment-service`)
- **Port**: `8084` | **Database**: `payment_db`
- **Capabilities**:
  - **Wallet Initialization** (`POST /api/payments/wallet/init`): Explicitly initializes and persists a zero-balance user wallet if non-existent.
  - **Wallet Deposit** (`POST /api/payments/wallet/deposit`): Increments user wallet balance and creates an auditable `DEPOSIT` transaction record.
  - **Balance Inquiries**:
    - `GET /api/payments/wallet`: Fetches current wallet balance for authenticated caller via JWT or `X-User-Id`.
    - `GET /api/payments/wallet/{userId}`: Administrative or authorized balance inquiry.
  - **Transaction Ledger**:
    - `GET /api/payments/transactions/me`: Current user transaction history.
    - `GET /api/payments/transactions/user/{userId}`: Authorized user transaction history.
    - `GET /api/payments/transactions/{transactionId}`: Single transaction audit record.
  - **Winner Settlement** (`POST /api/payments/settle` & `POST /api/payments`):
    - Calculates platform fee (configurable, default 5%) and net seller payout (95%).
    - Atomically transfers funds between buyer and seller wallets.
    - Idempotent: Repeated settlement calls on the same auction ID return the existing completed transaction without double debiting.

---

## 3. Complete REST API Endpoint Inventory

| Service | Method | Route Path(s) | Auth Required | Description |
| :--- | :---: | :--- | :---: | :--- |
| **Auth** | `POST` | `/api/auth/register`, `/api/v1/auth/register` | No | Registers user with username, email, password, and role |
| **Auth** | `POST` | `/api/auth/login`, `/api/v1/auth/login` | No | Authenticates user by username or email; returns JWT |
| **Auth** | `GET` | `/api/auth/validate`, `/api/v1/auth/validate` | No | Validates JWT token validity and returns claims |
| **Auth** | `GET` | `/api/users/me`, `/api/v1/users/me` | Yes | Retrieves authenticated user profile |
| **Auth** | `GET` | `/api/users/{id}`, `/api/v1/users/{id}` | Yes | Retrieves user profile by user ID |
| **Auth** | `PUT` | `/api/users/{id}/role`, `/api/v1/users/{id}/role` | Yes | Updates role for user (BUYER / SELLER / ADMIN) |
| **Auth** | `PUT` | `/api/users/{id}`, `/api/v1/users/{id}` | Yes | Profile / role update alias |
| **Auction** | `POST` | `/api/auctions`, `/api/v1/auctions` | Yes | Creates new auction for authenticated seller |
| **Auction** | `GET` | `/api/auctions`, `/api/v1/auctions` | No | Lists auctions with optional status and category filters |
| **Auction** | `GET` | `/api/auctions/{id}`, `/api/v1/auctions/{id}` | No | Retrieves detailed auction by ID |
| **Auction** | `GET` | `/api/auctions/seller/{sellerId}`, `/api/v1/auctions/seller/{sellerId}` | No | Lists auctions created by seller |
| **Auction** | `GET` | `/api/auctions/winner/{winnerId}`, `/api/v1/auctions/winner/{winnerId}` | Yes | Lists auctions won by bidder |
| **Auction** | `PUT` | `/api/auctions/{id}`, `/api/v1/auctions/{id}` | Yes | Updates auction parameters (owner or admin only) |
| **Auction** | `DELETE`| `/api/auctions/{id}`, `/api/v1/auctions/{id}` | Yes | Deletes scheduled auction (owner or admin only) |
| **Auction** | `POST` | `/api/auctions/{id}/start`, `/api/v1/auctions/{id}/start` | Yes | Manually starts scheduled auction |
| **Auction** | `POST` | `/api/auctions/{id}/activate`, `/api/v1/auctions/{id}/activate` | Yes | Activates auction alias |
| **Auction** | `POST` | `/api/auctions/{id}/close`, `/api/v1/auctions/{id}/close` | Yes | Manually closes auction and calculates clearance |
| **Auction** | `POST` | `/api/auctions/{id}/cancel`, `/api/v1/auctions/{id}/cancel` | Yes | Cancels auction |
| **Auction** | `POST` | `/api/auctions/{id}/clear` | Yes | Closes, clears, and settles auction |
| **Auction** | `GET` | `/api/auctions/{id}/bids` | No | Proxies bids for auction via OpenFeign |
| **Auction** | `GET` | `/api/auctions/{id}/highest` | No | Proxies highest bid for auction via OpenFeign |
| **Bidding** | `POST` | `/api/bids`, `/api/v1/bids` | Yes | Submits a validated bid |
| **Bidding** | `GET` | `/api/bids/{id}`, `/api/v1/bids/{id}` | No | Retrieves bid by ID |
| **Bidding** | `GET` | `/api/bids/auction/{auctionId}`, `/api/v1/bids/auction/{auctionId}` | No | Retrieves bid list for auction |
| **Bidding** | `GET` | `/api/bids/bidder/{bidderId}`, `/api/v1/bids/bidder/{bidderId}` | Yes | Retrieves bid history for user |
| **Bidding** | `GET` | `/api/bids/auction/{auctionId}/highest`, `/api/v1/bids/auction/{auctionId}/highest` | No | Retrieves highest bid for auction |
| **Bidding** | `GET` | `/api/bids/auction/{auctionId}/clearance`, `/api/v1/bids/auction/{auctionId}/clearance`| Yes | Authoritative clearance calculation |
| **Payment** | `POST` | `/api/payments/wallet/init`, `/api/v1/payments/wallet/init` | Yes | Initializes wallet for authenticated user |
| **Payment** | `POST` | `/api/payments/wallet/deposit`, `/api/v1/payments/wallet/deposit` | Yes | Adds funds to user wallet |
| **Payment** | `GET` | `/api/payments/wallet`, `/api/v1/payments/wallet` | Yes | Retrieves authenticated user wallet balance |
| **Payment** | `GET` | `/api/payments/wallet/{userId}`, `/api/v1/payments/wallet/{userId}` | Yes | Retrieves user wallet balance |
| **Payment** | `POST` | `/api/payments/settle`, `/api/v1/payments/settle` | Yes | Settles auction payment between buyer and seller |
| **Payment** | `POST` | `/api/payments`, `/api/v1/payments` | Yes | Processes direct winner credit card/wallet payment |
| **Payment** | `GET` | `/api/payments/{id}`, `/api/v1/payments/{id}` | Yes | Retrieves payment details by ID |
| **Payment** | `GET` | `/api/payments/auction/{auctionId}`, `/api/v1/payments/auction/{auctionId}` | Yes | Retrieves payment for auction |
| **Payment** | `GET` | `/api/payments/transactions/{transactionId}` | Yes | Retrieves transaction record |
| **Payment** | `GET` | `/api/payments/transactions/me` | Yes | Retrieves transaction history for caller |
| **Payment** | `GET` | `/api/payments/transactions/user/{userId}` | Yes | Retrieves transaction history for user |

---

## 4. Architectural Gaps Resolved in Module 02

1. **Dual Routing Consistency (`/api` vs `/api/v1`)**:
   - Class-level annotations across all controllers (`AuthController`, `UserController`, `AuctionController`, `BiddingController`, `PaymentController`) and Gateway route predicates now uniformly handle both `/api/...` and `/api/v1/...` paths.
2. **Subresource Bidding Routing**:
   - Requests to `/api/auctions/{id}/bids` and `/api/auctions/{id}/highest` are now routed through the Gateway to `bidding-service` via a dedicated predicate, and also supported in `AuctionController` via OpenFeign `BiddingClient` for direct-service calls.
3. **Role Management & Profile Fetching**:
   - Implemented `UpdateRoleRequest`, `updateUserRole()` in `AuthService`, and added `GET /api/users/me` and `PUT /api/users/{id}/role` to enable role switching and profile inspection.
4. **Automated Auction Expiration Scheduler**:
   - Created `AuctionExpirationScheduler` in `auction-service` with periodic 10-second sweeps to automatically close expired auctions and trigger payment settlements without manual intervention.
5. **Wallet Initialization & Self-Service Transactions**:
   - Added `POST /api/payments/wallet/init` and `GET /api/payments/transactions/me` in `PaymentController`, ensuring clean initial wallet creation and transaction history queries.
6. **Strict Database Isolation**:
   - Verified that `auth-service` connects solely to `auth_db`, `auction-service` solely to `auction_db`, `bidding-service` solely to `bidding_db`, and `payment-service` solely to `payment_db`.

---

## 5. Verification Command Evidence

The complete Maven test suite was executed across all seven reactor projects:

```text
[INFO] ------------------------------------------------------------------------
[INFO] Reactor Summary for Distributed Auction Engine 1.0.0-SNAPSHOT:
[INFO] 
[INFO] Distributed Auction Engine ......................... SUCCESS [  0.004 s]
[INFO] Eureka Service Registry ............................ SUCCESS [ 10.178 s]
[INFO] API Gateway ........................................ SUCCESS [ 11.413 s]
[INFO] Auth Service ....................................... SUCCESS [ 14.528 s]
[INFO] Auction Service .................................... SUCCESS [ 17.064 s]
[INFO] Bidding Service .................................... SUCCESS [ 16.272 s]
[INFO] Payment Service .................................... SUCCESS [ 15.829 s]
[INFO] ------------------------------------------------------------------------
[INFO] BUILD SUCCESS
[INFO] ------------------------------------------------------------------------
[INFO] Total time:  01:25 min
[INFO] Finished at: 2026-11-18T21:31:01+05:30
[INFO] ------------------------------------------------------------------------
```

**Total Tests Executed:** 160  
**Failures:** 0  
**Errors:** 0  
**Skipped:** 0  
**Outcome:** 100% Green
