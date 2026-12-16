// Brings the database up to date. Safe to run many times and safe on a database that has data.
//   npm run db:migrate           (run by hand)
// It also runs by itself when the server starts, so an old database never meets new code.
import path from 'node:path';
import { config } from '../config/env.js';
import { db } from './db.js';
import { applyMigrations } from './migrations.js';

const hasTables = db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'products'").get();
const runByHand = process.argv[1]?.endsWith('migrate.js');

if (!hasTables) {
  console.log('The database has no tables yet. Run "npm run db:init" first.');
} else {
  const backupDir = path.join(path.dirname(config.databaseFile), 'backups');
  const applied = applyMigrations(db, { backupDir });
  if (applied.length === 0 && runByHand) console.log('Database is already up to date.');
}
