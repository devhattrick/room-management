-- ============================================================
-- Room Management System - Initial Schema
-- ============================================================

-- Rooms
CREATE TABLE rooms (
    id              BIGSERIAL PRIMARY KEY,
    room_number     VARCHAR(20)     NOT NULL UNIQUE,
    room_type       VARCHAR(20)     NOT NULL CHECK (room_type IN ('STANDARD', 'DELUXE', 'SUITE')),
    price_per_night NUMERIC(10, 2)  NOT NULL,
    weekend_price   NUMERIC(10, 2),
    status          VARCHAR(20)     NOT NULL DEFAULT 'VACANT'
                        CHECK (status IN ('VACANT', 'RESERVED', 'OCCUPIED', 'DIRTY', 'CLEAN', 'MAINTENANCE')),
    max_guests      INTEGER         NOT NULL DEFAULT 2,
    floor           INTEGER,
    description     TEXT,
    is_active       BOOLEAN         NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMP       NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP       NOT NULL DEFAULT NOW()
);

-- Bookings
CREATE TABLE bookings (
    id              BIGSERIAL PRIMARY KEY,
    booking_code    VARCHAR(20)     NOT NULL UNIQUE,
    customer_name   VARCHAR(150)    NOT NULL,
    customer_phone  VARCHAR(20)     NOT NULL,
    customer_email  VARCHAR(100),
    id_card_number  VARCHAR(20),
    guest_count     INTEGER         NOT NULL DEFAULT 1,
    check_in_date   DATE            NOT NULL,
    check_out_date  DATE            NOT NULL,
    room_id         BIGINT REFERENCES rooms(id),
    status          VARCHAR(20)     NOT NULL DEFAULT 'PENDING'
                        CHECK (status IN ('PENDING', 'CONFIRMED', 'CANCELLED', 'NO_SHOW', 'CHECKED_IN', 'CHECKED_OUT')),
    total_amount    NUMERIC(12, 2),
    notes           TEXT,
    created_at      TIMESTAMP       NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP       NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_dates CHECK (check_out_date > check_in_date)
);

-- Folios
CREATE TABLE folios (
    id              BIGSERIAL PRIMARY KEY,
    booking_id      BIGINT          NOT NULL UNIQUE REFERENCES bookings(id),
    status          VARCHAR(10)     NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'CLOSED')),
    total_amount    NUMERIC(12, 2)  NOT NULL DEFAULT 0,
    created_at      TIMESTAMP       NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP       NOT NULL DEFAULT NOW()
);

-- Folio Items
CREATE TABLE folio_items (
    id              BIGSERIAL PRIMARY KEY,
    folio_id        BIGINT          NOT NULL REFERENCES folios(id) ON DELETE CASCADE,
    type            VARCHAR(20)     NOT NULL CHECK (type IN ('ROOM', 'FOOD', 'MINIBAR', 'LAUNDRY', 'SERVICE', 'OTHER')),
    description     VARCHAR(255)    NOT NULL,
    quantity        INTEGER         NOT NULL DEFAULT 1,
    unit_price      NUMERIC(10, 2)  NOT NULL,
    amount          NUMERIC(10, 2)  NOT NULL,
    created_at      TIMESTAMP       NOT NULL DEFAULT NOW()
);

-- Payments
CREATE TABLE payments (
    id               BIGSERIAL PRIMARY KEY,
    folio_id         BIGINT          NOT NULL REFERENCES folios(id),
    amount           NUMERIC(12, 2)  NOT NULL,
    payment_method   VARCHAR(20)     NOT NULL
                         CHECK (payment_method IN ('CASH', 'BANK_TRANSFER', 'CREDIT_CARD', 'PROMPTPAY')),
    reference_number VARCHAR(100),
    notes            TEXT,
    paid_at          TIMESTAMP       NOT NULL DEFAULT NOW(),
    created_at       TIMESTAMP       NOT NULL DEFAULT NOW()
);

-- Users
CREATE TABLE users (
    id          BIGSERIAL PRIMARY KEY,
    name        VARCHAR(100)    NOT NULL,
    username    VARCHAR(50)     NOT NULL UNIQUE,
    password    VARCHAR(255)    NOT NULL,
    email       VARCHAR(100),
    role        VARCHAR(20)     NOT NULL CHECK (role IN ('ADMIN', 'MANAGER', 'FRONT_DESK', 'HOUSEKEEPING')),
    is_active   BOOLEAN         NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMP       NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMP       NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_rooms_status ON rooms(status);
CREATE INDEX idx_rooms_type ON rooms(room_type);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_check_in ON bookings(check_in_date);
CREATE INDEX idx_bookings_check_out ON bookings(check_out_date);
CREATE INDEX idx_bookings_room ON bookings(room_id);
CREATE INDEX idx_folio_items_folio ON folio_items(folio_id);
CREATE INDEX idx_payments_folio ON payments(folio_id);
CREATE INDEX idx_payments_paid_at ON payments(paid_at);
