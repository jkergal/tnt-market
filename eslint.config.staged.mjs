import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import tseslint from 'typescript-eslint';
import { lintIgnores, sharedConfig, tsRules, typedFiles } from './eslint.config.mjs';

/** Fast variant of eslint.config.mjs (pre-commit, Cursor hook): same rules minus type information. */
export default [
  { ignores: lintIgnores },
  js.configs.recommended,
  ...tseslint.config({
    files: typedFiles,
    extends: [tseslint.configs.strict, tseslint.configs.stylistic],
    rules: tsRules,
  }),
  ...sharedConfig,
  prettier,
  {
    // A disable comment for a type-aware rule (only active in eslint.config.mjs) looks unused
    // here, since this config never enables that rule: do not let --fix strip it.
    linterOptions: { reportUnusedDisableDirectives: 'off' },
  },
];
