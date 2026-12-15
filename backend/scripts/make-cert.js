// Creates a self-signed certificate for local HTTPS. Development only.
import fs from 'node:fs';
import path from 'node:path';
import { generate } from 'selfsigned';
import { config } from '../src/config/env.js';

const pems = await generate([{ name: 'commonName', value: 'localhost' }], {
  keySize: 2048,
  algorithm: 'sha256',
  extensions: [
    { name: 'basicConstraints', cA: false },
    {
      name: 'subjectAltName',
      altNames: [
        { type: 2, value: 'localhost' },
        { type: 7, ip: '127.0.0.1' },
      ],
    },
  ],
});

fs.mkdirSync(path.dirname(config.tlsKeyFile), { recursive: true });
fs.writeFileSync(config.tlsKeyFile, pems.private, { mode: 0o600 });
fs.writeFileSync(config.tlsCertFile, pems.cert);
console.log('Certificate written to backend/certs/');
