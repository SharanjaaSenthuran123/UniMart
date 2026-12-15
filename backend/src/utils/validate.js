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
