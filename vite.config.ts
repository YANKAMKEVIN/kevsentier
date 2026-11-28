import { readFileSync } from 'node:fs';
import { defineConfig } from 'vitest/config';
import { serviceWorkerPlugin } from './scripts/sw-plugin';

export default defineConfig({
  base: './',
  define: { __APP_VERSION__: JSON.stringify((JSON.parse(readFileSync('./package.json', 'utf8')) as { version: string }).version) },
  plugins: [serviceWorkerPlugin()],
  build: { target: 'es2020', chunkSizeWarningLimit: 600 },
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
  },
});
