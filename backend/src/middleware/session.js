import session from 'express-session';
import { config } from '../config/env.js';

export const SESSION_COOKIE = 'unimart.sid';

export const cookieOptions = {
  httpOnly: true, // page scripts cannot read the cookie
  secure: true, // sent over HTTPS only
  sameSite: 'strict', // not sent with requests from other sites
  path: '/',
};

export function sessionMiddleware() {
  if (config.sessionSecret.length < 32) {
    throw new Error('SESSION_SECRET in backend/.env must be at least 32 characters.');
  }

  // The default in-memory store is enough for this prototype:
  // sessions are lost when the server restarts.
  return session({
    name: SESSION_COOKIE,
    secret: config.sessionSecret,
    resave: false,
    saveUninitialized: false, // no session until someone logs in
    rolling: true, // the idle timeout restarts on each request
    cookie: { ...cookieOptions, maxAge: config.sessionIdleMs },
  });
}
