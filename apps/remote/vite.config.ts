import { federation } from '@module-federation/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  // @shoply/shared-ui is raw TS with its own react devDependency; dedupe so
  // its imports resolve to this app's single React 19 copy.
  resolve: {
    dedupe: ['react', 'react-dom', 'chart.js', 'react-chartjs-2'],
  },
  server: {
    port: 4174,
    origin: 'http://localhost:4174',
    // Standalone dev convenience; embedded in the host, /api resolves against
    // the host origin and its proxy instead.
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
  preview: {
    port: 4174,
  },
  build: {
    target: 'chrome89',
  },
  plugins: [
    react(),
    federation({
      name: 'remote',
      filename: 'remoteEntry.js',
      exposes: {
        './RevenueChart': './src/expose.tsx',
      },
      dts: false,
      shared: {},
    }),
  ],
});
