import fs from 'node:fs';
import https from 'node:https';
// Must come first: updates an older database before any code reads from it.
import './database/migrate.js';
import { app } from './app.js';
import { config } from './config/env.js';

if (!fs.existsSync(config.tlsKeyFile) || !fs.existsSync(config.tlsCertFile)) {
  console.error('No certificate found. Run "npm run cert" first.');
  process.exit(1);
}

const server = https.createServer(
  { key: fs.readFileSync(config.tlsKeyFile), cert: fs.readFileSync(config.tlsCertFile) },
  app,
);

// Listen on this computer only, not on the whole network.
server.listen(config.port, '127.0.0.1', () => {
  console.log(`UniMart API running on https://localhost:${config.port}`);
});
