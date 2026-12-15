import fs from 'node:fs';
import { db } from './db.js';

const schema = fs.readFileSync(new URL('./schema.sql', import.meta.url), 'utf8');
db.exec(schema);

console.log(`Database ready: ${db.name}`);
