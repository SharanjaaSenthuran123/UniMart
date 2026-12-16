import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

export const backendDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

// Load backend/.env no matter which folder the command is run from.
dotenv.config({ path: path.join(backendDir, '.env'), quiet: true });

export const config = {
  port: Number(process.env.PORT) || 3000,
  sessionSecret: process.env.SESSION_SECRET || '',
  sessionIdleMs: (Number(process.env.SESSION_IDLE_MINUTES) || 15) * 60 * 1000,
  sessionMaxMs: (Number(process.env.SESSION_MAX_HOURS) || 2) * 60 * 60 * 1000,
  // Only these web origins may send state-changing requests (CSRF protection).
  allowedOrigins: ['https://localhost:5173', 'https://localhost:3000', 'https://127.0.0.1:3000'],
  tlsKeyFile: path.join(backendDir, 'certs', 'key.pem'),
  tlsCertFile: path.join(backendDir, 'certs', 'cert.pem'),
  productImagesDir: path.join(backendDir, 'public', 'product-images'),
  databaseFile: path.resolve(backendDir, process.env.DATABASE_FILE || './data/unimart.db'),
};
