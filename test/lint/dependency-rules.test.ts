import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { createRequire } from 'node:module';
import path from 'node:path';
import { cruise, type IConfiguration } from 'dependency-cruiser';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const config = createRequire(import.meta.url)('../../.dependency-cruiser.cjs') as IConfiguration;

let root: string;

beforeAll(() => {
  root = mkdtempSync(path.join(tmpdir(), 'depcruise-'));
});

afterAll(() => {
  rmSync(root, { recursive: true, force: true });
});

/** Writes a small source tree under a fresh folder and returns the rule names that were violated. */
async function violatedRules(files: Record<string, string>): Promise<string[]> {
  const baseDir = mkdtempSync(path.join(root, 'case-'));
  for (const [file, content] of Object.entries(files)) {
    const target = path.join(baseDir, file);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, content);
  }
  const result = await cruise(['src'], { baseDir, ruleSet: config, validate: true });
  if (typeof result.output === 'string') {
    throw new TypeError('Expected a structured cruise result');
  }
  return result.output.summary.violations.map((violation) => violation.rule.name);
}

const generatedClient = { 'src/generated/prisma/client.ts': 'export const PrismaClient = 1;\n' };

describe('architecture boundaries', { timeout: 30_000 }, () => {
  it('forbids circular dependencies', async () => {
    const rules = await violatedRules({
      'src/core/a.ts': "import { b } from './b';\nexport const a = b;\n",
      'src/core/b.ts': "import { a } from './a';\nexport const b = a;\n",
    });

    expect(rules).toContain('no-circular');
  });

  it('forbids importing the generated Prisma client outside src/core/db.ts', async () => {
    const rules = await violatedRules({
      ...generatedClient,
      'src/features/orders/repository.ts':
        "import { PrismaClient } from '../../generated/prisma/client';\nexport const c = PrismaClient;\n",
    });

    expect(rules).toContain('prisma-only-via-db');
  });

  it('allows src/core/db.ts to import the generated Prisma client', async () => {
    const rules = await violatedRules({
      ...generatedClient,
      'src/core/db.ts':
        "import { PrismaClient } from '../generated/prisma/client';\nexport const c = PrismaClient;\n",
    });

    expect(rules).not.toContain('prisma-only-via-db');
  });

  it('keeps the design system free of application imports', async () => {
    const rules = await violatedRules({
      'src/features/orders/total.ts': 'export const total = 1;\n',
      'src/design-system/components/button.ts':
        "import { total } from '../../features/orders/total';\nexport const button = total;\n",
    });

    expect(rules).toContain('design-system-is-leaf');
  });

  it('allows the design system to import itself', async () => {
    const rules = await violatedRules({
      'src/design-system/tokens.ts': 'export const token = 1;\n',
      'src/design-system/components/button.ts':
        "import { token } from '../tokens';\nexport const button = token;\n",
    });

    expect(rules).not.toContain('design-system-is-leaf');
  });

  it('forbids the shop and the back-office route groups from importing each other', async () => {
    const rules = await violatedRules({
      'src/app/[locale]/(admin)/stock.ts': 'export const stock = 1;\n',
      'src/app/[locale]/(shop)/cart.ts':
        "import { stock } from '../(admin)/stock';\nexport const cart = stock;\n",
    });

    expect(rules).toContain('shop-admin-isolation');
  });

  it('forbids the back-office route group from importing the shop one', async () => {
    const rules = await violatedRules({
      'src/app/[locale]/(shop)/cart.ts': 'export const cart = 1;\n',
      'src/app/[locale]/(admin)/stock.ts':
        "import { cart } from '../(shop)/cart';\nexport const stock = cart;\n",
    });

    expect(rules).toContain('admin-shop-isolation');
  });

  it('forbids a feature from importing another feature', async () => {
    const rules = await violatedRules({
      'src/features/admin/stock.ts': 'export const stock = 1;\n',
      'src/features/shop/cart.ts':
        "import { stock } from '../admin/stock';\nexport const cart = stock;\n",
    });

    expect(rules).toContain('feature-isolation');
  });

  it('allows a feature to import itself and the shared features code', async () => {
    const rules = await violatedRules({
      'src/features/shared/price.ts': 'export const price = 1;\n',
      'src/features/shop/total.ts': 'export const total = 1;\n',
      'src/features/shop/cart.ts':
        "import { price } from '../shared/price';\nimport { total } from './total';\nexport const cart = price + total;\n",
    });

    expect(rules).not.toContain('feature-isolation');
  });

  it('forbids shared features code from importing a feature', async () => {
    const rules = await violatedRules({
      'src/features/shop/cart.ts': 'export const cart = 1;\n',
      'src/features/shared/price.ts':
        "import { cart } from '../shop/cart';\nexport const price = cart;\n",
    });

    expect(rules).toContain('shared-is-feature-agnostic');
  });

  it('forbids shared features code from importing the app routes', async () => {
    const rules = await violatedRules({
      'src/app/[locale]/page.ts': 'export const page = 1;\n',
      'src/features/shared/price.ts':
        "import { page } from '../../app/[locale]/page';\nexport const price = page;\n",
    });

    expect(rules).toContain('shared-is-feature-agnostic');
  });

  it('forbids the core from importing features or app routes', async () => {
    const rules = await violatedRules({
      'src/features/shop/cart.ts': 'export const cart = 1;\n',
      'src/core/total.ts':
        "import { cart } from '../features/shop/cart';\nexport const t = cart;\n",
    });

    expect(rules).toContain('core-is-feature-agnostic');
  });

  it('allows a feature to import the core', async () => {
    const rules = await violatedRules({
      'src/core/clock.ts': 'export const now = 1;\n',
      'src/features/shop/cart.ts':
        "import { now } from '../../core/clock';\nexport const c = now;\n",
    });

    expect(rules).toEqual([]);
  });
});
