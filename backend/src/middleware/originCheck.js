import { config } from '../config/env.js';
import { logSecurityEvent } from '../utils/securityLog.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

// Browsers always send Origin on cross-site POST/PUT/DELETE, so a foreign one is refused.
export function originCheck(req, res, next) {
  const origin = req.get('origin');
  if (!SAFE_METHODS.has(req.method) && origin && !config.allowedOrigins.includes(origin)) {
    logSecurityEvent(req, 'csrf_blocked', { detail: `${req.method} ${req.path}` });
    return res.status(403).json({ error: 'Request not allowed' });
  }
  next();
}
