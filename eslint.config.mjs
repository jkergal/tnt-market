import path from 'node:path';
import { fileURLToPath } from 'node:url';
import betterTailwindcss from 'eslint-plugin-better-tailwindcss';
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
  '**/.stryker-tmp/**',
  '**/test-results/**',
  '**/generated/**',
  '**/.tmp/**',
  '.scratch/**',
  '.specify/**',
  '.cursor/**',
  '.claude/**',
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
    'Do not use console. Import `logger` from "@/core/logger" and call logger.info/warn/error.',
};

const noJsxText = {
  selector: 'JSXText[value=/\\S/]',
  message:
    'No hardcoded text in JSX. Add a key to messages/en.json and messages/fr.json and read it with next-intl (useTranslations / getTranslations).',
};

// Design system rules. `className` and `style` values are matched on string literals and template parts.
const hardCodedColor = '/#\\w{3,8}\\b|\\b(?:rgb|rgba|hsl|hsla|oklch)\\(/';
const colorHint =
  'No hard-coded color in className or style. Use a semantic token: a Tailwind class backed by a `--tnt-*` variable defined in src/design-system/tokens.css and bridged in src/design-system/theme.css (for example `bg-bg-base`, `text-text-primary`).';
const styleAttribute = "JSXAttribute[name.name='style']";
const classNameAttribute = "JSXAttribute[name.name='className']";
const dialogLikeRoles =
  '/^(dialog|alertdialog|menu|menubar|menuitem|tooltip|tablist|tab|tabpanel|listbox|option|combobox|slider|switch)$/';

const designSystemSyntax = [
  ...['Literal', 'TemplateElement'].flatMap((type) => {
    const value = type === 'Literal' ? 'value' : 'value.raw';
    return [
      {
        selector: `:matches(${classNameAttribute}, ${styleAttribute}) ${type}[${value}=${hardCodedColor}]`,
        message: colorHint,
      },
      {
        selector: `${classNameAttribute} ${type}[${value}=/pointer-events-none/][${value}=/cursor-not-allowed/]`,
        message:
          'A disabled control must not combine `pointer-events-none` with `cursor-not-allowed` (the cursor never shows). Use the native `disabled` attribute and the `disabled:` variants.',
      },
      {
        selector: `${classNameAttribute} ${type}[${value}=/(?:^|[\\s:])outline-none(?:\\s|$)/]:not([${value}=/focus-visible:/])`,
        message:
          'Do not remove the outline without a replacement. Pair `outline-none` with a `focus-visible:outline-*` class in the same string, using the focus token (`border-border-focus` or a component focus-ring token).',
      },
    ];
  }),
  {
    selector: `${styleAttribute} :matches(Literal[value=/var\\(--tnt-primitive-/], TemplateElement[value.raw=/var\\(--tnt-primitive-/])`,
    message:
      'Primitive tokens are private to the design system. Use a semantic token (`--tnt-*` without "primitive").',
  },
  {
    selector: 'JSXAttribute[name.name=/^(aria-label|placeholder|title|alt)$/] > Literal',
    message:
      'No hardcoded user text in aria-label, placeholder, title or alt. Add a key to messages/en.json and messages/fr.json and read it with next-intl (useTranslations / getTranslations).',
  },
  {
    selector: `${styleAttribute} Property[key.name=/^(color|backgroundColor)$/]`,
    message:
      'Do not set color or backgroundColor in `style`. Use a Tailwind class backed by a semantic `--tnt-*` token.',
  },
  {
    selector: `${classNameAttribute} :matches(ConditionalExpression, LogicalExpression[operator='&&'])`,
    message:
      'No ternary or && in className. Declare the variants with `cva` in the component and pass `variant` / `size` props.',
  },
  {
    selector: "CallExpression[callee.property.name='join'][arguments.0.value=' ']",
    message:
      'Do not build class names with `.join(" ")`. Use `cn(...)` from "@/design-system/utils".',
  },
  {
    selector: "JSXAttribute[name.name='aria-disabled']",
    message:
      'Do not use `aria-disabled`. Use the native `disabled` attribute (the design-system components map it to the right styles and semantics).',
  },
  {
    selector: "JSXAttribute[name.name='as']",
    message: 'Do not add an `as` prop. Use Radix `asChild` composition instead.',
  },
];

const portalMessage =
  'Do not use createPortal outside src/design-system. Use the Radix-based component (Dialog, Popover, Tooltip...) from src/design-system, which owns portals, focus trapping and ARIA.';

const forwardRefImport = {
  name: 'react',
  importNames: ['forwardRef'],
  message: 'Do not use forwardRef (React 19): accept `ref` as a regular prop.',
};

