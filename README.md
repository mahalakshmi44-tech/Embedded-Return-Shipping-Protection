# ShieldCart — Embedded E-Commerce Return & Shipping Protection System

> **Status: 100% Complete (Full PRD Implementation)**  
> Full-stack web application built with **React.js**, **Java 21 + Spring Boot**, **Spring Security (JWT + BCrypt RBAC)**, **Spring Data JPA**, and **MySQL** (with H2 MySQL-mode fallback for zero-setup local preview).

## Prerequisites
- **Java 21**
- **Node.js 20+** & **npm**
- **MySQL 8+** *(optional for local preview; default profile uses H2 in MySQL compatibility mode)*

## Quick Start

### 1. Run Backend (`http://localhost:8080`)
```powershell
cd backend
.\mvnw.cmd spring-boot:run
```
To run against **MySQL**:
```powershell
cd backend
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=mysql"
```

### 2. Run Frontend (`http://localhost:5173`)
```powershell
cd frontend
npm install
npm run dev
```

### 3. Seeded Accounts
- **Customer:** `customer@shieldcart.demo` / `Customer@123`
- **Second Customer:** `priya.nair@example.com` / `Customer@123`
- **Administrator:** `admin@shieldcart.demo` / `Admin@12345`

## Implemented Modules (100% PRD Coverage)
- **Database Schema:** 8 relational tables (`users`, `products`, `orders`, `order_items`, `protection`, `claims`, `claim_status_history`, `protection_config`) in [schema-mysql.sql](backend/src/main/resources/db/schema-mysql.sql)
- **FR-01 Authentication & RBAC:** Registration, Login, Logout token revocation, `/api/auth/me`, BCrypt hashing, role & ownership guards
- **FR-02 Storefront & Product Management:** Active catalogue browsing, product search/detail, Admin CRUD & soft activate/deactivate
- **FR-03 Checkout & Quote Engine:** Explicit opt-in (unselected by default), server-calculated `PERCENTAGE` / `FIXED` / `TIERED` protection fees
- **FR-04 & FR-05 Orders & Protection Records:** Atomic transactional order placement, immutable unit-price & fee snapshots, Order Confirmation, My Orders, Order Detail
- **FR-06 & FR-08 Customer Claims & Tracking:** Protected-order claim submission (`LOST`, `STOLEN`, `DAMAGED`), magic-byte validated JPEG/PNG evidence uploads, My Claims, Claim Detail with status audit timeline
- **FR-07 Admin Panel:** Dashboard metrics, Claims Queue (pending-first), Claim Review (Approve/Reject with remarks & confirmation modal), Order Inspection, Protection Records, Protection Configuration

See [PROGRESS.md](PROGRESS.md) for the full requirement checklist.
