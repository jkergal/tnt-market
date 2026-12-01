import { ESLint } from 'eslint';
import { beforeAll, describe, expect, it } from 'vitest';

let eslint: ESLint;

async function lint(code: string, filePath: string) {
  const [result] = await eslint.lintText(code, { filePath });
  return result?.messages ?? [];
}

beforeAll(async () => {
  eslint = new ESLint({ overrideConfigFile: 'eslint.config.staged.mjs' });
  // The first run loads every plugin and the import resolver: keep it out of the first test.
  await lint('export const a = 1;\n', 'src/core/warmup.ts');
}, 180_000);

async function ruleIds(code: string, filePath: string) {
  return (await lint(code, filePath)).map((message) => message.ruleId);
}

describe('golden principles', () => {
  it('forbids process.env outside src/core/env.ts', async () => {
    const messages = await lint('export const url = process.env.DATABASE_URL;\n', 'src/core/x.ts');

    expect(messages.map((message) => message.ruleId)).toContain('no-restricted-properties');
    expect(messages[0]?.message).toContain('src/core/env.ts');
  });

  it('allows process.env in src/core/env.ts', async () => {
    const ids = await ruleIds('export const url = process.env.DATABASE_URL;\n', 'src/core/env.ts');

    expect(ids).not.toContain('no-restricted-properties');
  });

  it('forbids console and points to the logger', async () => {
    const messages = await lint("console.log('x');\n", 'src/core/x.ts');
    const restricted = messages.find((message) => message.ruleId === 'no-restricted-syntax');

    expect(restricted?.message).toContain('logger');
  });

  it('forbids hardcoded JSX text and points to next-intl', async () => {
    const messages = await lint(
      'export function Page() {\n  return <p>Hello</p>;\n}\n',
      'src/app/page.tsx',
    );
    const restricted = messages.find((message) => message.ruleId === 'no-restricted-syntax');

    expect(restricted?.message).toContain('next-intl');
  });

  it('allows translated JSX content', async () => {
    const ids = await ruleIds(
      'export function Page({ label }: { label: string }) {\n  return <p>{label}</p>;\n}\n',
      'src/app/page.tsx',
    );

    expect(ids).not.toContain('no-restricted-syntax');
  });
});

describe('mock discipline', () => {
  const testFile = 'src/core/x.test.ts';

  it.each([
    "vi.mock('@/core/db');\n",
    "vi.mock('./db');\n",
    "vi.doMock('../db');\n",
    "vi.mock(import('@/core/db'));\n",
  ])('forbids mocking an internal module: %s', async (code) => {
    const ids = await ruleIds(code, testFile);

    expect(ids).toContain('no-restricted-syntax');
  });

  it('allows mocking an external module', async () => {
    const ids = await ruleIds("vi.mock('pino');\n", testFile);

    expect(ids).not.toContain('no-restricted-syntax');
  });

  it('forbids stubbing the global fetch', async () => {
    const messages = await lint("vi.stubGlobal('fetch', vi.fn());\n", testFile);
    const restricted = messages.find((message) => message.ruleId === 'no-restricted-syntax');

    expect(restricted?.message).toContain('MSW');
  });
});

describe('test hygiene', () => {
  it('forbids focused tests', async () => {
    const ids = await ruleIds(
      "it.only('a', () => {\n  expect(1).toBe(1);\n});\n",
      'src/core/x.test.ts',
    );

    expect(ids).toContain('vitest/no-focused-tests');
  });

  it('requires an assertion in every test', async () => {
    const ids = await ruleIds("it('a', () => {});\n", 'src/core/x.test.ts');

    expect(ids).toContain('vitest/expect-expect');
  });

  it('forbids container queries in component tests', async () => {
    const ids = await ruleIds(
      "import { render } from '@testing-library/react';\nit('a', () => {\n  const { container } = render(<p />);\n  expect(container.querySelector('p')).toBeNull();\n});\n",
      'src/core/x.test.tsx',
    );

    expect(ids).toContain('testing-library/no-container');
  });

  it('requires a description on eslint-disable comments', async () => {
    const ids = await ruleIds(
      '// eslint-disable-next-line no-console\nexport const a = 1;\n',
      'src/core/x.ts',
    );

    expect(ids).toContain('@eslint-community/eslint-comments/require-description');
  });

  it.each([
    ['/* v8 ignore next */\nexport const a = 1;\n', 'src/core/x.ts'],
    ['/* c8 ignore start */\nexport const a = 1;\n', 'src/core/x.ts'],
    ['export const a = 1; // istanbul ignore next\n', 'scripts/x.ts'],
    ["/* v8 ignore next */\nit('a', () => {\n  expect(1).toBe(1);\n});\n", 'src/core/x.test.ts'],
  ])('forbids coverage exclusion comments: %s', async (code, filePath) => {
    expect(await ruleIds(code, filePath)).toContain('no-warning-comments');
  });

  it('forbids unlimited eslint-disable comments', async () => {
    const ids = await ruleIds(
      '/* eslint-disable -- reason */\nexport const a = 1;\n',
      'src/core/x.ts',
    );

    expect(ids).toContain('@eslint-community/eslint-comments/no-unlimited-disable');
  });
});