const createPortalImport = {
  name: 'react-dom',
  importNames: ['createPortal'],
  message: portalMessage,
};

const noForwardRef = {
  selector: "MemberExpression[property.name='forwardRef']",
  message: 'Do not use forwardRef (React 19): accept `ref` as a regular prop.',
};

const noPortalCall = {
  selector: "CallExpression[callee.property.name='createPortal']",
  message: portalMessage,
};

const noDialogLikeRole = {
  selector: `JSXAttribute[name.name='role'][value.value=${dialogLikeRoles}]`,
  message:
    'Do not hand-roll an interactive ARIA role. Use the Radix-based component from src/design-system (Dialog, Menu, Tooltip, Tabs...); only src/design-system may set this role.',
};

const colorScales =
  'red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|slate|gray|zinc|neutral|stone';

// First match wins: the most specific restrictions come first.
const restrictedClasses = [
  {
    pattern: 'var\\(--tnt-primitive-',
    message:
      'Primitive tokens are private to the design system. Use a semantic token (`--tnt-*` without "primitive").',
  },
  {
    pattern: `(?:^|:)[a-z]+-(?:${colorScales})-\\d{2,3}(?:/\\d+)?$`,
    message:
      'Tailwind color scales are forbidden. Use a semantic token class such as `bg-bg-base` or `text-text-primary`.',
  },
  {
    pattern: '(?:^|:)rounded(?:-[a-z]{1,2})?-(?:xl|2xl|3xl)$',
    message:
      'Radius above `rounded-lg` is not part of the design system. Use `rounded-md` or `rounded-lg`.',
  },
  {
    pattern: '(?<!data|aria)-\\[(?!var\\(--tnt-)',
    message:
      'No arbitrary values. Use a design-system token or scale class; only `[var(--tnt-...)]` is allowed.',
  },
];

// Files whose default export is imposed by Next.js or next-intl.
const nextConventionFiles = [
  'src/app/**/{page,layout,template,default,error,global-error,not-found,loading,forbidden,unauthorized}.tsx',
  'src/app/**/{route,sitemap,robots,manifest}.ts',
  'src/app/**/{icon,apple-icon,opengraph-image,twitter-image}.tsx',
  'src/proxy.ts',
  'src/i18n/request.ts',
];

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
    'Do not read process.env directly. Import `env` from "@/core/env" (validated by zod); add the variable to the schema in src/core/env.ts if it is missing.',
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

/** Coverage exclusion comments would let code escape the coverage thresholds unnoticed. */
const coverageCommentRules = {
  'no-warning-comments': [
    'error',
    { terms: ['v8 ignore', 'c8 ignore', 'istanbul ignore'], location: 'anywhere' },
  ],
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
    ignores: [...testGlobs, 'src/core/env.ts', 'src/generated/**'],
    rules: {
      'no-restricted-properties': ['error', restrictedEnv],
      'no-restricted-syntax': ['error', noConsole, noForwardRef],
    },
  },
  {
    files: tsxGlobs,
    ignores: testGlobs,
    rules: {
      'no-restricted-syntax': [
        'error',
        noConsole,
        noJsxText,
        noForwardRef,
        ...designSystemSyntax,
        noDialogLikeRole,
        noPortalCall,
      ],
    },
  },
  {
    // Radix wrappers live here: they are the only place allowed to set dialog-like roles.
    files: ['src/design-system/**/*.tsx'],
    ignores: testGlobs,
    rules: {
      'no-restricted-syntax': ['error', noConsole, noJsxText, noForwardRef, ...designSystemSyntax],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: testGlobs,
    rules: {
      'no-restricted-imports': ['error', { paths: [forwardRefImport, createPortalImport] }],
    },
  },
  {
    // The design system owns portals (Radix wrappers).
    files: ['src/design-system/**/*.{ts,tsx}'],
    ignores: testGlobs,
    rules: { 'no-restricted-imports': ['error', { paths: [forwardRefImport] }] },
  },
  {
    // Tailwind class validation: unknown classes and design-token restrictions.
    files: tsxGlobs,
    ignores: testGlobs,
    plugins: { 'better-tailwindcss': betterTailwindcss },
    settings: { 'better-tailwindcss': { entryPoint: 'src/app/globals.css' } },
    rules: {
      'better-tailwindcss/no-unknown-classes': 'error',
      'better-tailwindcss/no-restricted-classes': ['error', { restrict: restrictedClasses }],
    },
  },
  {
    files: sourceGlobs,
    ignores: nextConventionFiles,
    rules: { 'import/no-default-export': 'error' },
  },
  {
    files: codeGlobs,
    rules: { 'unicorn/filename-case': ['error', { case: 'kebabCase' }] },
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
    rules: { ...eslintCommentsRules, ...coverageCommentRules },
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
