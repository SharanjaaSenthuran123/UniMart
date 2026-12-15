import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    // The browser sees one origin, so no CORS setup is needed.
    proxy: { '/api': 'http://127.0.0.1:3000' },
  },
});
