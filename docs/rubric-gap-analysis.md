# PS025: Rubric-to-Feature Gap Analysis

**Project**: PS025: Real-Time Distributed Bidding & Auction Clearance Engine  
**Evaluation Target**: 40/40 Marks  
**Date**: October 2026  
**Status**: Baseline Audit Complete (Phase 1)

---

## 1. Executive Summary & Evaluation Framework

The project is being evaluated against the four pillars of the academic/technical evaluation rubric, targeting a perfect score of **40/40**:

| Rubric Criterion | Target Marks | Current Assessment | Readiness Level |
| :--- | :---: | :---: | :---: |
| **1. Microservice Implementation** | 10 / 10 | **Partial / High** | 6 microservices built, Eureka discovery active, Feign RPC connected, 1 test failure in Bidding Service concurrency |
| **2. JWT Authentication** | 10 / 10 | **Complete / High** | Dual-identifier login, BCrypt hashing, stateless HMAC-SHA256 JWT, Gateway filter, header sanitization |
| **3. CRUD Operations with Load Balancing** | 10 / 10 | **Partial / Priority** | Full Auction CRUD implemented; Spring Cloud LoadBalancer configured; requires verifiable dual-instance deployment & routing proof |
| **4. MooC Completion** | 10 / 10 | **Pending / User Action** | Zero records currently in repository; tracker template and verification rubric established |
| **TOTAL** | **40 / 40** | **30 / 40 (Technical 30/30 in progress)** | **On track for 40/40** |

---

## 2. Repository Baseline Audit

### 2.1 System Environment & Tech Stack

- **Operating System**: Windows 11 (build 10.0)
- **Java Platform**: OpenJDK 25.0.2 LTS (runtime: Eclipse Adoptium JDK 25)
- **Source Target**: Java 17 (`pom.xml` target 17, runtime compatibility verified)
- **Build Tool**: Apache Maven 3.9.11
- **Frameworks**:
  - Spring Boot `3.3.5`
  - Spring Cloud `2023.0.3` (Eureka Server, Eureka Client, Spring Cloud Gateway, Spring Cloud LoadBalancer, OpenFeign)
  - JJWT `0.12.6` (API, Impl, Jackson)
  - Lombok `1.18.36`
  - MySQL Connector/J `8.0+`
  - In-Memory H2 Database (used for isolated JUnit 5 test suites)

### 2.2 Network Topology, Ports & Database Ownership

Each microservice strictly obeys the **Database-per-Service** architectural pattern:

| Microservice | Downstream Port | Database Schema | Primary Role | Discovery Name |
| :--- | :---: | :---: | :--- | :--- |
| **Eureka Server** | `8761` | None | Service Registry & Discovery | `eureka-server` |
| **API Gateway** | `8080` | None | Centralized Ingress & JWT Filter | `api-gateway` |
| **Auth Service** | `8081` | `auth_db` | User Identity, BCrypt, Token Issuance | `auth-service` |
| **Auction Service** | `8082` | `auction_db` | Catalog, CRUD, Lifecycle Scheduler | `auction-service` |
| **Bidding Service** | `8083` | `bidding_db` | ReentrantLock Mutex, Bids, Clearance | `bidding-service` |
| **Payment Service** | `8084` | `payment_db` | Wallets, Transactions, Escrow Settlement | `payment-service` |

### 2.3 Git Working Tree Status

Git working branch: `main` (commit `b9993e6 chore: remove unnecessary files and IDE artifacts`).  
Unstaged user changes detected and preserved:
- `auction-service/Dockerfile`: deleted in working tree (needs restoration in Phase 12).
- `auth-service/Dockerfile`: deleted in working tree (needs restoration in Phase 12).
- `auth-service/src/main/java/com/auction/auth/entity/Role.java`: user added `@JsonCreator fromString()` handling `ROLE_` prefixes.
- `payment-service/src/main/java/com/auction/payment/controller/PaymentController.java`: regex path variable `/wallet/{userId:[0-9]+}` added.
- `init-mysql.sql` & service `application.yml` files: local password changed from `rootpassword` to `root`.

### 2.4 Baseline Test Execution Matrix

A complete Maven test execution (`mvn clean test`) across the reactor yielded:

