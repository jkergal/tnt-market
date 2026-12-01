import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const alias = { '@': path.resolve(import.meta.dirname, 'src') };

export default defineConfig({
  test: {
    projects: [
      {
        plugins: [react()],
        resolve: { alias },
        test: {
          name: 'unit',
          environment: 'jsdom',
          globals: true,
          env: { DATABASE_URL: 'postgresql://test:test@127.0.0.1:5432/test' },
          setupFiles: ['./vitest.setup.ts'],
          include: ['src/**/*.test.{ts,tsx}'],
          exclude: ['node_modules', '.next', '**/*.integration.test.ts'],
        },
      },
      {
        resolve: { alias },
        test: {
          name: 'integration',
          environment: 'node',
          include: ['**/*.integration.test.ts'],
          exclude: ['node_modules', '.next'],
          globalSetup: ['./test/integration/global-setup.ts'],
          // One Testcontainers startup is shared, each worker gets its own cloned database.
          testTimeout: 30_000,
          hookTimeout: 120_000,
        },
      },
    ],
  },
});
