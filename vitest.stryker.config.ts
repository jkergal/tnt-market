import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// Unit project only, as a flat config: Stryker's Vitest runner cannot select a project from the workspace config.
// Keep in sync with the `unit` project in vitest.config.ts.
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, 'src'),
      'server-only': path.resolve(import.meta.dirname, 'test/server-only-stub.ts'),
    },
  },
  test: {
    name: 'unit',
    environment: 'jsdom',
    globals: true,
    env: { DATABASE_URL: 'postgresql://test:test@127.0.0.1:5432/test' },
    setupFiles: ['./vitest.setup.ts'],
    include: ['src/**/*.test.{ts,tsx}', 'test/**/*.test.{ts,tsx}', 'scripts/**/*.test.ts'],
    exclude: ['node_modules', '.next', '**/*.integration.test.ts'],
  },
});
