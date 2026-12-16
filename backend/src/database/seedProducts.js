// Adds the Phase 2 sample products and pictures to an EXISTING database.
//   npm run db:seed:products
// Nothing is deleted or overwritten: a product is added only if no product with the same
// name exists, and a picture is set only where the product has none. Safe to run many times.
import './migrate.js';
import { db } from './db.js';
import { EXTRA_PRODUCTS, IMAGE_BY_NAME } from './sampleProducts.js';

if (process.env.NODE_ENV === 'production') {
  console.error('Refusing to add demo products in production.');
  process.exit(1);
}

const addProduct = db.prepare(
  `INSERT INTO products (name, description, price_cents, stock, image_file)
   SELECT ?, ?, ?, ?, ?
   WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = ? COLLATE NOCASE)`,
);
const setImage = db.prepare('UPDATE products SET image_file = ? WHERE name = ? AND image_file IS NULL');

let added = 0;
let pictured = 0;
db.transaction(() => {
  for (const [name, description, price, stock] of EXTRA_PRODUCTS) {
    added += addProduct.run(name, description, price, stock, IMAGE_BY_NAME[name], name).changes;
  }
  for (const [name, file] of Object.entries(IMAGE_BY_NAME)) {
    pictured += setImage.run(file, name).changes;
  }
})();

console.log(`Sample products: ${added} added, ${pictured} pictures set. Existing data was left unchanged.`);
