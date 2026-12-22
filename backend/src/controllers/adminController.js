import fs from 'node:fs';
import { config } from '../config/env.js';
import { db } from '../database/db.js';
import { logSecurityEvent } from '../utils/securityLog.js';
import {
  ALLOWED_CATEGORIES,
  cleanOrderStatus,
  cleanProductId,
  cleanProductInput,
} from '../utils/validate.js';

const IMAGE_FILE_LIST_PATTERN = /^[a-z0-9][a-z0-9.-]*\.svg$/;

const listAllProductsStmt = db.prepare(`
  SELECT id, name, description, category, price_cents, stock, image_file, is_active, created_at
  FROM products
  ORDER BY is_active DESC, id DESC
`);

const findProductStmt = db.prepare(`
  SELECT id, name, description, category, price_cents, stock, image_file, is_active, created_at
  FROM products
  WHERE id = ?
`);

const insertProductStmt = db.prepare(`
  INSERT INTO products (name, description, category, price_cents, stock, image_file, is_active)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);

const updateProductStmt = db.prepare(`
  UPDATE products
  SET name = ?, description = ?, category = ?, price_cents = ?, stock = ?, image_file = ?, is_active = ?
  WHERE id = ?
`);

const softDeleteProductStmt = db.prepare('UPDATE products SET is_active = 0 WHERE id = ?');

const statsProductsStmt = db.prepare(`
  SELECT
    SUM(CASE WHEN is_active = 1 THEN 1 ELSE 0 END) AS active_products,
    SUM(CASE WHEN is_active = 0 THEN 1 ELSE 0 END) AS inactive_products,
    SUM(CASE WHEN is_active = 1 AND stock <= 5 THEN 1 ELSE 0 END) AS low_stock_products
  FROM products
`);

const statsOrdersStmt = db.prepare(`
  SELECT
    COUNT(*) AS total_orders,
    SUM(CASE WHEN status = 'CONFIRMED' THEN 1 ELSE 0 END) AS confirmed_orders,
    SUM(CASE WHEN status = 'CANCELLED' THEN 1 ELSE 0 END) AS cancelled_orders,
    COALESCE(SUM(CASE WHEN status = 'CONFIRMED' THEN total_cents ELSE 0 END), 0) AS revenue_cents
  FROM orders
`);

const statsCustomersStmt = db.prepare(
  "SELECT COUNT(*) AS total_customers FROM users WHERE role = 'customer'",
);

const listAllOrdersStmt = db.prepare(`
  SELECT o.id, o.order_ref, o.user_id, u.name AS customer_name, u.email AS customer_email,
         o.total_cents, o.status, o.created_at
  FROM orders o
  JOIN users u ON u.id = o.user_id
  ORDER BY o.id DESC
`);

const findOrderStmt = db.prepare(`
  SELECT o.id, o.order_ref, o.user_id, u.name AS customer_name, u.email AS customer_email,
         o.total_cents, o.status, o.created_at
  FROM orders o
  JOIN users u ON u.id = o.user_id
  WHERE o.id = ?
`);

const orderItemsStmt = db.prepare(`
  SELECT product_id, product_name, unit_price_cents, quantity,
         unit_price_cents * quantity AS subtotal_cents
  FROM order_items
  WHERE order_id = ?
  ORDER BY id
`);

const updateOrderStatusStmt = db.prepare('UPDATE orders SET status = ? WHERE id = ?');
const restoreStockStmt = db.prepare('UPDATE products SET stock = stock + ? WHERE id = ?');

const listCustomersStmt = db.prepare(`
  SELECT
    u.id,
    u.name,
    u.email,
    u.created_at,
    COUNT(o.id) AS order_count,
    COALESCE(SUM(CASE WHEN o.status = 'CONFIRMED' THEN o.total_cents ELSE 0 END), 0) AS total_spent_cents
  FROM users u
  LEFT JOIN orders o ON o.user_id = u.id
  WHERE u.role = 'customer'
  GROUP BY u.id
  ORDER BY u.id DESC
`);

function toAdminProduct(row) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    category: row.category,
    price_cents: row.price_cents,
    stock: row.stock,
    image_file: row.image_file,
    image_url: row.image_file ? `/api/product-images/${row.image_file}` : null,
    is_active: row.is_active === 1,
    created_at: row.created_at,
  };
}

function getAvailableImages() {
  try {
    return fs
      .readdirSync(config.productImagesDir)
      .filter((file) => IMAGE_FILE_LIST_PATTERN.test(file))
      .sort();
  } catch {
    return [];
  }
}

export function getStats(req, res) {
  const products = statsProductsStmt.get();
  const orders = statsOrdersStmt.get();
  const customers = statsCustomersStmt.get();
  res.json({
    stats: {
      total_products: products.active_products ?? 0,
      inactive_products: products.inactive_products ?? 0,
      low_stock_products: products.low_stock_products ?? 0,
      total_orders: orders.total_orders ?? 0,
      confirmed_orders: orders.confirmed_orders ?? 0,
      cancelled_orders: orders.cancelled_orders ?? 0,
      total_customers: customers.total_customers ?? 0,
      revenue_cents: orders.revenue_cents ?? 0,
    },
  });
}

export function listImages(req, res) {
  res.json({ images: getAvailableImages(), categories: ALLOWED_CATEGORIES });
}

export function listAdminProducts(req, res) {
  const products = listAllProductsStmt.all().map(toAdminProduct);
  res.json({ count: products.length, products });
}

export function createProduct(req, res) {
  const parsed = cleanProductInput(req.body);
  if (parsed.error) return res.status(400).json({ error: parsed.error });
  const data = parsed.value;

  if (data.image_file && !getAvailableImages().includes(data.image_file)) {
    return res.status(400).json({ error: 'Selected image file does not exist' });
  }

  const id = Number(
    insertProductStmt.run(
      data.name,
      data.description,
      data.category,
      data.price_cents,
      data.stock,
      data.image_file,
      data.is_active,
    ).lastInsertRowid,
  );
  logSecurityEvent(req, 'admin_product_created', { userId: req.user.id, detail: `product=${id}` });
  res.status(201).json({ product: toAdminProduct(findProductStmt.get(id)) });
}

export function updateProduct(req, res) {
  const id = cleanProductId(req.params.id);
  if (id === null) return res.status(400).json({ error: 'Invalid product id' });
  const existing = findProductStmt.get(id);
  if (!existing) return res.status(404).json({ error: 'Product not found' });

  const parsed = cleanProductInput({
    name: req.body?.name ?? existing.name,
    description: req.body?.description ?? existing.description,
    category: req.body?.category ?? existing.category,
    price_cents: req.body?.price_cents ?? existing.price_cents,
    stock: req.body?.stock ?? existing.stock,
    image_file: req.body?.image_file !== undefined ? req.body.image_file : existing.image_file,
    is_active: req.body?.is_active !== undefined ? req.body.is_active : existing.is_active,
  });
  if (parsed.error) return res.status(400).json({ error: parsed.error });
  const data = parsed.value;

  if (data.image_file && !getAvailableImages().includes(data.image_file)) {
    return res.status(400).json({ error: 'Selected image file does not exist' });
  }

  updateProductStmt.run(
    data.name,
    data.description,
    data.category,
    data.price_cents,
    data.stock,
    data.image_file,
    data.is_active,
    id,
  );
  logSecurityEvent(req, 'admin_product_updated', { userId: req.user.id, detail: `product=${id}` });
  res.json({ product: toAdminProduct(findProductStmt.get(id)) });
}

export function deleteProduct(req, res) {
  const id = cleanProductId(req.params.id);
  if (id === null) return res.status(400).json({ error: 'Invalid product id' });
  const existing = findProductStmt.get(id);
  if (!existing) return res.status(404).json({ error: 'Product not found' });

  softDeleteProductStmt.run(id);
  logSecurityEvent(req, 'admin_product_deleted', { userId: req.user.id, detail: `product=${id}` });
  res.json({ message: 'Product deactivated', product: toAdminProduct(findProductStmt.get(id)) });
}

export function listAdminOrders(req, res) {
  const orders = listAllOrdersStmt.all().map((order) => ({
    ...order,
    items: orderItemsStmt.all(order.id),
  }));
  res.json({ count: orders.length, orders });
}

const changeOrderStatusTx = db.transaction((orderId, nextStatus) => {
  const order = findOrderStmt.get(orderId);
  if (!order) return { errorStatus: 404, error: 'Order not found' };
  if (order.status === nextStatus) return { order };
  if (order.status === 'CANCELLED' && nextStatus === 'CONFIRMED') {
    return { errorStatus: 409, error: 'Cancelled orders cannot be re-opened' };
  }

  updateOrderStatusStmt.run(nextStatus, orderId);
  if (order.status === 'CONFIRMED' && nextStatus === 'CANCELLED') {
    const items = orderItemsStmt.all(orderId);
    for (const item of items) {
      restoreStockStmt.run(item.quantity, item.product_id);
    }
  }
  return { order: findOrderStmt.get(orderId) };
});

export function updateOrderStatus(req, res) {
  const id = cleanProductId(req.params.id);
  if (id === null) return res.status(400).json({ error: 'Invalid order id' });
  const status = cleanOrderStatus(req.body?.status);
  if (!status) return res.status(400).json({ error: 'Status must be CONFIRMED or CANCELLED' });

  const result = changeOrderStatusTx.immediate(id, status);
  if (result.error) return res.status(result.errorStatus).json({ error: result.error });

  logSecurityEvent(req, 'admin_order_status_updated', {
    userId: req.user.id,
    detail: `order=${id} status=${status}`,
  });
  res.json({
    order: { ...result.order, items: orderItemsStmt.all(result.order.id) },
  });
}

export function listCustomers(req, res) {
  const customers = listCustomersStmt.all();
  res.json({ count: customers.length, customers });
}
