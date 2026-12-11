# Development Progress Tracker (45% Completed / 55% Remaining)

## Completed — Milestone 1 (45%)
- [x] Monorepo setup (`backend/` Spring Boot 4 + Java 21 + Maven Wrapper, `frontend/` React 19 + Vite)
- [x] Full MySQL DDL schema (`schema-mysql.sql`) & all 6 JPA entities (`User`, `Product`, `Order`, `OrderItem`, `Protection`, `Claim`) + enums (`UserRole`, `OrderStatus`, `ProtectionStatus`, `ClaimReason`, `ClaimStatus`)
- [x] Spring Security stateless JWT + BCrypt password hashing + server-side token revocation on logout
- [x] Auth REST APIs (`POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`)
- [x] Public Product REST APIs (`GET /api/products`, `GET /api/products/{id}` filtering inactive products)
- [x] Admin RBAC verification endpoint (`GET /api/admin/summary`)
- [x] Data seeder with demo `CUSTOMER`, `ADMIN`, and 7 products (6 active, 1 inactive)
- [x] React Frontend: Home, Product Listing, Product Detail, Customer Login/Register, Admin Login, Cart (`CartContext`), Protected Routes, Responsive CSS
- [x] Backend Integration Tests (`TC-AUTH-01..05`, `TC-PROD-01..02`, logout revocation)

## Remaining — Milestone 2 (55%, to be built next)
- [ ] **FR-03 Checkout & Protection Quote Engine:** `POST /api/protection/quote`, configurable demo fee formula, Checkout page with explicit opt-in toggle (unselected by default)
- [ ] **FR-04 & FR-05 Order Persistence & Protection Records:** `POST /api/orders` transactional creation with server-recalculated totals & snapshots, `GET /api/orders/my-orders`, `GET /api/orders/{id}`, Order Confirmation, My Orders, Order Detail
- [ ] **FR-06 & FR-08 Customer Claims & Tracking:** `POST /api/claims` with controlled image evidence upload, `GET /api/claims/my-claims`, `GET /api/claims/{id}`, Claim Submission, My Claims, Claim Detail
- [ ] **FR-07 Admin Modules:** Admin Product CRUD (`/api/admin/products/**`), Admin Orders list/detail, Admin Protection records list, Admin Claims Queue & Approve/Reject workflow (`/api/admin/claims/**`)
- [ ] **Full E2E Testing & Handover:** Remaining test cases (`TC-CART-01..03`, `TC-CHK-01..05`, `TC-CLM-01..08`, security & responsive checks) + Postman / OpenAPI collection

## Pending Guide Confirmations (from PRD Page 10)
Before implementing the remaining 55%, confirm with your project guide if any custom rules are preferred:
1. **Fee Formula (A-02):** Percentage (e.g., 5% of subtotal), Fixed fee, or Tiered bands?
2. **Claim Window & Multi-Claim Policy (A-03):** Number of days allowed after order & 1 claim vs multiple claims per order?
3. **Return-Shipping Reason (A-04):** Keep `LOST`, `STOLEN`, `DAMAGED` only or add `RETURN_SHIPPING`?
4. **Admin Rejection Remarks & Order Status (A-05):** Mandatory remarks on reject? Should admin update order status (e.g., Delivered)?
