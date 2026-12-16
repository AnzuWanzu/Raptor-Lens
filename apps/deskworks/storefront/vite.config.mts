/// <reference types='vitest' />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { nxReadySignal } from '@nx/vite/plugins/nx-ready-signal.plugin';

/**
 * The browser only talks to this dev server. Calls to /api/<service>/... are
 * passed on to the matching shop service, so the services need no CORS setup.
 * The addresses come from env vars, like order-service's, so they can change
 * (e.g. under Docker Compose) without touching code.
 */
const services = {
  users: process.env.USER_SERVICE_URL ?? 'http://localhost:3101',
  orders: process.env.ORDER_SERVICE_URL ?? 'http://localhost:3102',
  products: process.env.PRODUCT_SERVICE_URL ?? 'http://localhost:3104',
};

const proxy = Object.fromEntries(
  Object.entries(services).map(([name, target]) => [
    `/api/${name}`,
    { target, rewrite: (path: string) => path.replace(/^\/api/, '') },
  ]),
);

export default defineConfig(() => ({
  root: import.meta.dirname,
  cacheDir: '../../../node_modules/.vite/apps/deskworks/storefront',
  server: {
    port: 4201,
    host: 'localhost',
    proxy,
  },
  preview: {
    port: 4301,
    host: 'localhost',
    proxy,
  },
  resolve: {
    tsconfigPaths: true,
  },
  plugins: [react(), nxReadySignal()],
  build: {
    outDir: '../../../dist/apps/deskworks/storefront',
    emptyOutDir: true,
    reportCompressedSize: true,
  },
  test: {
    name: 'storefront',
    watch: false,
    globals: true,
    environment: 'jsdom',
    include: ['{src,tests}/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    reporters: ['default'],
    coverage: {
      reportsDirectory: '../../../coverage/apps/deskworks/storefront',
      provider: 'v8' as const,
    },
  },
}));
