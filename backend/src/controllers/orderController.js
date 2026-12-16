import { randomUUID } from 'node:crypto';
import { db } from '../database/db.js';
import { logSecurityEvent } from '../utils/securityLog.js';
import { cleanProductId } from '../utils/validate.js';
import { readCart } from './cartController.js';

const KEY_PATTERN = /^[A-Za-z0-9-]{16,64}$/;
const FIELDS = 'id, order_ref, total_cents, status, created_at';
const byKey = db.prepare('SELECT id FROM orders WHERE user_id = ? AND idempotency_key = ?');
// Ownership is part of the query itself (MC-03).
const byId = db.prepare(`SELECT ${FIELDS} FROM orders WHERE id = ? AND user_id = ?`);
const byUser = db.prepare(`SELECT ${FIELDS} FROM orders WHERE user_id = ? ORDER BY id DESC`);
const itemsOf = db.prepare(`
  SELECT product_id, product_name, unit_price_cents, quantity,
         unit_price_cents * quantity AS subtotal_cents
  FROM order_items WHERE order_id = ? ORDER BY id`);
const takeStock = db.prepare(
  'UPDATE products SET stock = stock - ? WHERE id = ? AND is_active = 1 AND stock >= ?');
const insertOrder = db.prepare(
  'INSERT INTO orders (order_ref, user_id, idempotency_key, total_cents) VALUES (?, ?, ?, ?)');
const insertItem = db.prepare(`
  INSERT INTO order_items (order_id, product_id, product_name, unit_price_cents, quantity)
  VALUES (?, ?, ?, ?, ?)`);
const clearCart = db.prepare('DELETE FROM cart_items WHERE user_id = ?');

const withItems = (order) => ({ ...order, items: itemsOf.all(order.id) });

function refuse(status, message) {
  throw Object.assign(new Error(message), { refusal: status });
}

// One transaction: any throw undoes the stock changes, the order and the cart clearing.
const placeOrder = db.transaction((userId, key) => {
  const previous = byKey.get(userId, key);
  if (previous) return { id: previous.id, replayed: true };

  const cart = readCart(userId); // prices come from the database, here and now
  if (!cart.items.length) refuse(400, 'Your cart is empty');
  for (const item of cart.items) {
    if (!takeStock.run(item.quantity, item.product_id, item.quantity).changes) {
      refuse(409, `Not enough stock for ${item.name}`);
    }
  }
  const id = insertOrder.run(`UM-${randomUUID()}`, userId, key, cart.total_cents).lastInsertRowid;
  for (const i of cart.items) insertItem.run(id, i.product_id, i.name, i.unit_price_cents, i.quantity);
  clearCart.run(userId);
  return { id: Number(id), replayed: false };
});

// Simulated payment: confirming the order is the payment. The request body is never read.
export function checkout(req, res) {
  const key = req.get('Idempotency-Key');
  if (!key || !KEY_PATTERN.test(key)) {
    return res.status(400).json({ error: 'A valid Idempotency-Key header is required' });
  }
  let result;
  try {
    result = placeOrder.immediate(req.user.id, key); // takes the write lock first
  } catch (error) {
    if (!error.refusal) throw error;
    return res.status(error.refusal).json({ error: error.message });
  }
  logSecurityEvent(req, result.replayed ? 'order_replayed' : 'order_created', {
    userId: req.user.id, detail: `order=${result.id}`,
  });
  res.status(result.replayed ? 200 : 201).json({
    replayed: result.replayed, order: withItems(byId.get(result.id, req.user.id)),
  });
}

export const listOrders = (req, res) => res.json({ orders: byUser.all(req.user.id).map(withItems) });

export function getOrder(req, res) {
  const id = cleanProductId(req.params.id); // same whole-number rule
  if (id === null) return res.status(400).json({ error: 'Invalid order id' });
  const order = byId.get(id, req.user.id);
  if (!order) {
    logSecurityEvent(req, 'order_not_found', { userId: req.user.id, detail: `order=${id}` });
    return res.status(404).json({ error: 'Order not found' });
  }
  res.json({ order: withItems(order) });
}
