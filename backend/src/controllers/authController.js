import bcrypt from 'bcrypt';
import { db } from '../database/db.js';
import { cookieOptions, SESSION_COOKIE } from '../middleware/session.js';
import { clearAttempts, registerAttempt } from '../services/loginThrottle.js';
import { logSecurityEvent } from '../utils/securityLog.js';
import { cleanEmail, cleanName, isAcceptablePassword } from '../utils/validate.js';

const BCRYPT_COST = 12;
// Compared against when the email is unknown, so both cases take about as long.
const DUMMY_HASH = bcrypt.hashSync('no-such-user-password', BCRYPT_COST);
const LOGIN_FAILED = { error: 'Invalid email or password' };

const findByEmail = db.prepare(
  'SELECT id, name, email, role, password_hash FROM users WHERE email = ?',
);
// The role is fixed in the SQL itself. Nothing from the request can change it (T23).
const insertCustomer = db.prepare(
  "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'customer')",
);

export async function register(req, res) {
  // Only these three fields are read; anything else (such as role) is ignored.
  const name = cleanName(req.body?.name);
  const email = cleanEmail(req.body?.email);
  const password = req.body?.password;

  if (!name || !email || !isAcceptablePassword(password)) {
    return res.status(400).json({
      error: 'Enter a name, a valid email and a password of 10 to 72 characters',
    });
  }

  const hash = await bcrypt.hash(password, BCRYPT_COST);
  let id;
  try {
    id = Number(insertCustomer.run(name, email, hash).lastInsertRowid);
  } catch (error) {
    if (error.code !== 'SQLITE_CONSTRAINT_UNIQUE') throw error;
    return res.status(409).json({ error: 'Could not register with these details' });
  }

  logSecurityEvent(req, 'register', { userId: id });
  res.status(201).json({ user: { id, name, email, role: 'customer' } });
}

export async function login(req, res, next) {
  const email = cleanEmail(req.body?.email);
  const password = req.body?.password;
  if (!email || typeof password !== 'string' || !password) {
    return res.status(401).json(LOGIN_FAILED);
  }

  const key = `${email}|${req.ip}`;
  const retryAfter = registerAttempt(key);
  if (retryAfter) {
    logSecurityEvent(req, 'login_locked', { detail: email });
    return res
      .status(429)
      .set('Retry-After', String(retryAfter))
      .json({ error: 'Too many failed attempts. Try again later.' });
  }

  const user = findByEmail.get(email);
  const matches = await bcrypt.compare(password, user?.password_hash ?? DUMMY_HASH);

  if (!user || !matches || Buffer.byteLength(password) > 72) {
    logSecurityEvent(req, 'login_failed', { userId: user?.id, detail: email });
    return res.status(401).json(LOGIN_FAILED);
  }

  clearAttempts(key);

  // A new session ID after login defeats session fixation (T02).
  req.session.regenerate((regenerateError) => {
    if (regenerateError) return next(regenerateError);
    req.session.userId = user.id;
    req.session.createdAt = Date.now();
    req.session.save((saveError) => {
      if (saveError) return next(saveError);
      logSecurityEvent(req, 'login_success', { userId: user.id });
      res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
    });
  });
}

export function logout(req, res, next) {
  const userId = req.user.id;
  req.session.destroy((error) => {
    if (error) return next(error);
    logSecurityEvent(req, 'logout', { userId });
    res.clearCookie(SESSION_COOKIE, cookieOptions).json({ message: 'Logged out' });
  });
}

export function me(req, res) {
  res.json({ user: req.user });
}