```
[INFO] Reactor Summary for Distributed Auction Engine 1.0.0-SNAPSHOT:
[INFO] Distributed Auction Engine ......................... SUCCESS
[INFO] Eureka Service Registry ............................ SUCCESS (1 test)
[INFO] API Gateway ........................................ SUCCESS (6 tests)
[INFO] Auth Service ....................................... SUCCESS (24 tests)
[INFO] Auction Service .................................... SUCCESS (23 tests)
[INFO] Bidding Service .................................... FAILURE (30/31 passed)
[INFO] Payment Service .................................... SUCCESS (32 tests)
[INFO] Total tests: 117 | Passed: 116 | Failures: 1 | Errors: 0
```

#### Root Cause Analysis of Baseline Failure:
- **Failing Test**: `BiddingConcurrencyTest.testSimultaneousBidAndAuctionClose:471`
- **Error**: `AssertionFailedError: expected: not <null>` on `assertNotNull(clearance.getWinningBidderId())`
- **Cause**: The test configures an auction with starting price $100.00 and reserve price $150.00. The pre-placed bid is $120.00. During concurrent execution, the closing thread marks the auction as `CLOSED` after 10ms. On high-performance/multi-core environments, all worker threads attempting bids $\ge \$150.00$ are rejected due to `CLOSED` status. Clearance evaluates the highest accepted bid ($140.00 < \$150.00$), marking `reserveMet = false` and setting `winningBidderId = null`. The test assertion assumes a non-null winner.
- **Resolution Plan (Phase 5)**: Either pre-place a qualifying initial bid $\ge \text{reservePrice}$ ($150.00) so a baseline winner is guaranteed regardless of thread race timing, or assert deterministic clearance behavior matching the exact accepted bids.

---

## 3. Rubric Criterion 1: Microservice Implementation (10 Marks)

### 3.1 Requirements
- 6 independently deployable microservices with isolated responsibilities.
- Clean separation of Controller, Service, Repository, DTO, and Entity layers.
- Isolated databases (Database-per-Service) with zero cross-database queries or foreign keys.
- Declarative inter-service communication via Spring Cloud Eureka and OpenFeign.
- Consistent HTTP status codes, validation, and centralized exception handling (`@RestControllerAdvice`).

### 3.2 Current Implementation State
- **Eureka Server (`eureka-server`)**: Configured on port `8761`, standalone mode (`register-with-eureka: false`, `fetch-registry: false`). Actuator health exposed.
- **API Gateway (`api-gateway`)**: Spring Cloud Gateway on port `8080`, reactive discovery locator enabled, load-balanced route mapping (`lb://`), global CORS, JWT filter.
- **Auth Service (`auth-service`)**: Spring Security 6 stateless filter chain, BCrypt password hashing, JWT token generator and validator.
- **Auction Service (`auction-service`)**: CRUD operations, lifecycle state transitions (`SCHEDULED` $\to$ `ACTIVE` $\to$ `CLOSED` / `CANCELLED`), background expiry scheduler polling every 30s, Feign clients to Bidding and Payment services.
- **Bidding Service (`bidding-service`)**: High-concurrency in-memory locking (`ConcurrentHashMap<Long, ReentrantLock>`), bid validation, price-time priority deterministic clearance.
- **Payment Service (`payment-service`)**: Digital wallet ledger, 5% automated platform fee calculation, mock payment processing, idempotent escrow settlement.

### 3.3 Identified Gaps & Deficiencies
1. **Bidding Concurrency Test Failure**: 1 test out of 31 fails due to reserve price race condition.
2. **Feign Error Decoders**: While custom error decoders exist (`AuctionFeignErrorDecoder`, `PaymentFeignErrorDecoder`), fallback factories or CircuitBreakers should be verified to ensure graceful degradation if downstream services are unresponsive.
3. **Containerization**: `auction-service` and `auth-service` Dockerfiles are deleted in the working directory; must be restored and verified with `docker-compose.yml`.

### 3.4 Acceptance Criteria & Verification Method
- All 6 microservices build without errors (`mvn clean compile`).
- 100% of reactor unit, integration, and security tests pass without skips or failures.
- Inter-service Feign calls return proper HTTP status codes and domain error models on network failures.

---

## 4. Rubric Criterion 2: JWT Authentication (10 Marks)

### 4.1 Requirements
- Secure user registration with unique username and email validation.
- Dual-identifier authentication (login via either username OR email).
- Cryptographic password hashing using `BCryptPasswordEncoder` (strength $\ge 10$).
- Stateless JWT issuance with standard and custom claims (`userId`, `role`, `email`, `sub`).
- JWT validation at the API Gateway edge and downstream microservices.
- Rejection of malformed, expired, invalidly signed, or missing tokens.
- Role-Based Access Control (`BUYER`, `SELLER`, `ADMIN`).
- Zero plaintext passwords in logs or responses; no full tokens logged.

