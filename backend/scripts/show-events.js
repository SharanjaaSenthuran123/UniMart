import { db } from '../src/database/db.js';

console.table(
  db.prepare('SELECT * FROM security_events ORDER BY id DESC LIMIT 20').all(),
);
