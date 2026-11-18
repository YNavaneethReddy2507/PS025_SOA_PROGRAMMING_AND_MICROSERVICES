# PS025: Repository Audit and Architectural Inventory

**Project**: PS025: Real-Time Distributed Bidding & Auction Clearance Engine  
**Module**: 01 — Repository Audit and Build Stabilization  
**Date**: November 2026  
**Auditor**: Senior Full-Stack & Microservices Architect  

---

## 1. Executive Repository Overview

The repository encapsulates an enterprise-grade, Service-Oriented Architecture (SOA) and microservices backend designed for real-time auction clearance, concurrent bid resolution, and automated escrow payment settlement.

### 1.1 Root Directory Layout
```
D:\SOA\
├── .env.example                                      # Canonical environment variables
├── .gitignore                                        # Standard Git exclusions
├── .project                                          # Eclipse project descriptor
├── pom.xml                                           # Master root aggregator & parent BOM
├── api-gateway/                                      # Spring Cloud Gateway (Port 8080)
├── auction-service/                                  # Auction Lifecycle & Catalog (Port 8082)
├── auth-service/                                     # IAM, Dual Login & JWT (Port 8081)
├── bidding-service/                                  # Mutex Locking & Bid Engine (Port 8083)
├── eureka-server/                                    # Service Registry & Discovery (Port 8761)
├── payment-service/                                  # Digital Wallets & Escrow (Port 8084)
├── docs/                                             # Architectural and verification manuals
└── target/                                           # Reactor build artifacts
```

---

## 2. Java and Build Platform Specifications

- **Java Platform Target**: Java 17 LTS (`pom.xml` configured for `source = 17`, `target = 17`)
- **Runtime Environment**: OpenJDK 17.0.6 (build 17.0.6+10, Temurin / Eclipse Adoptium)
- **Build Tool**: Apache Maven 3.9.6 (CLI path: `D:\maven\apache-maven-3.9.6\bin\mvn.cmd`)
- **Core Frameworks**:
  - Spring Boot `3.3.5` (`org.springframework.boot:spring-boot-starter-parent:3.3.5`)
  - Spring Cloud `2023.0.3` (`spring-cloud-dependencies`)
  - JJWT `0.12.6` (io.jsonwebtoken: `jjwt-api`, `jjwt-impl`, `jjwt-jackson`)
  - Spring Data JPA with Hibernate ORM
  - MySQL Connector/J `8.0+`
  - In-Memory H2 Database (used exclusively for isolated unit/integration test slices)

---

## 3. Maven Aggregator & Hierarchy Inspection

### 3.1 Parent / Child Dependency Model
Each child module explicitly declares the parent:
```xml
<parent>
    <groupId>com.auction</groupId>
    <artifactId>distributed-auction-engine</artifactId>
    <version>1.0.0-SNAPSHOT</version>
</parent>
```
The root aggregator POM (`D:\SOA\pom.xml`) binds all six child modules into a single build reactor:
```xml
<modules>
    <module>eureka-server</module>
    <module>api-gateway</module>
    <module>auth-service</module>
    <module>auction-service</module>
    <module>bidding-service</module>
    <module>payment-service</module>
</modules>
```
This enables single-command multi-module operations (`mvn clean test`, `mvn test-compile`, `mvn package`) while maintaining independent sub-module deployability.

---

## 4. Microservice Inspection & Layer Inventory

### 4.1 Service Registry: `eureka-server` (Port 8761)
- **Role**: Centralized instance registry and cluster heartbeat manager.
- **Key Configuration (`application.yml`)**:
  - `server.port: 8761`
  - `eureka.client.register-with-eureka: false` (standalone registry)
  - `eureka.client.fetch-registry: false`
- **Application Class**: `com.auction.eureka.EurekaServerApplication`
- **Tests**: `EurekaServerApplicationTests`, `EurekaServiceRegistrationTest` (1/1 passed)

### 4.2 Perimeter Gateway: `api-gateway` (Port 8080)
- **Role**: Reverse proxy ingress, edge token validation, header sanitization, and CORS handling.
- **Routing Rules**:
  - `/api/auth/**`, `/api/v1/auth/**`, `/api/users/**` $\to$ `lb://auth-service`
  - `/api/auctions/**`, `/api/v1/auctions/**` $\to$ `lb://auction-service`
  - `/api/bids/**`, `/api/v1/bids/**` $\to$ `lb://bidding-service`
  - `/api/payments/**`, `/api/v1/payments/**` $\to$ `lb://payment-service`
