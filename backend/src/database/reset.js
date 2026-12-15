import fs from 'node:fs';
import { config } from '../config/env.js';

if (process.env.NODE_ENV === 'production') {
  console.error('Refusing to reset a production database.');
  process.exit(1);
}

for (const suffix of ['', '-wal', '-shm']) {
  fs.rmSync(config.databaseFile + suffix, { force: true });
}

await import('./init.js');
await import('./seed.js');
