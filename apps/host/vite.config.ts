import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // vite preview reuses server.proxy, so /api reaches the Hono app in both modes
  server: {
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
});