describe('complexity and size limits', () => {
  const branches = [...Array(11).keys()].map(
    (index) => `  if (n === ${String(index)}) return ${String(index)};`,
  );
  const lines = (count: number) =>
    [...Array(count).keys()]
      .map((index) => `export const v${String(index)} = ${String(index)};`)
      .join('\n');

  it('forbids a cyclomatic complexity above 10', async () => {
    const code = `export function f(n: number) {\n${branches.join('\n')}\n  return -1;\n}\n`;

    expect(await ruleIds(code, 'src/core/x.ts')).toContain('complexity');
  });

  it('forbids nesting deeper than 3 levels', async () => {
    const code =
      'export function f(a: boolean) {\n  if (a) { if (a) { if (a) { if (a) { return 1; } } } }\n  return 0;\n}\n';

    expect(await ruleIds(code, 'src/core/x.ts')).toContain('max-depth');
  });

  it('forbids more than 4 parameters', async () => {
    const code =
      'export function f(a: number, b: number, c: number, d: number, e: number) {\n  return a + b + c + d + e;\n}\n';

    expect(await ruleIds(code, 'src/core/x.ts')).toContain('max-params');
  });

  it('forbids callbacks nested more than 3 levels', async () => {
    const code =
      'export const f = () => [1].map(() => [1].map(() => [1].map(() => [1].map(() => 1))));\n';

    expect(await ruleIds(code, 'src/core/x.ts')).toContain('max-nested-callbacks');
  });

  it('forbids files longer than 300 lines', async () => {
    expect(await ruleIds(`${lines(301)}\n`, 'src/core/x.ts')).toContain('max-lines');
  });

  it('forbids design-system components longer than 200 lines', async () => {
    expect(await ruleIds(`${lines(201)}\n`, 'src/design-system/components/x.ts')).toContain(
      'max-lines',
    );
  });

  it('forbids functions longer than 80 lines', async () => {
    const body = Array.from({ length: 81 }, () => '  void 0;').join('\n');

    expect(await ruleIds(`export function f() {\n${body}\n}\n`, 'src/core/x.ts')).toContain(
      'max-lines-per-function',
    );
  });

  it('does not limit function length in test files', async () => {
    const body = Array.from({ length: 81 }, () => '  expect(1).toBe(1);').join('\n');
    const code = `it('a', () => {\n${body}\n});\n`;

    expect(await ruleIds(code, 'src/core/x.test.ts')).not.toContain('max-lines-per-function');
  });
});

const component = (attributes: string) =>
  `export function A({ on }: { on: boolean }) {\n  return <div ${attributes} />;\n}\n`;

