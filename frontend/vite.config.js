import fs from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The certificate made by "npm run cert" in the backend folder.
const certDir = new URL('../backend/certs/', import.meta.url);

export default defineConfig(({ command }) => ({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    https:
      command === 'serve'
        ? {
            key: fs.readFileSync(new URL('key.pem', certDir)),
            cert: fs.readFileSync(new URL('cert.pem', certDir)),
          }
        : undefined,
    // secure: false accepts the self-signed certificate on this local link only.
    proxy: { '/api': { target: 'https://127.0.0.1:3000', secure: false } },
  },
}));
