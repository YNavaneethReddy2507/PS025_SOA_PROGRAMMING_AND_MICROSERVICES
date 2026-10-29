# PS025: Master Implementation Plan

**Project**: PS025: Real-Time Distributed Bidding & Auction Clearance Engine  
**Evaluation Target**: 40/40 Marks  
**Architecture**: Spring Boot 3.3.5 / Spring Cloud 2023.0.3 / Microservices  
**Date**: October 2026

---

## 1. Plan Overview & Rubric Alignment

This plan governs the phase-wise execution required to achieve a verified score of **40/40** across the evaluation rubric:

1. **Criterion 1: Microservice Implementation (10 Marks)** $\to$ Phases 2, 7, 8, 11, 12
2. **Criterion 2: JWT Authentication (10 Marks)** $\to$ Phase 3
3. **Criterion 3: CRUD Operations with Load Balancing (10 Marks)** $\to$ Phases 4, 9, 10
4. **Criterion 4: MooC Completion (10 Marks)** $\to$ Phase 13

---

## 2. Phase-by-Phase Execution Roadmap

### PHASE 1 — Repository Audit and Rubric Gap Analysis (Current Phase)
- **Objective**: Full static analysis, test baseline execution, and gap documentation.
- **Deliverables**:
  - `docs/rubric-gap-analysis.md` (Created)
  - `docs/implementation-plan.md` (Created)
- **Verification**: Maven test baseline recorded (116/117 passing, 1 known race failure).
- **Git Commit**: `docs(review): map existing implementation to evaluation rubric`

---

### PHASE 2 — Complete Microservice Implementation
- **Objective**: Verify and complete the 6 core microservices without architectural regressions.
  1. `eureka-server` (Registry on port 8761)
  2. `api-gateway` (Ingress on port 8080)
  3. `auth-service` (Identity on port 8081)
  4. `auction-service` (Lifecycle on port 8082)
  5. `bidding-service` (Clearance engine on port 8083)
  6. `payment-service` (Escrow on port 8084)
- **Tasks**:
  - Verify database-per-service isolation (`auth_db`, `auction_db`, `bidding_db`, `payment_db`).
  - Verify OpenFeign inter-service clients and error decoders.
  - Standardize error responses using `ErrorResponse` DTO.
- **Verification**: All 6 services compile cleanly.
- **Git Commit**: `feat(services): complete core microservice functionality`

---

### PHASE 3 — Harden JWT Authentication and Authorization
- **Objective**: Ensure comprehensive security at the Gateway and microservice boundary.
- **Tasks**:
  - Verify dual-identifier authentication (username or email).
  - Verify BCrypt hashing with work factor $\ge 10$.
  - Test JWT claims integrity, expiration, and signature tampering.
  - Verify Gateway `AuthenticationFilter` header-stripping to eliminate spoofing.
  - Verify role checks for `BUYER`, `SELLER`, and `ADMIN`.
- **Verification**: Run `auth-service` security test suite (24 tests) and Gateway filter tests (6 tests).
- **Git Commit**: `feat(security): harden jwt authentication and authorization`

---

### PHASE 4 — Complete Auction CRUD Operations
- **Objective**: Verify and guarantee complete CRUD lifecycle on Auctions.
- **Tasks**:
  - **Create**: Input validation, future time window, positive starting price and increment.
  - **Read**: Pagination/filtering by status and category, seller-specific catalog query.
  - **Update**: Allow updates to title/description for `SCHEDULED` auctions; reject updates to `ACTIVE` or `CLOSED` auctions.
  - **Delete**: Soft/hard delete permitted only if auction has not started or has zero bids.
  - **Lifecycle Actions**: Explicit `/start`, `/close`, `/clear`, `/cancel` state machine guards.
- **Verification**: Run `auction-service` test suite (23 tests).
- **Git Commit**: `feat(auction): complete validated auction crud operations`

---

### PHASE 5 — Complete Bidding Operations and Concurrency Safety
- **Objective**: Resolve the baseline test failure and verify high-concurrency bidding invariants.
- **Tasks**:
  - Fix `BiddingConcurrencyTest.testSimultaneousBidAndAuctionClose` by ensuring the baseline qualifying bid satisfies the reserve price threshold or asserting deterministic clearance against accepted bids.
  - Re-verify in-memory mutex locking (`ReentrantLock(true)`) per auction ID.
  - Verify sub-threshold bid rejection (`bidAmount < currentHighestBid + minBidIncrement`).
  - Verify anti-shill bidding restriction (`bidderId != sellerId`).
  - Verify price-time priority deterministic tie-breaking.
- **Verification**: Run `bidding-service` test suite (31/31 passing).
- **Git Commit**: `feat(bidding): enforce concurrent bid validation and fairness`

---

### PHASE 6 — Complete Payment Service and Winner Clearance
- **Objective**: Ensure financial transaction safety and automated escrow clearance.
- **Tasks**:
  - Verify wallet balances, deposit operations, and ledger transactions.
  - Verify 5% platform fee deduction and automated credit to seller wallet.
  - Verify idempotent payment settlement (duplicate calls return existing transaction ID).
  - Test payment failure simulation and graceful error reporting.
- **Verification**: Run `payment-service` test suite (32/32 passing).
- **Git Commit**: `feat(payment): implement reliable winner payment clearance`

---

