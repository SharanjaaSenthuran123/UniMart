// Locks one email + IP pair after too many failures (AC-02). Kept in memory.
const MAX_ATTEMPTS = 5;
const LOCK_MS = 15 * 60 * 1000;

const attempts = new Map();

/**
 * Counts an attempt BEFORE the password is checked, so that many parallel
 * requests cannot all slip through. Returns the seconds left if locked, else 0.
 */
export function registerAttempt(key) {
  const now = Date.now();
  for (const [k, v] of attempts) if (v.expiresAt <= now) attempts.delete(k);

  const entry = attempts.get(key) ?? { count: 0, expiresAt: now + LOCK_MS };
  if (entry.count >= MAX_ATTEMPTS) return Math.ceil((entry.expiresAt - now) / 1000);

  entry.count += 1;
  entry.expiresAt = now + LOCK_MS;
  attempts.set(key, entry);
  return 0;
}

export function clearAttempts(key) {
  attempts.delete(key);
}