### 4.2 Current Implementation State
- **Auth Controller**: Supports `/api/auth/register`, `/api/auth/login`, `/api/auth/validate`.
- **Dual-Identifier Login**: Implemented in `AuthServiceImpl.login()`:
  ```java
  User user = userRepository.findByUsername(req.getIdentifier())
      .or(() -> userRepository.findByEmail(req.getIdentifier()))
      .orElseThrow(() -> new InvalidCredentialsException("Invalid username/email or password"));
  ```
- **Cryptographic Security**: HMAC-SHA256 signature with minimum 256-bit key via `Keys.hmacShaKeyFor(secret.getBytes())`.
- **Gateway Filter (`AuthenticationFilter`)**:
  - Extracts Bearer token from `Authorization` header.
  - Strips untrusted incoming `X-User-Id`, `X-User-Email`, `X-User-Role` headers to prevent identity spoofing.
  - Injects validated user claims into downstream request headers.
- **Downstream Security (`JwtUtil`)**:
  - `bidding-service`, `auction-service`, and `payment-service` independently validate tokens and verify ownership.
- **Negative Testing Suite**: Already covers:
  - Missing token (`401 Unauthorized`)
  - Malformed token (`401 Unauthorized`)
  - Expired token (`401 Unauthorized`)
  - Tampered signature (`401 Unauthorized` / `403 Forbidden`)
  - Duplicate registration (`409 Conflict`)
  - Wrong password (`401 Unauthorized`)

### 4.3 Identified Gaps & Deficiencies
1. **Public Endpoint Whitelisting**: Ensure catalog endpoints (`GET /api/auctions/**`, `GET /api/bids/auction/**`) are universally reachable without authentication while mutation endpoints (`POST`, `PUT`, `DELETE`) are strictly secured.
2. **Environment Variable Parity**: Standardize `${JWT_SECRET}` across all 5 Spring services and Docker Compose to avoid mismatched key errors.

### 4.4 Acceptance Criteria & Verification Method
- Gateway rejects unauthenticated mutation requests with HTTP 401.
- Tampered JWT tokens are rejected immediately.
- Sellers cannot modify other sellers' auctions or bid on their own auctions.
- Postman collection execution confirms 100% pass on authentication scenarios.

---

## 5. Rubric Criterion 3: CRUD Operations with Load Balancing (10 Marks) — HIGHEST PRIORITY

### 5.1 Requirements
- Full CRUD operations implemented on domain entities (Auctions, Bids, Payments).
- Load balancing configured via Spring Cloud LoadBalancer and Eureka Service Registry.
- Gateway and Feign clients route requests via logical service names (`lb://auction-service`).
- **Verifiable Multi-Instance Demonstration**:
  - Run at least two concurrent instances of a CRUD service (e.g. `auction-service` on port `8082` and `8085`).
  - Demonstrate requests distributed across instances (Round-Robin or Reactive LoadBalancer).
  - Both instances connect to the same shared service database (`auction_db`) with zero data loss or dirty writes.
  - Document complete evidence in `docs/load-balancing-verification.md`.

### 5.2 Current Implementation State
- **CRUD Operations**:
  - **Create**: `POST /api/auctions` (creates auction in `SCHEDULED` status with price and increment validation).
  - **Read**: `GET /api/auctions` (list with category/status filters), `GET /api/auctions/{id}`.
  - **Update**: `PUT /api/auctions/{id}` (updates title, description, category before start; rejects updates on closed auctions).
  - **Delete**: `DELETE /api/auctions/{id}` (soft/hard deletion permitted only for `SCHEDULED` auctions with zero bids).
  - **Lifecycle**: `POST /api/auctions/{id}/start`, `/close`, `/clear`, `/cancel`.
- **Load Balancing Infrastructure**:
  - `spring-cloud-starter-loadbalancer` is included in `api-gateway` POM.
  - Route definitions use `uri: lb://auction-service`, `uri: lb://bidding-service`, etc.
  - OpenFeign clients use `@FeignClient(name = "auction-service")`.

### 5.3 Identified Gaps & Deficiencies
1. **Multi-Instance Demonstration Missing**: Currently only a single instance of `auction-service` (port 8082) is configured in `application.yml` and `docker-compose.yml`.
2. **Load Balancing Evidence Missing**: No automated script or log trace demonstrating requests alternating between Instance 1 (8082) and Instance 2 (8085).
3. **Documentation Missing**: `docs/load-balancing-verification.md` has not yet been authored.

