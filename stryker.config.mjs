const config = {
  // Explicit plugin list: pnpm's symlinked layout defeats Stryker's default `@stryker-mutator/*` discovery.
  plugins: ['@stryker-mutator/vitest-runner'],
  testRunner: 'vitest',
  vitest: { configFile: 'vitest.stryker.config.ts' },
  // Business code only; extend with `src/features/**` once features exist.
  mutate: ['src/lib/**/*.ts', '!src/lib/**/*.test.ts', '!src/lib/**/*.integration.test.ts'],
  incremental: true,
  incrementalFile: 'reports/mutation/stryker-incremental.json',
  reporters: ['clear-text', 'html', 'json'],
  htmlReporter: { fileName: 'reports/mutation/index.html' },
  jsonReporter: { fileName: 'reports/mutation/mutation.json' },
  tempDirName: '.stryker-tmp',
  coverageAnalysis: 'perTest',
  // Manual ratchet: raise `break` by hand at the end of a feature, never lower it (see workflow.mdc).
  // First measured score: 65.22 (src/lib only), so the floor sits just below.
  thresholds: { high: 90, low: 80, break: 60 },
};

export default config;
