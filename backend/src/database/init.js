import fs from 'node:fs';
import { db } from './db.js';

const schema = fs.readFileSync(new URL('./schema.sql', import.meta.url), 'utf8');
db.exec(schema);

// Bring a new or an older database up to the latest structure (also keeps existing data).
await import('./migrate.js');

console.log(`Database ready: ${db.name}`);