### 5.4 Acceptance Criteria & Verification Method
- Configure profile/parameters to launch `auction-service-instance-1` (port 8082) and `auction-service-instance-2` (port 8085).
- Register both instances under `AUCTION-SERVICE` in Eureka.
- Send a sequence of 10 consecutive CRUD requests through API Gateway (`http://localhost:8080/api/auctions`).
- Capture response headers or instance ID logs showing alternating request handling.
- Author `docs/load-balancing-verification.md` with complete architecture diagrams, curl commands, instance registration logs, and database consistency evidence.

---

## 6. Rubric Criterion 4: MooC Completion (10 Marks)

### 6.1 Requirements
- 2 completed MooC courses or industry certifications related to Distributed Systems, Spring Boot, Microservices, Cloud Computing, or Software Architecture.
- Course name, official provider, enrollment/completion status, completion dates, and certificate verification links or uploaded credentials.
- Formal tracking artifact: `docs/mooc-completion-tracker.md`.

### 6.2 Current Implementation State
- Currently **0 records** exist in the repository.
- No course certificates or evidence links have been committed.

### 6.3 Identified Gaps & Deficiencies
- No course tracker document (`docs/mooc-completion-tracker.md`).
- Awaiting user input / uploaded certificate evidence.

### 6.4 Acceptance Criteria & Verification Method
- Author `docs/mooc-completion-tracker.md` with dual course slots, syllabus mapping to PS025, and verification checklists.
- Flag required user action to provide certificate URLs/documents to achieve the full 10/10 marks.

---

## 7. Component-by-Component Rubric Matrix

| Component / Feature | Rubric Mapping | Current Status | Action Required |
| :--- | :--- | :---: | :--- |
| **Eureka Server** | Criterion 1 (Discovery) | `COMPLETE` | Verify dynamic deregistration & lease renewal |
| **API Gateway Ingress** | Criterion 1 & 2 (Edge Security) | `COMPLETE` | Verify path stripping, public vs private routing |
| **User Registration & Login** | Criterion 2 (JWT Auth) | `COMPLETE` | Verify `Role` enum handling |
| **Stateless JWT Governance** | Criterion 2 (JWT Auth) | `COMPLETE` | Verified with unit tests |
| **Auction CRUD Operations** | Criterion 3 (CRUD) | `COMPLETE` | Verify delete constraints |
| **Auction Lifecycle Engine** | Criterion 1 & 3 (CRUD) | `COMPLETE` | Background scheduled task verified |
| **Concurrent Bidding Engine** | Criterion 1 (Microservices) | `PARTIAL` | Fix 1 test failure in `BiddingConcurrencyTest` |
| **Deterministic Price-Time Clearance** | Criterion 1 (Microservices) | `COMPLETE` | Tie-breaking priority verified |
| **Wallet & Escrow Payment** | Criterion 1 (Microservices) | `COMPLETE` | 32/32 tests passing |
| **5% Platform Fee Calculation** | Criterion 1 (Microservices) | `COMPLETE` | Verified in `PaymentServiceImpl` |
| **CRUD Load Balancing** | Criterion 3 (Load Balancing) | `PARTIAL` | **Priority**: Run dual instances, capture routing logs, write verification doc |
| **Docker Compose Deployment** | Criterion 1 (Microservices) | `PARTIAL` | Restore missing Dockerfiles, verify multi-container startup |
| **MooC Certification Evidence** | Criterion 4 (MooC) | `MISSING` | Create `docs/mooc-completion-tracker.md` |

---

## 8. Summary of Baseline Gaps & Action Items

1. **Gap 1 (Fix Test Regression)**: Resolve the reserve price assertion timing in `BiddingConcurrencyTest.testSimultaneousBidAndAuctionClose` to achieve a 100% green test suite (117/117).
2. **Gap 2 (Load Balancing Proof)**: Implement dual-instance runtime configuration for `auction-service`, execute multi-instance CRUD requests through the Gateway, and generate `docs/load-balancing-verification.md`.
3. **Gap 3 (MooC Tracker)**: Create `docs/mooc-completion-tracker.md` with full course specifications and an actionable evidence checklist.
4. **Gap 4 (Containerization Readiness)**: Restore Dockerfiles for `auction-service` and `auth-service` and verify `docker-compose.yml`.
5. **Gap 5 (Documentation & Audit)**: Author `docs/implementation-plan.md`, `docs/final-rubric-review.md`, and `docs/demo-checklist.md`.
