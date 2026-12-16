import { rateLimit } from 'express-rate-limit';
import { logSecurityEvent } from '../utils/securityLog.js';

function limiter({ limit, windowMs = 15 * 60 * 1000, ...options }) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (req, res) => {
      // Log only the first blocked request, so a flood cannot fill the database.
      if (req.rateLimit.used === req.rateLimit.limit + 1) {
        logSecurityEvent(req, 'rate_limited', { detail: `${req.method} ${req.baseUrl}${req.path}` });
      }
      res.status(429).json({ error: 'Too many requests. Try again later.' });
    },
    ...options,
  });
}

// Stops one address trying a few passwords on many accounts.
export const loginLimiter = limiter({ limit: 20, skipSuccessfulRequests: true });
export const registerLimiter = limiter({ limit: 10 });
// 30 product searches per minute per address (AC-01).
export const searchLimiter = limiter({ limit: 30, windowMs: 60 * 1000 });
// Product detail pages: more generous than search, but still limited (120 per minute per address).
export const productLimiter = limiter({ limit: 120, windowMs: 60 * 1000 });
