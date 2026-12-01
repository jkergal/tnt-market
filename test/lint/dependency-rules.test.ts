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
      'src/lib/a.ts': "import { b } from './b';\nexport const a = b;\n",
      'src/lib/b.ts': "import { a } from './a';\nexport const b = a;\n",
    });

    expect(rules).toContain('no-circular');
  });

  it('forbids importing the generated Prisma client outside src/lib/db.ts', async () => {
    const rules = await violatedRules({
      ...generatedClient,
      'src/features/orders/repository.ts':
        "import { PrismaClient } from '../../generated/prisma/client';\nexport const c = PrismaClient;\n",
    });

    expect(rules).toContain('prisma-only-via-db');
  });

  it('allows src/lib/db.ts to import the generated Prisma client', async () => {
    const rules = await violatedRules({
      ...generatedClient,
      'src/lib/db.ts':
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

  it('forbids the shop and the back-office from importing each other', async () => {
    const rules = await violatedRules({
      'src/features/admin/stock.ts': 'export const stock = 1;\n',
      'src/features/shop/cart.ts':
        "import { stock } from '../admin/stock';\nexport const cart = stock;\n",
    });

    expect(rules).toContain('shop-admin-isolation');
  });
});
