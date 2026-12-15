import rateLimit from 'express-rate-limit';
import { logSecurityEvent } from '../utils/securityLog.js';

function limiter({ limit, ...options }) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (req, res) => {
      logSecurityEvent(req, 'rate_limited', { detail: `${req.method} ${req.baseUrl}${req.path}` });
      res.status(429).json({ error: 'Too many requests. Try again later.' });
    },
    ...options,
  });
}

// Stops one address trying a few passwords on many accounts.
export const loginLimiter = limiter({ limit: 20, skipSuccessfulRequests: true });
export const registerLimiter = limiter({ limit: 10 });
