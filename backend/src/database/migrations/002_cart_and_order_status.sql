-- Phase 3: shopping cart and order status. Only adds; existing rows are kept.
CREATE TABLE cart_items (
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id),
  quantity   INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 20),
  PRIMARY KEY (user_id, product_id)
) STRICT, WITHOUT ROWID;

ALTER TABLE orders ADD COLUMN status TEXT NOT NULL DEFAULT 'CONFIRMED'
  CHECK (status IN ('CONFIRMED', 'CANCELLED'));

CREATE INDEX idx_orders_user ON orders(user_id, id);
