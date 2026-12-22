import { db } from '../database/db.js';
import { cleanProductId, cleanQuantity, MAX_QUANTITY } from '../utils/validate.js';

// Every query is filtered by req.user.id, which comes from the session only.
const listItems = db.prepare(`
  SELECT c.product_id, p.name, c.quantity, p.price_cents AS unit_price_cents, p.stock, p.is_active, p.image_file
  FROM cart_items c JOIN products p ON p.id = c.product_id
  WHERE c.user_id = ? ORDER BY p.name`);
const findProduct = db.prepare('SELECT stock FROM products WHERE id = ? AND is_active = 1');
const findItem = db.prepare('SELECT quantity FROM cart_items WHERE user_id = ? AND product_id = ?');
const saveItem = db.prepare(`
  INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)
  ON CONFLICT (user_id, product_id) DO UPDATE SET quantity = excluded.quantity`);
const deleteItem = db.prepare('DELETE FROM cart_items WHERE user_id = ? AND product_id = ?');

export function readCart(userId) {
  const items = listItems.all(userId).map(({ is_active, image_file, ...item }) => ({
    ...item,
    image_url: image_file ? `/api/product-images/${image_file}` : null,
    subtotal_cents: item.unit_price_cents * item.quantity,
    available: is_active === 1 && item.stock >= item.quantity,
  }));
  return { items, total_cents: items.reduce((sum, i) => sum + i.subtotal_cents, 0) };
}

const badQuantity = { error: `Quantity must be a whole number from 1 to ${MAX_QUANTITY}` };

function store(req, res, productId, quantity, status) {
  const product = findProduct.get(productId);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  if (quantity > MAX_QUANTITY) return res.status(400).json(badQuantity);
  if (quantity > product.stock) return res.status(409).json({ error: 'Not enough stock' });
  saveItem.run(req.user.id, productId, quantity);
  res.status(status).json(readCart(req.user.id));
}

export const getCart = (req, res) => res.json(readCart(req.user.id));

// Adds to whatever is already in the cart. Any price in the body is never read.
export function addItem(req, res) {
  const id = req.body?.productId;
  const productId = Number.isInteger(id) ? cleanProductId(String(id)) : null;
  const quantity = cleanQuantity(req.body?.quantity);
  if (productId === null) return res.status(400).json({ error: 'Invalid product id' });
  if (quantity === null) return res.status(400).json(badQuantity);
  const existing = findItem.get(req.user.id, productId)?.quantity ?? 0;
  store(req, res, productId, existing + quantity, 201);
}

export function updateItem(req, res) {
  const productId = cleanProductId(req.params.productId);
  const quantity = cleanQuantity(req.body?.quantity);
  if (productId === null) return res.status(400).json({ error: 'Invalid product id' });
  if (quantity === null) return res.status(400).json(badQuantity);
  if (!findItem.get(req.user.id, productId)) return res.status(404).json({ error: 'Item not in cart' });
  store(req, res, productId, quantity, 200);
}

export function removeItem(req, res) {
  const productId = cleanProductId(req.params.productId);
  if (productId === null) return res.status(400).json({ error: 'Invalid product id' });
  if (!deleteItem.run(req.user.id, productId).changes) return res.status(404).json({ error: 'Item not in cart' });
  res.json(readCart(req.user.id));
}