- **Filters**:
  - `AuthenticationFilter`: Intercepts secured routes, checks HMAC-SHA256 signature and expiration, strips incoming spoofed client headers (`X-User-*`), and injects verified token claims.
  - `GlobalLoggingFilter`: Observability and request duration tracing.
  - `RouteValidator`: Whitelists open auth endpoints and public catalog GET operations.
- **Tests**: `AuthenticationFilterTest`, `GatewayRoutingTest`, `GlobalLoggingFilterTest` (6/6 passed)

### 4.3 Identity & Access Management: `auth-service` (Port 8081)
- **Role**: User registration, credential authentication, BCrypt password hashing, and stateless JWT token issuance.
- **Database Schema**: `auth_db`
- **Controller Layer**:
  - `AuthController`: `/api/auth/register`, `/api/auth/login`, `/api/auth/validate`
  - `UserController`: `/api/users/{id}`
- **Service Layer**: `AuthService`, `AuthServiceImpl`
- **Repository Layer**: `UserRepository` (`findByUsername`, `findByEmail`, `existsByUsername`, `existsByEmail`)
- **Entity Model**: `User` (`id`, `username`, `email`, `password`, `role`), `Role` (`BUYER`, `SELLER`, `ADMIN`)
- **DTOs**: `RegisterRequest`, `LoginRequest`, `AuthResponse`, `ValidateTokenResponse`, `UserResponse`
- **Tests**: `AuthControllerTest`, `JwtSecurityTest`, `AuthServiceImplTest` (24/24 passed)

### 4.4 Auction Lifecycle & Catalog: `auction-service` (Port 8082)
- **Role**: Auction listing CRUD, lifecycle finite state machine, background expiration polling, clearance RPC.
- **Database Schema**: `auction_db`
- **Controller Layer**:
  - `AuctionController`: Full CRUD, `/start`, `/activate`, `/close`, `/cancel`, `/highest-bid`, `/clear`, `/seller/{sellerId}`, `/winner/{winnerId}`
- **Service Layer**:
  - `AuctionService`, `AuctionServiceImpl` (multi-threaded ReentrantLock per auction)
  - `AuctionScheduler` (polls every 30s for expired active auctions)
- **Feign Clients**:
  - `BiddingClient` (`lb://bidding-service`): `calculateClearance()`
  - `PaymentClient` (`lb://payment-service`): `processSettlement()`
- **Repository Layer**: `AuctionRepository` (`findByStatus`, `findByCategory`, `findBySellerId`, `findByWinnerId`, `findExpiredAuctions`)
- **Entity Model**: `Auction` (`id`, `title`, `description`, `category`, `imageUrl`, `startingPrice`, `currentPrice`, `minimumIncrement`, `reservePrice`, `startTime`, `endTime`, `status`, `sellerId`, `winnerId`, `version`, `createdAt`, `updatedAt`)
- **Tests**: `AuctionControllerTest`, `AuctionConcurrencyTest`, `EndToEndLifecycleIntegrationTest`, `AuctionSecurityTest`, `AuctionInterServiceCommunicationTest` (23/23 passed)

### 4.5 Real-Time Concurrent Bidding: `bidding-service` (Port 8083)
- **Role**: Atomic bid validation pipeline, per-auction in-memory mutex locking, deterministic price-time clearance.
- **Database Schema**: `bidding_db`
- **Controller Layer**:
  - `BiddingController`: `POST /api/bids`, `GET /api/bids/{id}`, `GET /api/bids/auction/{id}`, `GET /api/bids/auction/{id}/highest`, `GET /api/bids/auction/{id}/clearance`, `GET /api/bids/bidder/{bidderId}`
- **Service Layer**: `BiddingService`, `BiddingServiceImpl`
- **Repository Layer**:
  - `BidRepository` (`findByAuctionIdOrderByAmountDescAcceptedAtAsc`, `findByAuctionIdOrderByAcceptedAtDesc`, `findByBidderIdOrderByAcceptedAtDesc`)
  - `AuctionBidStateRepository` (`findByAuctionId`)
- **Entity Model**:
  - `Bid` (`id`, `auctionId`, `bidderId`, `amount`, `status`, `acceptedAt`, `createdAt`)
  - `AuctionBidState` (`id`, `auctionId`, `currentHighestBid`, `winningBidderId`, `minBidIncrement`, `reservePrice`, `sellerId`, `totalBidsCount`, `version`)
- **Tests**: `BiddingControllerTest`, `BiddingConcurrencyTest`, `BiddingSecurityTest`, `BiddingServiceImplTest` (31/31 passed)