### PHASE 7 — Complete Eureka Service Discovery
- **Objective**: Validate dynamic registration, heartbeat leases, and self-preservation disabling.
- **Tasks**:
  - Verify Eureka client configuration in all 5 microservices.
  - Verify instances report `UP` in `/eureka/apps`.
  - Ensure services use discovery VIP names rather than static IP addresses.
- **Verification**: Execute Eureka discovery tests.
- **Git Commit**: `feat(discovery): verify eureka registration and service discovery`

---

### PHASE 8 — Secure and Verify API Gateway
- **Objective**: Secure the reactive ingress proxy.
- **Tasks**:
  - Validate routes to all 4 business services via `lb://<service-id>`.
  - Verify public routes (`/api/auth/**`, `GET /api/auctions/**`) bypass JWT filter.
  - Verify protected routes require valid `Bearer <token>`.
  - Verify CORS policy and HTTP header forwarding (`X-User-Id`, `X-User-Role`).
- **Verification**: Run `api-gateway` test suite (6/6 passing).
- **Git Commit**: `feat(gateway): secure api routing and discovery-based ingress`

---

### PHASE 9 — CRUD Load Balancing: Highest-Priority Evaluation Requirement
- **Objective**: Fulfill the 10-mark "CRUD with Load Balancing" rubric criterion with irrefutable proof.
- **Tasks**:
  - Configure multi-instance deployment profile for `auction-service` (Instance 1 on `8082`, Instance 2 on `8085`).
  - Register both instances simultaneously under `AUCTION-SERVICE` in Eureka.
  - Execute a automated test script issuing sequential CRUD requests through API Gateway (`http://localhost:8080/api/auctions`).
  - Capture evidence of round-robin request distribution between ports 8082 and 8085.
  - Verify database consistency: both instances operate on the single `auction_db` schema without lost updates.
  - Author complete verification report: `docs/load-balancing-verification.md`.
- **Verification**: Script output showing alternating instance responses and shared state consistency.
- **Git Commit**: `feat(load-balancing): verify multi-instance crud routing`

---

### PHASE 10 — Automated Testing and Evaluation Evidence
- **Objective**: Run the comprehensive end-to-end integration and concurrency test suite across all modules.
- **Tasks**:
  - Verify complete 10-step E2E lifecycle workflow:
    1. Register user
    2. Authenticate & extract JWT
    3. Create auction (`SCHEDULED`)
    4. Start auction (`ACTIVE`)
    5. Submit concurrent bids
    6. Reject sub-threshold bids
    7. Close auction (`CLOSED`)
    8. Deterministically compute winner
    9. Settle payment & deduct platform fee
    10. Verify final state in database
  - Update `docs/testing.md` with final test execution matrix (117/117 passing).
- **Verification**: `mvn clean test` completes with 0 failures across the entire reactor.
- **Git Commit**: `test(system): verify security crud bidding and load balancing`

---

### PHASE 11 — Configuration, Database, and Reliability Review
- **Objective**: Harden database connections, externalize configuration, and eliminate hardcoded secrets.
- **Tasks**:
  - Externalize `${JWT_SECRET}` and `${SPRING_DATASOURCE_PASSWORD}`.
  - Audit `application.yml` files for consistent timeouts (5000ms Feign connect/read).
  - Ensure zero committed credentials.
- **Verification**: Config validation review.
- **Git Commit**: `fix(config): standardize secure service configuration`

---

### PHASE 12 — Deployment and Demonstration Readiness
- **Objective**: Restore missing Dockerfiles and verify multi-container orchestration.
- **Tasks**:
  - Restore `auction-service/Dockerfile` and `auth-service/Dockerfile`.
  - Validate `docker-compose.yml` health checks, port bindings, and startup order.
  - Document local STS / IntelliJ startup vs Docker Compose startup in `docs/deployment.md`.
- **Verification**: Verify Docker build files syntax and compose validity.
- **Git Commit**: `build(deployment): verify reproducible microservice deployment`

---

### PHASE 13 — MooC Certification Tracking
- **Objective**: Target the 10-mark MooC rubric criterion with formal tracking documentation.
- **Tasks**:
  - Author `docs/mooc-completion-tracker.md`.
  - Define two target courses aligned with PS025:
    1. *Building Scalable Java Microservices with Spring Boot & Spring Cloud*
    2. *Distributed Systems & Cloud Computing Architecture*
  - Provide evidence recording template and checklist for the user to upload certification links.
- **Verification**: Verification checklist documented.
- **Git Commit**: `docs(mooc): add certification completion and evidence tracker`

---

### PHASE 14 — Final Rubric Audit and Project Freeze
- **Objective**: Final 40/40 rubric review and demonstration runbook.
- **Deliverables**:
  - `docs/final-rubric-review.md` (Detailed evidence for all 4 criteria)
  - `docs/demo-checklist.md` (Step-by-step evaluator demonstration script)
- **Verification**: Final Maven reactor build and artifact inspection.
- **Git Commit**: `docs(review): finalize rubric evidence and demonstration checklist`

---

## 3. Git Safety and Change Management Rules

1. **Focused Atomic Commits**: One clear commit per completed phase with the designated commit message.
2. **Never Overwrite User Work**: Preserve all uncommitted modifications in `Role.java`, `PaymentController.java`, and `application.yml`.
3. **No Breaking Refactoring**: Maintain existing package names, DTO contracts, and database table schemas.
4. **Verification Gate**: Do not commit any phase until all relevant tests pass cleanly.
