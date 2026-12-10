import { describe, expect, it } from 'vitest';
import {
  checkRatchet,
  findLoweredThresholds,
  findUnlabeledHarnessChanges,
  readThresholds,
  type Thresholds,
} from './check-harness-ratchet';

const vitestConfig = (thresholds: string) =>
  `export default defineConfig({\n  test: {\n    coverage: {\n      thresholds: { ${thresholds} },\n    },\n  },\n});\n`;
const strykerConfig = (thresholds: string) =>
  `const config = {\n  thresholds: { ${thresholds} },\n};\nexport default config;\n`;

const baseline: Thresholds = {
  coverage: { lines: 80, functions: 80, branches: 80, statements: 80 },
  mutationBreak: 60,
};

describe('readThresholds', () => {
  it('reads the coverage thresholds and the Stryker break', () => {
    const thresholds = readThresholds(
      vitestConfig('lines: 80, functions: 80, branches: 80, statements: 80'),
      strykerConfig('high: 90, low: 80, break: 60'),
    );

    expect(thresholds).toEqual(baseline);
  });

  it('reads a missing or null value as 0', () => {
    const thresholds = readThresholds(
      vitestConfig('lines: 80, functions: 80'),
      strykerConfig('high: 90, low: 80, break: null'),
    );

    expect(thresholds.coverage).toMatchObject({ branches: 0, statements: 0 });
    expect(thresholds.mutationBreak).toBe(0);
  });
});

describe('findLoweredThresholds', () => {
  it('accepts equal or raised thresholds', () => {
    const raised: Thresholds = { coverage: { ...baseline.coverage, lines: 85 }, mutationBreak: 65 };

    expect(findLoweredThresholds(baseline, raised)).toEqual([]);
  });

  it('reports a lowered coverage threshold with a fix instruction', () => {
    const lowered: Thresholds = { ...baseline, coverage: { ...baseline.coverage, branches: 70 } };

    const [message] = findLoweredThresholds(baseline, lowered);

    expect(message).toContain('coverage.branches went from 80 to 70');
    expect(message).toContain('How to fix');
    expect(message).toContain('see the Workflow section of AGENTS.md');
  });

  it('reports a lowered Stryker break', () => {
    expect(findLoweredThresholds(baseline, { ...baseline, mutationBreak: 50 })).toEqual([
      expect.stringContaining('mutation break went from 60 to 50'),
    ]);
  });
});

const files = (vitest: string, stryker: string) => (file: string) =>
  file === 'vitest.config.ts' ? vitest : stryker;

describe('checkRatchet', () => {
  const current = files(
    vitestConfig('lines: 80, functions: 80, branches: 80, statements: 80'),
    strykerConfig('break: 60'),
  );

  it('compares the base branch with the working tree', () => {
    const base = files(
      vitestConfig('lines: 90, functions: 80, branches: 80, statements: 80'),
      strykerConfig('break: 60'),
    );

    expect(checkRatchet({ readBase: base, readCurrent: current })).toEqual([
      expect.stringContaining('coverage.lines went from 90 to 80'),
    ]);
  });

  it('skips the comparison when the base branch has no config yet', () => {
    expect(checkRatchet({ readBase: () => undefined, readCurrent: current })).toEqual([]);
  });
});

describe('findUnlabeledHarnessChanges', () => {
  const harnessFiles = [
    'vitest.config.ts',
    'stryker.config.mjs',
    'knip.jsonc',
    'eslint.config.staged.mjs',
    '.dependency-cruiser.cjs',
    '.claude/hooks/full-check.mjs',
    '.claude/settings.json',
    '.github/workflows/ci.yml',
    '.husky/pre-push',
    'scripts/check-standards.ts',
    '.specify/extensions.yml',
    '.specify/templates/overrides/tasks-template.md',
  ];

  it.each(harnessFiles)('requires the harness-change label for %s', (file) => {
    const [message] = findUnlabeledHarnessChanges([file, 'src/core/env.ts'], []);

    expect(message).toContain(file);
    expect(message).toContain('harness-change');
  });

  it('accepts harness changes when the label is set', () => {
    expect(findUnlabeledHarnessChanges(harnessFiles, ['harness-change'])).toEqual([]);
  });

  it('does not require the label for .standards/ changes', () => {
    expect(
      findUnlabeledHarnessChanges(['.standards/index.yml', '.standards/ui/design-system.md'], []),
    ).toEqual([]);
  });

  it('does not require the label for skills or personal settings', () => {
    expect(
      findUnlabeledHarnessChanges(
        ['.claude/skills/create-pr/SKILL.md', '.claude/settings.local.json'],
        [],
      ),
    ).toEqual([]);
  });

  it('ignores pull requests that do not touch the harness', () => {
    expect(findUnlabeledHarnessChanges(['src/core/env.ts', 'README.md'], [])).toEqual([]);
  });
});
