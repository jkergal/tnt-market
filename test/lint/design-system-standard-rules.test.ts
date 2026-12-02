import { beforeAll, describe, expect, it } from 'vitest';
import { lint, ruleIds, warmUpEslint } from './lint-helpers';

beforeAll(warmUpEslint, 180_000);

const component = (attributes: string) =>
  `export function A() {\n  return <div ${attributes} />;\n}\n`;

describe('design system standard: focus, portals, accessibility, images', () => {
  const page = 'src/app/page.tsx';

  it.each(['className="outline-none"', 'className="flex focus:outline-none"'])(
    'flags outline-none without a focus-visible replacement: %s',
    async (attributes) => {
      const messages = await lint(component(attributes), page);
      const restricted = messages.find((message) => message.ruleId === 'no-restricted-syntax');

      expect(restricted?.message).toContain('focus-visible');
    },
  );

  it('allows outline-none paired with a focus-visible replacement', async () => {
    const ids = await ruleIds(component('className="outline-none focus-visible:outline-2"'), page);

    expect(ids).not.toContain('no-restricted-syntax');
  });

  it.each([
    "import { createPortal } from 'react-dom';\nexport const a = createPortal;\n",
    "import { createPortal as portal } from 'react-dom';\nexport const a = portal;\n",
  ])('forbids createPortal outside the design system', async (code) => {
    const messages = await lint(code, 'src/features/shop/x.ts');
    const restricted = messages.find((message) => message.ruleId === 'no-restricted-imports');

    expect(restricted?.message).toContain('src/design-system');
  });

  it('forbids ReactDOM.createPortal outside the design system', async () => {
    const code =
      "import * as ReactDOM from 'react-dom';\nexport const A = () => ReactDOM.createPortal(null, document.body);\n";

    expect(await ruleIds(code, 'src/features/shop/x.tsx')).toContain('no-restricted-syntax');
  });

  it('allows createPortal inside the design system', async () => {
    const ids = await ruleIds(
      "import { createPortal } from 'react-dom';\nexport const a = createPortal;\n",
      'src/design-system/components/x.ts',
    );

    expect(ids).not.toContain('no-restricted-imports');
  });

  it('keeps forbidding forwardRef inside the design system', async () => {
    const ids = await ruleIds(
      "import { forwardRef } from 'react';\nexport const a = forwardRef;\n",
      'src/design-system/components/x.ts',
    );

    expect(ids).toContain('no-restricted-imports');
  });

  it('requires alt text on images (jsx-a11y)', async () => {
    const ids = await ruleIds(
      'import Image from \'next/image\';\nexport const A = () => <Image src="/a.png" width={1} height={1} />;\n',
      page,
    );

    expect(ids).toContain('jsx-a11y/alt-text');
  });

  it.each(['aria-label="Close"', 'placeholder="Search"', 'title="Help"', 'alt="Logo"'])(
    'flags hard-coded user text in an attribute: %s',
    async (attributes) => {
      const messages = await lint(component(attributes), page);
      const restricted = messages.find((message) => message.ruleId === 'no-restricted-syntax');

      expect(restricted?.message).toContain('next-intl');
    },
  );

  it('allows a translated aria-label', async () => {
    const ids = await ruleIds(component("aria-label={t('close')}"), page);

    expect(ids).not.toContain('no-restricted-syntax');
  });

  it.each([
    'style={{ margin: "var(--tnt-primitive-space-4)" }}',
    'style={{ margin: `var(--tnt-primitive-space-4)` }}',
  ])('flags a primitive token in style: %s', async (attributes) => {
    const messages = await lint(component(attributes), page);
    const restricted = messages.find((message) => message.ruleId === 'no-restricted-syntax');

    expect(restricted?.message).toContain('Primitive tokens are private');
  });

  it('allows a semantic token in style', async () => {
    const ids = await ruleIds(component('style={{ margin: "var(--tnt-space-4)" }}'), page);

    expect(ids).not.toContain('no-restricted-syntax');
  });

  it('forbids the img element (next/image)', async () => {
    const ids = await ruleIds('export const A = () => <img src="/a.png" alt="a" />;\n', page);

    expect(ids).toContain('@next/next/no-img-element');
  });
});
