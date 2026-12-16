import fs from 'node:fs';
import path from 'node:path';

const MIGRATIONS_DIR = new URL('./migrations/', import.meta.url);
const FILE_PATTERN = /^\d{3}_[a-z0-9_]+\.sql$/;

/**
 * Applies every migration file that has not been applied yet, in file-name order.
 * Each one runs in its own transaction, so a failure leaves the database unchanged.
 * Applied files are recorded in the schema_migrations table, so running this twice is safe.
 * If the database already holds data, a copy is saved to backupDir before anything changes.
 * Returns the names of the migrations that were applied.
 */
export function applyMigrations(db, { backupDir, log = console.log } = {}) {
  db.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
    id         TEXT PRIMARY KEY,
    applied_at TEXT NOT NULL DEFAULT (datetime('now'))
  ) STRICT`);

  const done = new Set(db.prepare('SELECT id FROM schema_migrations').pluck().all());
  const pending = fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((file) => FILE_PATTERN.test(file))
    .sort()
    .filter((file) => !done.has(file));
  if (pending.length === 0) return [];

  const rows = db.prepare('SELECT (SELECT COUNT(*) FROM users) + (SELECT COUNT(*) FROM products) AS n').get().n;
  if (rows > 0 && backupDir) {
    fs.mkdirSync(backupDir, { recursive: true });
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupFile = path.join(backupDir, `before-migration-${stamp}.db`);
    db.prepare('VACUUM INTO ?').run(backupFile);
    log(`Backup of your database saved to ${backupFile}`);
  }

  const record = db.prepare('INSERT INTO schema_migrations (id) VALUES (?)');
  for (const file of pending) {
    const sql = fs.readFileSync(new URL(file, MIGRATIONS_DIR), 'utf8');
    db.transaction(() => {
      db.exec(sql);
      record.run(file);
    })();
    log(`Applied migration ${file}`);
  }
  return pending;
}
