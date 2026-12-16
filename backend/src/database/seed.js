import { randomUUID } from 'node:crypto';
import bcrypt from 'bcrypt';
import '../config/env.js';
import './migrate.js';
import { db } from './db.js';
import { IMAGE_BY_NAME } from './sampleProducts.js';

const BCRYPT_COST = 12;

function seedPassword(name) {
  const value = process.env[name] ?? '';
  const bytes = Buffer.byteLength(value);
  // bcrypt silently ignores everything after 72 bytes.
  if (value.length < 10 || bytes > 72) {
    console.error(`Set ${name} in backend/.env (10 to 72 characters).`);
    process.exit(1);
  }
  return value;
}

if (process.env.NODE_ENV === 'production') {
  console.error('Refusing to seed demo data in production.');
  process.exit(1);
}

if (db.prepare('SELECT COUNT(*) AS n FROM users').get().n > 0) {
  console.log('Database already has data. Run "npm run db:reset" to start again.');
  process.exit(0);
}

const users = [
  ['Admin', 'admin@unimart.test', 'SEED_ADMIN_PASSWORD', 'admin'],
  ['Alice Perera', 'alice@unimart.test', 'SEED_CUSTOMER1_PASSWORD', 'customer'],
  ['Bob Silva', 'bob@unimart.test', 'SEED_CUSTOMER2_PASSWORD', 'customer'],
].map(([name, email, envName, role]) => [
  name,
  email,
  bcrypt.hashSync(seedPassword(envName), BCRYPT_COST),
  role,
]);

const products = [
  ['Notebook A5', '200 ruled pages', 45000, 100],
  ['Gel Pen Set', 'Pack of 10, blue and black', 65000, 80],
  ['Scientific Calculator', 'For maths and engineering modules', 385000, 25],
  ['USB Flash Drive 64GB', 'USB 3.0', 220000, 40],
  ['Laptop Stand', 'Adjustable aluminium stand', 490000, 15],
  ['Backpack', 'Water resistant, fits a 15 inch laptop', 675000, 20],
];

// Hidden from customers. If it ever shows up in search results, the filter was bypassed.
const HIDDEN_PRODUCT = ['Hidden Test Item', 'Inactive product used in security tests', 100, 0];

const insertUser = db.prepare(
  'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
);
const insertProduct = db.prepare(
  'INSERT INTO products (name, description, price_cents, stock, image_file) VALUES (?, ?, ?, ?, ?)',
);
const insertOrder = db.prepare(
  'INSERT INTO orders (order_ref, user_id, idempotency_key, total_cents) VALUES (?, ?, ?, ?)',
);
const insertItem = db.prepare(
  `INSERT INTO order_items (order_id, product_id, product_name, unit_price_cents, quantity)
   VALUES (?, ?, ?, ?, ?)`,
);

// All or nothing: a failure part way through leaves the database empty.
db.transaction(() => {
  const userIds = users.map((u) => insertUser.run(...u).lastInsertRowid);
  const productIds = products.map((p) => insertProduct.run(...p, IMAGE_BY_NAME[p[0]] ?? null).lastInsertRowid);

  const hiddenId = insertProduct.run(...HIDDEN_PRODUCT, null).lastInsertRowid;
  db.prepare('UPDATE products SET is_active = 0 WHERE id = ?').run(hiddenId);

  // One order each for Alice and Bob, used later to test order ownership (MC-03).
  [
    [userIds[1], 0, 2],
    [userIds[2], 2, 1],
  ].forEach(([userId, productIndex, quantity]) => {
    const [name, , price] = products[productIndex];
    const ref = `UM-${randomUUID()}`;
    const orderId = insertOrder.run(ref, userId, randomUUID(), price * quantity).lastInsertRowid;
    insertItem.run(orderId, productIds[productIndex], name, price, quantity);
  });
})();

console.log('Seeded 3 users, 6 products (plus 1 hidden) and 2 orders.');

// Phase 2: more sample products with pictures (added after the originals, so earlier IDs do not change).
await import('./seedProducts.js');
