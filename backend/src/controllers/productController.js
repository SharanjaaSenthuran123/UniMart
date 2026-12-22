import { db } from '../database/db.js';
import { logSecurityEvent } from '../utils/securityLog.js';
import {
  ALLOWED_CATEGORIES,
  cleanCategory,
  cleanProductId,
  cleanSearch,
  MAX_SEARCH_LENGTH,
  searchProblem,
  suspiciousKind,
} from '../utils/validate.js';

// The SQL text is fixed. User input is only ever bound to the ? placeholders,
// so SQLite treats it as data and never as part of the command (MC-01).
const searchProducts = db.prepare(`
  SELECT id, name, description, category, price_cents, stock, image_file
  FROM products
  WHERE is_active = 1
    AND (name LIKE ? ESCAPE '\\' OR description LIKE ? ESCAPE '\\')
  ORDER BY name
  LIMIT 50
`);

const searchProductsByCategory = db.prepare(`
  SELECT id, name, description, category, price_cents, stock, image_file
  FROM products
  WHERE is_active = 1
    AND category = ?
    AND (name LIKE ? ESCAPE '\\' OR description LIKE ? ESCAPE '\\')
  ORDER BY name
  LIMIT 50
`);

const findProduct = db.prepare(`
  SELECT id, name, description, category, price_cents, stock, image_file
  FROM products
  WHERE id = ? AND is_active = 1
`);

// Only these fields leave the server. The picture address is built here from a file name
// that the database restricts to letters, digits, "." and "-" (see migration 001).
function toPublic(row) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    category: row.category,
    price_cents: row.price_cents,
    stock: row.stock,
    image_url: row.image_file ? `/api/product-images/${row.image_file}` : null,
  };
}

export function listProducts(req, res) {
  const search = cleanSearch(req.query.q);
  if (search === null) {
    // Log why, never the text itself: it could be huge, or contain anything.
    const raw = req.query.q;
    const length = typeof raw === 'string' ? raw.length : 'n/a';
    logSecurityEvent(req, 'search_rejected', { detail: `reason=${searchProblem(raw)} length=${length}` });
    return res.status(400).json({
      error: `Search must be plain text of at most ${MAX_SEARCH_LENGTH} characters`,
    });
  }

  let category = null;
  if (req.query.category !== undefined && req.query.category !== '') {
    category = cleanCategory(req.query.category);
    if (!category) {
      return res.status(400).json({
        error: `Category must be one of: ${ALLOWED_CATEGORIES.join(', ')}`,
      });
    }
  }

  const kind = suspiciousKind(search);
  if (kind) logSecurityEvent(req, 'suspicious_input', { detail: `search ${kind}` });

  // % and _ are wildcards in LIKE. Escape them so they are matched literally.
  const pattern = `%${search.replace(/[\\%_]/g, '\\$&')}%`;
  const rows = category
    ? searchProductsByCategory.all(category, pattern, pattern)
    : searchProducts.all(pattern, pattern);
  const products = rows.map(toPublic);
  res.json({ count: products.length, products });
}

export function getProduct(req, res) {
  const id = cleanProductId(req.params.id);
  if (id === null) {
    logSecurityEvent(req, 'product_invalid_id', { detail: `length=${req.params.id.length}` });
    return res.status(400).json({ error: 'Invalid product id' });
  }

  const row = findProduct.get(id);
  if (!row) {
    // Inactive products get the same answer as missing ones, so they cannot be discovered.
    logSecurityEvent(req, 'product_not_found', { detail: `id=${id}` });
    return res.status(404).json({ error: 'Product not found' });
  }
  res.json({ product: toPublic(row) });
}
