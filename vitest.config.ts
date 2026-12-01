import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const alias = {
  '@': path.resolve(import.meta.dirname, 'src'),
  'server-only': path.resolve(import.meta.dirname, 'test/server-only-stub.ts'),
};

export default defineConfig({
  test: {
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      // Generated code, type declarations, tests and Next.js plumbing carry no logic worth measuring.
      exclude: [
        'src/generated/**',
        '**/*.d.ts',
        '**/*.test.{ts,tsx}',
        'src/app/**/{layout,page,loading,error,not-found,route}.tsx',
        'src/app/**/route.ts',
        'src/proxy.ts',
        'src/i18n/request.ts',
        'src/i18n/routing.ts',
      ],
      // Fixed floor: no ratchet, never lowered. Test the code that deserves it or exclude plumbing.
      thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
      reporter: ['text-summary', 'cobertura'],
      reportsDirectory: 'coverage',
    },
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
          include: ['src/**/*.test.{ts,tsx}', 'test/**/*.test.{ts,tsx}', 'scripts/**/*.test.ts'],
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
