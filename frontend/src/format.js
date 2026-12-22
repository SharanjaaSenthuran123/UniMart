// Prices are stored as whole cents. React escapes everything it shows, so these helpers only format.
export const formatPrice = (cents) =>
  `Rs. ${(cents / 100).toLocaleString('en-LK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export function formatDate(sqliteUtc) {
  if (!sqliteUtc) return '';
  return new Date(`${sqliteUtc.replace(' ', 'T')}Z`).toLocaleString('en-LK', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export function stockInfo(stock) {
  if (stock <= 0) return { label: 'Out of stock', level: 'out' };
  if (stock <= 5) return { label: `Only ${stock} left`, level: 'low' };
  return { label: `${stock} in stock`, level: 'ok' };
}

export const CATEGORIES = [
  { name: 'Stationery', label: 'Stationery', icon: '✏️', description: 'Notebooks, pens, pads & geometry tools' },
  { name: 'Electronics', label: 'Electronics', icon: '💻', description: 'Calculators, mice, lamps & audio gear' },
  { name: 'Accessories', label: 'Accessories', icon: '🎒', description: 'Backpacks, stands & everyday essentials' },
  { name: 'General', label: 'General', icon: '📦', description: 'Other campus supplies & items' },
];

export const CATEGORY_NAMES = CATEGORIES.map((c) => c.name);
export const MAX_SEARCH_LENGTH = 100;

// Same rules as the server (the server still checks again): plain text, at most 100 characters.
export function searchError(text) {
  if (text.length > MAX_SEARCH_LENGTH) return `Search must be at most ${MAX_SEARCH_LENGTH} characters.`;
  if (/\p{Cc}/u.test(text)) return 'Search can only contain plain text.';
  return '';
}

// Product IDs are whole numbers without a sign, the same rule the server uses.
export const isValidProductId = (value) => /^[1-9]\d{0,8}$/.test(value);

// Convert a rupee input string (e.g. "450.50") to whole cents safely, or return null.
export function rupeesToCents(value) {
  const cleaned = String(value ?? '').trim();
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  const [rupees, frac = ''] = cleaned.split('.');
  const cents = Number(rupees) * 100 + Number(frac.padEnd(2, '0'));
  return Number.isSafeInteger(cents) && cents > 0 ? cents : null;
}
