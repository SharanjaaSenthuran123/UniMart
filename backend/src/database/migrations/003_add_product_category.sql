-- Additive migration: add category column to products. Existing rows are kept and tagged.
ALTER TABLE products ADD COLUMN category TEXT NOT NULL DEFAULT 'Stationery'
  CHECK (category IN ('Stationery', 'Electronics', 'Accessories', 'General'));

UPDATE products SET category = 'Electronics'
WHERE name IN ('Scientific Calculator', 'USB Flash Drive 64GB', 'LED Desk Lamp', 'Wireless Mouse', 'Over-ear Headphones');

UPDATE products SET category = 'Accessories'
WHERE name IN ('Laptop Stand', 'Backpack', 'Steel Water Bottle 750ml');

UPDATE products SET category = 'General'
WHERE name = 'Hidden Test Item';
