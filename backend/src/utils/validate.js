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
