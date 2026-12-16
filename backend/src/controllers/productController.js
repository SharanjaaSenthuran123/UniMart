import { db } from '../database/db.js';
import { cleanSearch, MAX_SEARCH_LENGTH } from '../utils/validate.js';

// The SQL text is fixed. User input is only ever bound to the ? placeholders,
// so SQLite treats it as data and never as part of the command (MC-01).
const searchProducts = db.prepare(`
  SELECT id, name, description, price_cents, stock
  FROM products
  WHERE is_active = 1
    AND (name LIKE ? ESCAPE '\\' OR description LIKE ? ESCAPE '\\')
  ORDER BY name
  LIMIT 50
`);

export function listProducts(req, res) {
  const search = cleanSearch(req.query.q);
  if (search === null) {
    return res.status(400).json({
      error: `Search must be plain text of at most ${MAX_SEARCH_LENGTH} characters`,
    });
  }

  // % and _ are wildcards in LIKE. Escape them so they are matched literally.
  const pattern = `%${search.replace(/[\\%_]/g, '\\$&')}%`;
  res.json({ products: searchProducts.all(pattern, pattern) });
}
