import { config } from '../config/env.js';
import { db } from '../database/db.js';
import { logSecurityEvent } from '../utils/securityLog.js';

const findUser = db.prepare('SELECT id, name, email, role FROM users WHERE id = ?');

export function requireAuth(req, res, next) {
  const { userId, createdAt } = req.session;
  const expired = createdAt && Date.now() - createdAt > config.sessionMaxMs;
  // Read the user from the database each time, so the role is never stale.
  const user = userId && !expired ? findUser.get(userId) : undefined;

  if (!user) {
    if (expired) return req.session.destroy(() => res.status(401).json({ error: 'Please log in' }));
    return res.status(401).json({ error: 'Please log in' });
  }

  req.user = user;
  next();
}

// Always use after requireAuth.
export function requireRole(role) {
  return (req, res, next) => {
    if (req.user?.role !== role) {
      logSecurityEvent(req, 'access_denied', {
        userId: req.user?.id,
        detail: `${req.method} ${req.baseUrl}${req.path}`,
      });
      return res.status(403).json({ error: 'Access denied' });
    }
    next();
  };
}
