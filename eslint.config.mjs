import path from 'node:path';
import { fileURLToPath } from 'node:url';
import eslintComments from '@eslint-community/eslint-plugin-eslint-comments';
import js from '@eslint/js';
import vitest from '@vitest/eslint-plugin';
import prettier from 'eslint-config-prettier';
import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';
import reactPerf from 'eslint-plugin-react-perf';
import reactYouMightNotNeedAnEffect from 'eslint-plugin-react-you-might-not-need-an-effect';
import testingLibrary from 'eslint-plugin-testing-library';
import unicorn from 'eslint-plugin-unicorn';
import tseslint from 'typescript-eslint';

const rootDir = path.dirname(fileURLToPath(import.meta.url));

export const lintIgnores = [
  '**/node_modules/**',
  '**/dist/**',
  '**/.next/**',
  '**/out/**',
  '**/coverage/**',
  '**/test-results/**',
  '**/generated/**',
  '**/.tmp/**',
  '.scratch/**',
  '.specify/**',
  '.cursor/**',
  '.project/**',
  'specs/**',
  '**/next-env.d.ts',
];

export const sourceGlobs = ['src/**/*.{js,jsx,ts,tsx}'];

const tsxGlobs = ['src/**/*.tsx'];

export const typedFiles = ['**/*.{ts,tsx,mts,cts}'];

/** Syntactic TypeScript rules: no type information needed, shared by both configs. */
export const tsRules = {
  '@typescript-eslint/naming-convention': [
    'error',
    { selector: 'default', format: ['camelCase'] },
    { selector: 'function', format: ['camelCase', 'PascalCase'] },
    { selector: 'variable', format: ['camelCase', 'PascalCase', 'UPPER_CASE'] },
    { selector: 'typeLike', format: ['PascalCase'] },
    { selector: 'objectLiteralProperty', format: null },
    { selector: 'import', format: null },
  ],
  '@typescript-eslint/consistent-type-imports': 'error',
  '@typescript-eslint/no-explicit-any': 'error',
};

/** Type-aware rules: need the type checker, so only the full config (pre-push, CI) runs them. */
export const typedRules = {
  '@typescript-eslint/strict-boolean-expressions': 'error',
  '@typescript-eslint/prefer-readonly': 'error',
};

const coreRules = {
  'no-var': 'error',
  'prefer-const': 'error',
  eqeqeq: 'error',
  'no-array-constructor': 'error',
  'no-new-wrappers': 'error',
};

const unicornRules = {
  'unicorn/no-abusive-eslint-disable': 'error',
  'unicorn/consistent-function-scoping': 'error',
  'unicorn/no-lonely-if': 'error',
  'unicorn/catch-error-name': 'error',
  'unicorn/throw-new-error': 'error',
  'unicorn/prefer-array-some': 'error',
  'unicorn/prefer-array-find': 'error',
  'unicorn/prefer-set-has': 'error',
  'unicorn/no-null': 'off',
};

const importRules = {
  'import/no-unresolved': 'error',
  'import/named': 'error',
  'import/default': 'error',
  'import/export': 'error',
  'import/no-duplicates': 'error',
  'import/first': 'error',
  'import/newline-after-import': 'error',
};

const reactRules = { 'react/no-array-index-key': 'error' };

/** `recommended` ships these as warnings; they are errors here. */
const nextjsRules = {
  '@next/next/google-font-display': 'error',
  '@next/next/google-font-preconnect': 'error',
  '@next/next/no-async-client-component': 'error',
  '@next/next/no-css-tags': 'error',
  '@next/next/no-img-element': 'error',
  '@next/next/no-unwanted-polyfillio': 'error',
};