### 4.6 Wallets, Escrow & Settlement: `payment-service` (Port 8084)
- **Role**: Digital wallet balances, deposits, automated 5% fee calculation, idempotent escrow clearance ledger.
- **Database Schema**: `payment_db`
- **Controller Layer**:
  - `PaymentController`: `POST /api/payments`, `GET /api/payments/{id}`, `POST /wallet/deposit`, `GET /wallet`, `GET /wallet/{userId}`, `POST /settle`, `GET /transactions/{id}`, `GET /transactions/user/{userId}`
- **Service Layer**: `PaymentService`, `PaymentServiceImpl`
- **Repository Layer**:
  - `WalletRepository` (`findByUserId`)
  - `PaymentTransactionRepository` (`findByTransactionId`, `findByAuctionId`, `findByBuyerId`, `findBySellerId`)
  - `PaymentRepository` (`findByAuctionId`)
- **Entity Model**:
  - `Wallet` (`id`, `userId`, `balance`, `lockedBalance`, `version`, `updatedAt`)
  - `PaymentTransaction` (`id`, `transactionId`, `auctionId`, `buyerId`, `sellerId`, `amount`, `platformFee`, `netSellerPayout`, `status`, `type`, `remarks`, `createdAt`)
  - `Payment` (`id`, `auctionId`, `winnerId`, `amount`, `paymentMethod`, `status`, `transactionReference`, `createdAt`)
- **Tests**: `PaymentControllerTest`, `PaymentConcurrencyTest`, `PaymentSecurityTest`, `PaymentWinnerTest`, `PaymentServiceImplTest` (32/32 passed)

---

## 5. Database Configurations & Schema Isolation

The project strictly follows the **Database-per-Service** architectural pattern. No foreign keys or SQL joins exist across databases.

| Service | Target Schema | Dedicated User | Production Privileges | Local Dev URL |
| :--- | :--- | :--- | :--- | :--- |
| `auth-service` | `auth_db` | `auth_user` | `ALL PRIVILEGES ON auth_db.*` | `jdbc:mysql://localhost:3306/auth_db` |
| `auction-service` | `auction_db` | `auction_user` | `ALL PRIVILEGES ON auction_db.*` | `jdbc:mysql://localhost:3306/auction_db` |
| `bidding-service` | `bidding_db` | `bidding_user` | `ALL PRIVILEGES ON bidding_db.*` | `jdbc:mysql://localhost:3306/bidding_db` |
| `payment-service` | `payment_db` | `payment_user` | `ALL PRIVILEGES ON payment_db.*` | `jdbc:mysql://localhost:3306/payment_db` |

- **JPA DDL Policy**: `hibernate.ddl-auto: update`
- **Test Isolation**: In-memory H2 database with `@ActiveProfiles("test")` configured across all microservice test runners.

---

## 6. Docker & Container Deployment Audit

- **Existing Dockerfiles**:
  - `api-gateway/Dockerfile` (Present, Alpine JRE 17 base)
  - `eureka-server/Dockerfile` (Present, Alpine JRE 17 base)
  - `bidding-service/Dockerfile` (Present, Alpine JRE 17 base)
  - `payment-service/Dockerfile` (Present, Alpine JRE 17 base)
- **Deployment Gaps**:
  - `auction-service/Dockerfile` and `auth-service/Dockerfile` were deleted in working copy and need restoration.
  - A root `docker-compose.yml` file orchestrating the 6 containers, `auction-mysql:3306`, and health-check dependencies (`mysqladmin ping`, `/actuator/health`) must be consolidated in Phase 12.

---

## 7. Frontend Status Audit

- **Current State**: **0% frontend code exists**.
- **Directory Inspection**: No `frontend/`, `client/`, or `ui/` directories exist in `D:\SOA`.
- **Target Implementation**: A completely new React + Vite application will be established in `d:\SOA\frontend` using:
  - React 18 / 19
  - Vite build tool
  - Tailwind CSS for responsive styling
  - React Router for client-side routing
  - Axios for HTTP communication with API Gateway (`http://localhost:8080`)
  - TanStack Query (React Query) for server-state caching and live poll intervals
  - React Hook Form for validated forms
  - Lucide icons for UI icons

---

## 8. Summary of Findings

1. **Backend Foundation**: Robust, DDD-compliant microservices ecosystem with solid security and concurrency models.
2. **Build System**: Unified through `d:\SOA\pom.xml` with zero build warnings.
3. **Test Status**: **117 / 117 tests passing (100% green)**.
4. **Readiness for Frontend**: Backend has all required query endpoints (`/winner/{id}`, `/bidder/{id}`, `/transactions/user/{id}`, `imageUrl`) to drive the complete frontend marketplace.
