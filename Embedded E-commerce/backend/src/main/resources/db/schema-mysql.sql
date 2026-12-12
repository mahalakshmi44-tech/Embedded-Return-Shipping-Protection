-- Embedded E-Commerce Return & Shipping Protection System
-- MySQL Database Schema (Version 1.0 - PRD Pages 42-49)

CREATE TABLE IF NOT EXISTS users (
    user_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(190) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT uq_users_email UNIQUE (email),
    CONSTRAINT chk_users_role CHECK (role IN ('CUSTOMER', 'ADMIN'))
);

CREATE TABLE IF NOT EXISTS products (
    product_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    product_name VARCHAR(160) NOT NULL,
    description TEXT,
    price DECIMAL(12, 2) NOT NULL,
    image_url VARCHAR(500),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT chk_products_price CHECK (price >= 0)
);

CREATE TABLE IF NOT EXISTS orders (
    order_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_number VARCHAR(40) NOT NULL,
    user_id BIGINT NOT NULL,
    order_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    subtotal DECIMAL(12, 2) NOT NULL,
    protection_fee DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    total_amount DECIMAL(12, 2) NOT NULL,
    order_status VARCHAR(30) NOT NULL,
    CONSTRAINT uq_orders_order_number UNIQUE (order_number),
    CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users (user_id),
    CONSTRAINT chk_orders_amounts CHECK (subtotal >= 0 AND protection_fee >= 0 AND total_amount >= 0),
    CONSTRAINT chk_orders_status CHECK (order_status IN ('PLACED', 'CANCELLED'))
);

CREATE INDEX idx_orders_user_id ON orders (user_id);
CREATE INDEX idx_orders_order_date ON orders (order_date);

CREATE TABLE IF NOT EXISTS order_items (
    order_item_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(12, 2) NOT NULL,
    CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders (order_id) ON DELETE CASCADE,
    CONSTRAINT fk_order_items_product FOREIGN KEY (product_id) REFERENCES products (product_id),
    CONSTRAINT chk_order_items_quantity CHECK (quantity > 0),
    CONSTRAINT chk_order_items_unit_price CHECK (unit_price >= 0)
);

CREATE TABLE IF NOT EXISTS protection (
    protection_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT NOT NULL,
    protection_type VARCHAR(60) NOT NULL,
    protection_fee DECIMAL(12, 2) NOT NULL,
    protection_status VARCHAR(30) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_protection_order UNIQUE (order_id),
    CONSTRAINT fk_protection_order FOREIGN KEY (order_id) REFERENCES orders (order_id) ON DELETE CASCADE,
    CONSTRAINT chk_protection_fee CHECK (protection_fee >= 0),
    CONSTRAINT chk_protection_status CHECK (protection_status IN ('ACTIVE', 'INACTIVE'))
);

CREATE TABLE IF NOT EXISTS claims (
    claim_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    claim_number VARCHAR(40) NOT NULL,
    protection_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    claim_reason VARCHAR(30) NOT NULL,
    claim_description TEXT NOT NULL,
    evidence_path VARCHAR(500),
    claim_status VARCHAR(30) NOT NULL,
    admin_remarks TEXT,
    submitted_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    reviewed_by BIGINT NULL,
    reviewed_at DATETIME NULL,
    CONSTRAINT uq_claims_claim_number UNIQUE (claim_number),
    CONSTRAINT fk_claims_protection FOREIGN KEY (protection_id) REFERENCES protection (protection_id),
    CONSTRAINT fk_claims_user FOREIGN KEY (user_id) REFERENCES users (user_id),
    CONSTRAINT fk_claims_reviewer FOREIGN KEY (reviewed_by) REFERENCES users (user_id),
    CONSTRAINT chk_claims_reason CHECK (claim_reason IN ('LOST', 'STOLEN', 'DAMAGED')),
    CONSTRAINT chk_claims_status CHECK (claim_status IN ('PENDING', 'APPROVED', 'REJECTED'))
);

CREATE INDEX idx_claims_status ON claims (claim_status);
CREATE INDEX idx_claims_submitted_date ON claims (submitted_date);
CREATE INDEX idx_claims_protection_id ON claims (protection_id);
