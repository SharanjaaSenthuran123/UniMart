-- Phase 2: product images.
-- Stores only a plain file name (for example "notebook-a5.svg"), never a URL or a path.
-- The API builds the public address itself, so a bad value cannot point at another site
-- or a "javascript:" link. The CHECK below allows only a-z, 0-9, "." and "-".
ALTER TABLE products ADD COLUMN image_file TEXT
  CHECK (
    image_file IS NULL OR (
      length(image_file) BETWEEN 1 AND 100
      AND image_file GLOB '[a-z0-9]*'
      AND image_file NOT GLOB '*[^a-z0-9.-]*'
    )
  );

-- Give the six original demo products their pictures (existing rows are only updated, never removed).
UPDATE products SET image_file = 'notebook-a5.svg'           WHERE name = 'Notebook A5'            AND image_file IS NULL;
UPDATE products SET image_file = 'gel-pen-set.svg'           WHERE name = 'Gel Pen Set'            AND image_file IS NULL;
UPDATE products SET image_file = 'scientific-calculator.svg' WHERE name = 'Scientific Calculator'  AND image_file IS NULL;
UPDATE products SET image_file = 'usb-flash-drive.svg'       WHERE name = 'USB Flash Drive 64GB'   AND image_file IS NULL;
UPDATE products SET image_file = 'laptop-stand.svg'          WHERE name = 'Laptop Stand'           AND image_file IS NULL;
UPDATE products SET image_file = 'backpack.svg'              WHERE name = 'Backpack'               AND image_file IS NULL;
