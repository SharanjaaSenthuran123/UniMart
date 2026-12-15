-- Money is stored as whole cents (INTEGER) to avoid floating point rounding errors.

CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY,
  name          TEXT    NOT NULL CHECK (length(name) BETWEEN 1 AND 80),
  email         TEXT    NOT NULL UNIQUE COLLATE NOCASE CHECK (length(email) <= 254),
  password_hash TEXT    NOT NULL,
  role          TEXT    NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  created_at    TEXT    NOT NULL DEFAULT (datetime('now'))
) STRICT;

CREATE TABLE IF NOT EXISTS products (
  id          INTEGER PRIMARY KEY,
  name        TEXT    NOT NULL CHECK (length(name) BETWEEN 1 AND 100),
  description TEXT    NOT NULL DEFAULT '' CHECK (length(description) <= 500),
  price_cents INTEGER NOT NULL CHECK (price_cents > 0),
  stock       INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  -- "Deleting" a product sets this to 0, so old orders stay intact.
  is_active   INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
) STRICT;

CREATE TABLE IF NOT EXISTS orders (
  id              INTEGER PRIMARY KEY,
  order_ref       TEXT    NOT NULL UNIQUE,
  user_id         INTEGER NOT NULL REFERENCES users(id),
  idempotency_key TEXT    NOT NULL,
  total_cents     INTEGER NOT NULL CHECK (total_cents > 0),
  created_at      TEXT    NOT NULL DEFAULT (datetime('now')),
  -- The database itself refuses a second order with the same key (AC-03).
  UNIQUE (user_id, idempotency_key)
) STRICT;

CREATE TABLE IF NOT EXISTS order_items (
  id               INTEGER PRIMARY KEY,
  order_id         INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id       INTEGER NOT NULL REFERENCES products(id),
  -- Name and price are copied so later product edits do not change past orders.
  product_name     TEXT    NOT NULL,
  unit_price_cents INTEGER NOT NULL CHECK (unit_price_cents > 0),
  quantity         INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 20),
  UNIQUE (order_id, product_id)
) STRICT;

CREATE INDEX IF NOT EXISTS idx_order_items_product ON order_items(product_id);

-- Audit trail (T16). Never store passwords or session IDs here.
CREATE TABLE IF NOT EXISTS security_events (
  id         INTEGER PRIMARY KEY,
  event_type TEXT NOT NULL,
  user_id    INTEGER,
  ip         TEXT,
  detail     TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
) STRICT;
