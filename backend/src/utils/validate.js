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
