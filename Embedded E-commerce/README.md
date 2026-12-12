# ShieldCart — Embedded E-Commerce Return & Shipping Protection System

> **Current Status: Milestone 1 — 45% MVP Foundation Complete**  
> Academic demonstration application built with **React.js**, **Java 21 + Spring Boot**, **Spring Security**, **Spring Data JPA**, and **MySQL** (with zero-setup H2 MySQL-mode fallback for instant local preview).

## Prerequisites
- **Java 21** (verified: JDK 21)
- **Node.js 20+** & **npm**
- **MySQL 8+** *(optional for local preview; default profile uses H2 in MySQL compatibility mode)*

## Quick Start (45% MVP Demo)

### 1. Run Backend (`http://localhost:8080`)
```powershell
cd backend
.\mvnw.cmd spring-boot:run
```
To run against a local **MySQL** database:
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

### 3. Seeded Demo Accounts
- **Customer:** `customer@shieldcart.demo` / `Customer@123`
- **Administrator:** `admin@shieldcart.demo` / `Admin@12345`

## Implemented in 45% Milestone
- Full 6-table relational database schema (`users`, `products`, `orders`, `order_items`, `protection`, `claims`) + MySQL DDL ([schema-mysql.sql](backend/src/main/resources/db/schema-mysql.sql))
- **FR-01 Authentication & RBAC:** `/api/auth/register`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/me`, BCrypt password hashing, JWT bearer auth, `/api/admin/**` role guard
- **FR-02 Product Catalogue:** `/api/products`, `/api/products/{id}` (active products only)
- **Frontend Storefront & Cart:** Home, Product Listing + search, Product Detail + quantity validation, Customer Login/Register, Admin Login, Cart with live subtotal & quantity controls, Protected Route guards

See [PROGRESS.md](PROGRESS.md) for the exact 45% completed vs. 55% remaining breakdown.