/** eslint-config-next only enables a few jsx-a11y rules as warnings; the catalogue is completed here. */
const jsxA11yRules = {
  'jsx-a11y/alt-text': 'error',
  'jsx-a11y/anchor-is-valid': 'error',
  'jsx-a11y/anchor-has-content': 'error',
  'jsx-a11y/click-events-have-key-events': 'error',
  'jsx-a11y/no-autofocus': 'error',
  'jsx-a11y/aria-props': 'error',
  'jsx-a11y/aria-proptypes': 'error',
  'jsx-a11y/aria-role': 'error',
  'jsx-a11y/aria-unsupported-elements': 'error',
  'jsx-a11y/tabindex-no-positive': 'error',
  'jsx-a11y/no-distracting-elements': 'error',
  'jsx-a11y/heading-has-content': 'error',
  'jsx-a11y/img-redundant-alt': 'error',
  'jsx-a11y/no-access-key': 'error',
  'jsx-a11y/autocomplete-valid': 'error',
  'jsx-a11y/aria-activedescendant-has-tabindex': 'error',
};

const reactHooksRules = {
  'react-hooks/exhaustive-deps': 'error',
  'react-hooks/purity': 'error',
  'react-hooks/immutability': 'error',
  'react-hooks/set-state-in-render': 'error',
  'react-hooks/set-state-in-effect': 'error',
  'react-hooks/refs': 'error',
};

const testGlobs = ['**/*.test.{ts,tsx}'];
const codeGlobs = ['src/**/*.{ts,tsx}', 'test/**/*.ts', 'scripts/**/*.ts'];
const testTsxGlobs = ['**/*.test.tsx'];

/**
 * `no-restricted-syntax` is declared once per scope below: a second declaration for the same file
 * replaces the first instead of completing it, so every selector of a scope lives in one array.
 * Each message tells the agent how to fix the code, not only what is wrong.
 */
const noConsole = {
  selector: "MemberExpression[object.name='console']",
  message:
    'Do not use console. Import `logger` from "@/lib/logger" and call logger.info/warn/error.',
};

const noJsxText = {
  selector: 'JSXText[value=/\\S/]',
  message:
    'No hardcoded text in JSX. Add a key to messages/en.json and messages/fr.json and read it with next-intl (useTranslations / getTranslations).',
};

const mockMessage =
  'Do not mock internal modules. Test through the real module: use a Testcontainers database for data access, or inject the external dependency through an interface and pass a fake.';

// esquery regex literals cannot contain `/`, hence \x2F for the "@/" alias prefix.
const internalModule = '/^(@\\x2F|\\.)/';

const noInternalMocks = [
  {
    selector: `CallExpression[callee.object.name='vi'][callee.property.name=/^(mock|doMock)$/][arguments.0.value=${internalModule}]`,
    message: mockMessage,
  },
  {
    selector: `CallExpression[callee.object.name='vi'][callee.property.name=/^(mock|doMock)$/][arguments.0.type='ImportExpression'][arguments.0.source.value=${internalModule}]`,
    message: mockMessage,
  },
];

const noFetchStub = {
  selector:
    "CallExpression[callee.object.name='vi'][callee.property.name='stubGlobal'][arguments.0.value='fetch']",
  message:
    'Do not stub the global fetch. Intercept HTTP with MSW: server.use(http.get(url, resolver)) from the shared server in vitest.setup.ts.',
};

const restrictedEnv = {
  object: 'process',
  property: 'env',
  message:
    'Do not read process.env directly. Import `env` from "@/lib/env" (validated by zod); add the variable to the schema in src/lib/env.ts if it is missing.',
};

const vitestRules = {
  'vitest/no-focused-tests': 'error',
  'vitest/no-disabled-tests': 'error',
  'vitest/expect-expect': 'error',
  'vitest/no-identical-title': 'error',
  'vitest/valid-expect': 'error',
  'vitest/no-conditional-expect': 'error',
  'vitest/no-conditional-in-test': 'error',
  'vitest/no-standalone-expect': 'error',
  'vitest/require-to-throw-message': 'error',
};

const testingLibraryRules = {
  'testing-library/prefer-screen-queries': 'error',
  'testing-library/no-container': 'error',
  'testing-library/no-node-access': 'error',
  'testing-library/prefer-user-event': 'error',
  'testing-library/await-async-queries': 'error',
};

