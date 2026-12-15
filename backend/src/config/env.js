import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

export const backendDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

// Load backend/.env no matter which folder the command is run from.
dotenv.config({ path: path.join(backendDir, '.env'), quiet: true });

export const config = {
  port: Number(process.env.PORT) || 3000,
  databaseFile: path.resolve(backendDir, process.env.DATABASE_FILE || './data/unimart.db'),
};
