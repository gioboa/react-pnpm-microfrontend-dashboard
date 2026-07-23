import { federation } from '@module-federation/vite';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  // Keep a single copy of react & chart deps even when imported from
  // the raw-TS @shoply/shared-ui workspace package.
  resolve: {
    dedupe: ['react', 'react-dom', 'chart.js', 'react-chartjs-2'],
  },
  plugins: [
    react(),
    tailwindcss(),
    federation({
      name: 'host',
      remotes: {
        remote: {
          type: 'module',
          name: 'remote',
          entry: 'http://localhost:4174/remoteEntry.js',
          entryGlobalName: 'remote',
          shareScope: 'default',
        },
      },
      dts: false,
      shared: {},
    }),
  ],
  build: {
    target: 'chrome89',
  },
  // vite preview reuses server.proxy, so /api reaches the Hono app in both modes
  server: {
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
});