describe('design system rules', () => {
  const page = 'src/app/page.tsx';

  it.each([
    ['className="foo-unknown-class"', 'better-tailwindcss/no-unknown-classes'],
    ['className="bg-blue-500"', 'better-tailwindcss/no-restricted-classes'],
    ['className="hover:text-red-600"', 'better-tailwindcss/no-restricted-classes'],
    ['className="w-[10px]"', 'better-tailwindcss/no-restricted-classes'],
    ['className="rounded-xl"', 'better-tailwindcss/no-restricted-classes'],
    ['className="rounded-t-2xl"', 'better-tailwindcss/no-restricted-classes'],
    ['className="bg-[var(--tnt-primitive-red)]"', 'better-tailwindcss/no-restricted-classes'],
  ])('flags the class in %s', async (attributes, rule) => {
    expect(await ruleIds(component(attributes), page)).toContain(rule);
  });

  it.each([
    'className="flex p-4 rounded-md"',
    'className="w-[var(--tnt-width)]"',
    'className="data-[state=open]:flex"',
    'className="[&_svg]:size-4"',
  ])('accepts the classes in %s', async (attributes) => {
    const ids = await ruleIds(component(attributes), page);

    expect(ids.filter((id) => id?.startsWith('better-tailwindcss/') === true)).toEqual([]);
  });

  it.each([
    ['className="bg-[#ff0000]"', 'hard-coded color'],
    ["style={{ border: '1px solid rgb(0 0 0)' }}", 'hard-coded color'],
    ["style={{ color: 'var(--tnt-text)' }}", 'style'],
    ["style={{ backgroundColor: 'var(--tnt-bg)' }}", 'style'],
    ['className="pointer-events-none cursor-not-allowed"', 'disabled'],
    ["className={on ? 'a' : 'b'}", 'cva'],
    ["className={on && 'a'}", 'cva'],
    ["className={['a', 'b'].join(' ')}", 'cn'],
    ['aria-disabled', 'disabled'],
    ['as="span"', 'asChild'],
    ['role="dialog"', 'Radix'],
    ['role="tablist"', 'Radix'],
  ])('flags %s with a fix instruction', async (attributes, hint) => {
    const messages = await lint(component(attributes), page);
    const restricted = messages.find((message) => message.ruleId === 'no-restricted-syntax');

    expect(restricted?.message).toContain(hint);
  });

  it('allows a role outside the dialog-like set', async () => {
    expect(await ruleIds(component('role="presentation"'), page)).not.toContain(
      'no-restricted-syntax',
    );
  });

  it('allows Radix-backed roles inside the design system', async () => {
    const ids = await ruleIds(component('role="dialog"'), 'src/design-system/components/x.tsx');

    expect(ids).not.toContain('no-restricted-syntax');
  });

  it.each([
    "import { forwardRef } from 'react';\nexport const a = forwardRef;\n",
    "import { forwardRef as f } from 'react';\nexport const a = f;\n",
  ])('forbids forwardRef imports', async (code) => {
    const messages = await lint(code, 'src/core/x.ts');
    const restricted = messages.find((message) => message.ruleId === 'no-restricted-imports');

    expect(restricted?.message).toContain('ref');
  });

  it('forbids React.forwardRef', async () => {
    const ids = await ruleIds(
      "import * as React from 'react';\nexport const a = React.forwardRef;\n",
      'src/core/x.ts',
    );

    expect(ids).toContain('no-restricted-syntax');
  });
});

describe('export and file name conventions', () => {
  it('forbids a default export in a regular module', async () => {
    expect(await ruleIds('export default function f() {}\n', 'src/core/x.ts')).toContain(
      'import/no-default-export',
    );
  });

  it.each([
    'src/app/[locale]/page.tsx',
    'src/app/[locale]/layout.tsx',
    'src/app/error.tsx',
    'src/app/not-found.tsx',
    'src/app/loading.tsx',
    'src/proxy.ts',
    'src/i18n/request.ts',
  ])('allows a default export in the Next.js file %s', async (filePath) => {
    expect(await ruleIds('export default function f() {}\n', filePath)).not.toContain(
      'import/no-default-export',
    );
  });

  it.each(['src/core/myHelper.ts', 'src/core/my_helper.ts', 'src/core/MyHelper.ts'])(
    'requires kebab-case file names: %s',
    async (filePath) => {
      expect(await ruleIds('export const a = 1;\n', filePath)).toContain('unicorn/filename-case');
    },
  );

  it.each(['src/core/my-helper.ts', 'src/core/db.integration.test.ts', 'src/global.d.ts'])(
    'accepts kebab-case file names: %s',
    async (filePath) => {
      expect(await ruleIds('export const a = 1;\n', filePath)).not.toContain(
        'unicorn/filename-case',
      );
    },
  );
});
