import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  checkShared,
  featureOf,
  findFalselyShared,
  formatViolation,
  type ModuleNode,
} from './check-shared';

const shared = (name: string) => `src/features/shared/${name}.ts`;

describe('featureOf', () => {
  it('001-SHARED-1: maps feature folders and route groups to a feature name', () => {
    expect(featureOf('src/features/shop/cart.ts')).toBe('shop');
    expect(featureOf('src/app/[locale]/(admin)/stock/page.tsx')).toBe('admin');
  });

  it('001-SHARED-2: ignores shared code and everything else', () => {
    expect(featureOf(shared('price'))).toBeUndefined();
    expect(featureOf('src/core/env.ts')).toBeUndefined();
    expect(featureOf('src/app/[locale]/page.tsx')).toBeUndefined();
  });
});

describe('findFalselyShared', () => {
  it('001-SHARED-3: flags a shared file used by a single feature', () => {
    const modules: ModuleNode[] = [
      { source: 'src/features/shop/cart.ts', dependencies: [shared('price')] },
      { source: shared('price'), dependencies: [] },
    ];

    expect(findFalselyShared(modules)).toEqual([{ file: shared('price'), consumers: ['shop'] }]);
  });

  it('001-SHARED-4: flags a shared file that nobody uses', () => {
    const modules: ModuleNode[] = [{ source: shared('price'), dependencies: [] }];

    expect(findFalselyShared(modules)).toEqual([{ file: shared('price'), consumers: [] }]);
  });

  it('001-SHARED-5: accepts a shared file used by two features', () => {
    const modules: ModuleNode[] = [
      { source: 'src/features/shop/cart.ts', dependencies: [shared('price')] },
      { source: 'src/features/admin/stock.ts', dependencies: [shared('price')] },
      { source: shared('price'), dependencies: [] },
    ];

    expect(findFalselyShared(modules)).toEqual([]);
  });

  it('001-SHARED-6: counts a route group as a consumer of its feature', () => {
    const modules: ModuleNode[] = [
      { source: 'src/features/shop/cart.ts', dependencies: [shared('price')] },
      { source: 'src/app/[locale]/(admin)/page.tsx', dependencies: [shared('price')] },
      { source: shared('price'), dependencies: [] },
    ];

    expect(findFalselyShared(modules)).toEqual([]);
  });

  it('001-SHARED-7: follows consumers through other shared files', () => {
    const modules: ModuleNode[] = [
      { source: 'src/features/shop/cart.ts', dependencies: [shared('format')] },
      { source: 'src/features/admin/stock.ts', dependencies: [shared('price')] },
      { source: shared('format'), dependencies: [shared('price')] },
      { source: shared('price'), dependencies: [] },
    ];

    // `price` has two consumers (shop through `format`, admin directly); `format` only has shop.
    expect(findFalselyShared(modules)).toEqual([{ file: shared('format'), consumers: ['shop'] }]);
  });

  it('001-SHARED-8: terminates on a cycle between shared files', () => {
    const modules: ModuleNode[] = [
      { source: 'src/features/shop/cart.ts', dependencies: [shared('a')] },
      { source: shared('a'), dependencies: [shared('b')] },
      { source: shared('b'), dependencies: [shared('a')] },
    ];

    expect(findFalselyShared(modules).map((violation) => violation.file)).toEqual([
      shared('a'),
      shared('b'),
    ]);
  });

  it('001-SHARED-9: does not count test files as consumers', () => {
    const modules: ModuleNode[] = [
      { source: 'src/features/shop/cart.ts', dependencies: [shared('price')] },
      { source: 'src/features/admin/stock.test.ts', dependencies: [shared('price')] },
      { source: shared('price'), dependencies: [] },
      { source: shared('price.test'), dependencies: [shared('price')] },
    ];

    expect(findFalselyShared(modules)).toEqual([{ file: shared('price'), consumers: ['shop'] }]);
  });
});

describe('formatViolation', () => {
  it('001-SHARED-10: tells where to move a file used by one feature', () => {
    const message = formatViolation({ file: shared('price'), consumers: ['shop'] });

    expect(message).toContain('only used by "shop"');
    expect(message).toContain('move it to src/features/shop');
  });

  it('001-SHARED-11: tells to delete or move a file used by nobody', () => {
    const message = formatViolation({ file: shared('price'), consumers: [] });

    expect(message).toContain('not used by any feature');
  });
});

describe('checkShared', () => {
  const roots: string[] = [];

  afterEach(() => {
    for (const root of roots.splice(0)) fs.rmSync(root, { recursive: true, force: true });
  });

  function project(files: Record<string, string>): string {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'check-shared-'));
    roots.push(root);
    const tsconfig = { compilerOptions: { baseUrl: '.', paths: { '@/*': ['./src/*'] } } };
    for (const [file, content] of Object.entries({
      'tsconfig.json': JSON.stringify(tsconfig),
      ...files,
    })) {
      fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
      fs.writeFileSync(path.join(root, file), content);
    }
    return root;
  }

  it('001-SHARED-12: resolves the "@/" alias and reports a file used by one feature', async () => {
    const root = project({
      'src/features/shared/price.ts': 'export const price = 1;\n',
      'src/features/shop/cart.ts':
        "import { price } from '@/features/shared/price';\nexport const c = price;\n",
    });

    const messages = await checkShared(root);

    expect(messages).toHaveLength(1);
    expect(messages[0]).toContain('src/features/shared/price.ts');
  });

  it('001-SHARED-13: reports nothing when every shared file is used by two features', async () => {
    const root = project({
      'src/features/shared/price.ts': 'export const price = 1;\n',
      'src/features/shop/cart.ts':
        "import { price } from '@/features/shared/price';\nexport const c = price;\n",
      'src/features/admin/stock.ts':
        "import { price } from '../shared/price';\nexport const s = price;\n",
    });

    expect(await checkShared(root)).toEqual([]);
  });

  it('001-SHARED-14: reports nothing when there is no src folder', async () => {
    expect(
      await checkShared(fs.mkdtempSync(path.join(os.tmpdir(), 'check-shared-empty-'))),
    ).toEqual([]);
  });
});
