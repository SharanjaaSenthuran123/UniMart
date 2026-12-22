const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function cleanEmail(value) {
  if (typeof value !== 'string') return null;
  const email = value.trim().toLowerCase();
  return email.length <= 254 && EMAIL_PATTERN.test(email) ? email : null;
}

export function cleanName(value) {
  if (typeof value !== 'string') return null;
  const name = value.trim();
  return name.length >= 1 && name.length <= 80 ? name : null;
}

// bcrypt ignores everything after 72 bytes, so longer passwords are rejected.
export function isAcceptablePassword(value) {
  return typeof value === 'string' && value.length >= 10 && Buffer.byteLength(value) <= 72;
}

export const MAX_SEARCH_LENGTH = 100;

// Returns the trimmed search text ('' means "show everything"), or null if invalid.
export function cleanSearch(value) {
  if (value === undefined) return '';
  // ?q=a&q=b arrives as an array, so the type is checked first.
  if (typeof value !== 'string' || value.length > MAX_SEARCH_LENGTH) return null;
  if (/\p{Cc}/u.test(value)) return null; // control characters, such as a null byte
  return value.trim();
}

// Why a search was refused ('not_text', 'too_long', 'control_chars'), or null if it is fine.
// Used for the security log, which records the reason but never the text itself.
export function searchProblem(value) {
  if (value === undefined) return null;
  if (typeof value !== 'string') return 'not_text';
  if (value.length > MAX_SEARCH_LENGTH) return 'too_long';
  if (/\p{Cc}/u.test(value)) return 'control_chars';
  return null;
}

// Spots text that looks like an attack so it can be logged. Only the kind is returned,
// never the text. The search is safe either way, because input is bound as data.
export function suspiciousKind(text) {
  if (/<\s*\/?\s*(script|img|iframe|svg|object)|javascript:|\bon\w+\s*=/i.test(text)) return 'script_pattern';
  if (/['"]\s*(or|and)\s|\bunion\b.*\bselect\b|;\s*(drop|delete|insert|update)\b|--|\/\*/i.test(text)) {
    return 'sql_pattern';
  }
  return null;
}

// Product IDs are whole numbers from 1 to 999999999 with no sign, spaces or decimals.
// Returns the number, or null if the text is not a valid ID.
export function cleanProductId(value) {
  return typeof value === 'string' && /^[1-9]\d{0,8}$/.test(value) ? Number(value) : null;
}

// Matches the CHECK on cart_items and order_items.
export const MAX_QUANTITY = 20;
// A real JSON whole number only: "2", 1.5, 0 and -1 are all refused.
export const cleanQuantity = (value) =>
  Number.isInteger(value) && value >= 1 && value <= MAX_QUANTITY ? value : null;

export const ALLOWED_CATEGORIES = ['Stationery', 'Electronics', 'Accessories', 'General'];
export const ALLOWED_ORDER_STATUSES = ['CONFIRMED', 'CANCELLED'];
const IMAGE_FILE_PATTERN = /^[a-z0-9][a-z0-9.-]{0,99}$/;

export function cleanCategory(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return ALLOWED_CATEGORIES.includes(trimmed) ? trimmed : null;
}

export function cleanImageFile(value) {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return IMAGE_FILE_PATTERN.test(trimmed) && !trimmed.includes('..') ? trimmed : undefined;
}

export function cleanOrderStatus(value) {
  if (typeof value !== 'string') return null;
  const status = value.trim().toUpperCase();
  return ALLOWED_ORDER_STATUSES.includes(status) ? status : null;
}

export function cleanProductInput(body) {
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const description = typeof body?.description === 'string' ? body.description.trim() : '';
  const category = cleanCategory(body?.category ?? 'General');
  const priceCents = body?.price_cents;
  const stock = body?.stock;
  const imageFile = cleanImageFile(body?.image_file);
  const isActiveRaw = body?.is_active;

  if (name.length < 1 || name.length > 100) {
    return { error: 'Product name must be 1 to 100 characters' };
  }
  if (description.length > 500) {
    return { error: 'Description must be at most 500 characters' };
  }
  if (!category) {
    return { error: `Category must be one of: ${ALLOWED_CATEGORIES.join(', ')}` };
  }
  if (!Number.isInteger(priceCents) || priceCents <= 0 || priceCents > 100_000_000) {
    return { error: 'Price must be a positive whole number of cents' };
  }
  if (!Number.isInteger(stock) || stock < 0 || stock > 100_000) {
    return { error: 'Stock must be a whole number from 0 to 100000' };
  }
  if (imageFile === undefined) {
    return { error: 'Invalid image file name' };
  }
  const isActive = isActiveRaw === undefined ? 1 : isActiveRaw === true || isActiveRaw === 1 ? 1 : isActiveRaw === false || isActiveRaw === 0 ? 0 : null;
  if (isActive === null) {
    return { error: 'Active flag must be true/false or 1/0' };
  }

  return {
    value: {
      name,
      description,
      category,
      price_cents: priceCents,
      stock,
      image_file: imageFile,
      is_active: isActive,
    },
  };
}