const eslintCommentsRules = {
  '@eslint-community/eslint-comments/require-description': 'error',
  '@eslint-community/eslint-comments/no-unlimited-disable': 'error',
};

/**
 * Every rule below needs no type information, so it runs identically in the full config (this
 * file) and the staged config (`eslint.config.staged.mjs`). Only the typescript-eslint preset
 * differs between the two (type-checked or not).
 */
export const sharedConfig = [
  {
    plugins: { unicorn },
    rules: { ...coreRules, ...unicornRules },
  },
  {
    ...reactYouMightNotNeedAnEffect.configs.recommended,
    rules: {
      ...reactYouMightNotNeedAnEffect.configs.recommended.rules,
      'react-you-might-not-need-an-effect/no-derived-state': 'off',
    },
  },
  // Native flat config of eslint-config-next 16 (react, react-hooks, jsx-a11y, import, next).
  ...nextCoreWebVitals.map((config) => ({ ...config, files: sourceGlobs })),
  {
    files: sourceGlobs,
    settings: {
      next: { rootDir: ['./'] },
      'import/resolver': {
        typescript: { project: ['tsconfig.json'], noWarnOnMultipleProjects: true },
      },
    },
    rules: {
      ...importRules,
      ...reactRules,
      ...nextjsRules,
      ...jsxA11yRules,
      ...reactHooksRules,
    },
  },
  {
    files: tsxGlobs,
    plugins: { 'react-perf': reactPerf },
    rules: {
      'react-perf/jsx-no-new-object-as-prop': 'error',
      'react-perf/jsx-no-new-function-as-prop': 'error',
      'react-perf/jsx-no-new-array-as-prop': 'error',
    },
  },
  {
    // Golden principles for production code.
    files: ['src/**/*.{ts,tsx}'],
    ignores: [...testGlobs, 'src/lib/env.ts', 'src/generated/**'],
    rules: {
      'no-restricted-properties': ['error', restrictedEnv],
      'no-restricted-syntax': ['error', noConsole],
    },
  },
  {
    files: tsxGlobs,
    ignores: testGlobs,
    rules: { 'no-restricted-syntax': ['error', noConsole, noJsxText] },
  },
  {
    // Complexity and size limits. Raising a threshold is exceptional: split the code instead.
    files: codeGlobs,
    rules: {
      complexity: ['error', 10],
      'max-depth': ['error', 3],
      'max-params': ['error', 4],
      'max-lines': ['error', { max: 300, skipBlankLines: true, skipComments: true }],
    },
  },
  {
    files: codeGlobs,
    ignores: testGlobs,
    rules: {
      'max-nested-callbacks': ['error', 3],
      'max-lines-per-function': ['error', { max: 80, skipBlankLines: true, skipComments: true }],
    },
  },
  {
    files: ['src/design-system/components/**/*.{ts,tsx}'],
    rules: { 'max-lines': ['error', { max: 200, skipBlankLines: true, skipComments: true }] },
  },
  {
    // Mock discipline for tests: only external boundaries are mocked.
    files: testGlobs,
    plugins: { vitest },
    rules: {
      ...vitestRules,
      'no-restricted-syntax': ['error', noConsole, ...noInternalMocks, noFetchStub],
    },
  },
  {
    files: testTsxGlobs,
    plugins: { 'testing-library': testingLibrary },
    rules: testingLibraryRules,
  },
  {
    plugins: { '@eslint-community/eslint-comments': eslintComments },
    rules: eslintCommentsRules,
  },
];

export default [
  { ignores: lintIgnores },
  js.configs.recommended,
  ...tseslint.config({
    files: typedFiles,
    extends: [tseslint.configs.strictTypeChecked, tseslint.configs.stylisticTypeChecked],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: rootDir,
      },
    },
    rules: { ...tsRules, ...typedRules },
  }),
  ...sharedConfig,
  prettier,
];
