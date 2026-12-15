import { db } from '../database/db.js';

const insert = db.prepare(
  'INSERT INTO security_events (event_type, user_id, ip, detail) VALUES (?, ?, ?, ?)',
);

// Callers pass only safe values: never passwords, cookies or session IDs.
export function logSecurityEvent(req, type, { userId = null, detail = null } = {}) {
  insert.run(type, userId, req.ip ?? null, detail);
}
