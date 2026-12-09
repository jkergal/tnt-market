import { describe, expect, it } from 'vitest';
import {
  checkAgentConfig,
  expandBraces,
  planAgentConfig,
  renderStandardRules,
  standardSlug,
} from './check-agent-config';
import {
  indexYml,
  sources,
  memoryIo,
  identity,
  shout,
  syncedFiles,
} from './check-agent-config.helpers';

describe('standardSlug', () => {
  it('replaces the slashes of a standard id with dashes', () => {
    expect(standardSlug('testing/test-strategy')).toBe('testing-test-strategy');
    expect(standardSlug('how-to-follow-standards')).toBe('how-to-follow-standards');
  });
});

describe('expandBraces', () => {
  it('expands a brace group into one glob per alternative', () => {
    expect(expandBraces('src/**/*.test.{ts,tsx}')).toEqual([
      'src/**/*.test.ts',
      'src/**/*.test.tsx',
    ]);
  });

  it('leaves a glob without braces unchanged', () => {
    expect(expandBraces('src/**')).toEqual(['src/**']);
  });
});

describe('renderStandardRules', () => {
  const entry = {
    id: 'testing/test-strategy',
    path: '.standards/testing/test-strategy.md',
    matchers: ['src/**/*.test.{ts,tsx}', 'test/**/*.ts'],
    severity: 'must' as const,
    description: 'What to test: levels, fakes.',
  };

  it('renders a Cursor rule attached to the matchers, with braces expanded', () => {
    const [cursor] = renderStandardRules(entry);

    expect(cursor?.path).toBe('.cursor/rules/std-testing-test-strategy.mdc');
    expect(cursor?.content).toContain('description: "What to test: levels, fakes."\n');
    expect(cursor?.content).toContain('globs: src/**/*.test.ts,src/**/*.test.tsx,test/**/*.ts\n');
    expect(cursor?.content).toContain('alwaysApply: false\n');
  });

  it('renders a Claude rule scoped to the matchers', () => {
    const [, claude] = renderStandardRules(entry);

    expect(claude?.path).toBe('.claude/rules/std-testing-test-strategy.md');
    expect(claude?.content).toMatch(
      /^---\npaths:\n {2}- 'src\/\*\*\/\*\.test\.\{ts,tsx\}'\n {2}- 'test\/\*\*\/\*\.ts'\n---\n/,
    );
  });

  it('gives both rules the same body: a generated notice and the instruction to read the standard', () => {
    const bodies = renderStandardRules(entry).map((file) => file.content.split('---\n')[2]);

    expect(bodies[0]).toBe(bodies[1]);
    expect(bodies[0]).toContain(
      'Generated from `.standards/index.yml` by `pnpm agents:sync`. Do not edit.',
    );
    expect(bodies[0]).toContain(
      'Before creating or editing these files, read and apply `.standards/testing/test-strategy.md` (severity: must). What to test: levels, fakes.',
    );
  });
});

describe('checkAgentConfig: standard rules', () => {
  it('accepts a repository whose rules are up to date', async () => {
    const files = await syncedFiles(sources());

    expect(await checkAgentConfig(memoryIo(files), identity)).toEqual([]);
  });

  it('compares with the formatted output, ignoring line endings', async () => {
    const plan = await planAgentConfig(memoryIo(sources('deny: []\n')), shout);
    const files = {
      ...sources('deny: []\n'),
      ...Object.fromEntries(
        plan.files.map((file) => [file.path, file.content.replaceAll('\n', '\r\n')]),
      ),
    };

    expect(plan.files[0]?.content).toContain('GENERATED FROM');
    expect(await checkAgentConfig(memoryIo(files), shout)).toEqual([]);
  });

  it('reports a missing rule', async () => {
    const files = await syncedFiles(sources());
    delete files['.cursor/rules/std-testing-test-strategy.mdc'];
    delete files['.claude/rules/std-testing-test-strategy.md'];

    const messages = await checkAgentConfig(memoryIo(files), identity);

    expect(messages).toEqual([
      expect.stringContaining(
        '.cursor/rules/std-testing-test-strategy.mdc is missing or out of date',
      ),
      expect.stringContaining(
        '.claude/rules/std-testing-test-strategy.md is missing or out of date',
      ),
    ]);
    expect(messages[0]).toContain(
      'How to fix: edit `.standards/index.yml`, then run `pnpm agents:sync`.',
    );
  });

  it('reports a rule edited by hand', async () => {
    const files = await syncedFiles(sources());
    const rule = '.claude/rules/std-testing-test-strategy.md';
    files[rule] = `${files[rule] ?? ''}Also do this.\n`;

    expect(await checkAgentConfig(memoryIo(files), identity)).toEqual([
      expect.stringContaining(
        '.claude/rules/std-testing-test-strategy.md is missing or out of date',
      ),
    ]);
  });

  it('reports a rule whose matchers changed in the registry', async () => {
    const files = await syncedFiles(sources());
    files['.standards/index.yml'] = indexYml.replace("'test/**/*.ts'", "'test/**/*.tsx'");

    expect(await checkAgentConfig(memoryIo(files), identity)).toHaveLength(2);
  });

  it('reports an orphan std-* rule whose standard no longer exists', async () => {
    const files = await syncedFiles(sources());
    files['.cursor/rules/std-gone.mdc'] = 'old';
    files['.claude/rules/std-gone.md'] = 'old';

    const messages = await checkAgentConfig(memoryIo(files), identity);

    expect(messages).toEqual([
      expect.stringContaining('.cursor/rules/std-gone.mdc has no standard'),
      expect.stringContaining('.claude/rules/std-gone.md has no standard'),
    ]);
  });

  it('ignores hand-written rules that do not use the std- prefix', async () => {
    const files = await syncedFiles(sources());
    files['.cursor/rules/custom.mdc'] = 'mine';
    files['.claude/rules/custom.md'] = 'mine';

    expect(await checkAgentConfig(memoryIo(files), identity)).toEqual([]);
  });

  it('reports an invalid registry instead of generating rules', async () => {
    const files = await syncedFiles(sources());
    files['.standards/index.yml'] = 'standards: nope';

    const messages = await checkAgentConfig(memoryIo(files), identity);

    expect(messages).toEqual([expect.stringContaining('How to fix: run `pnpm check:standards`')]);
  });
});

describe('planAgentConfig', () => {
  it('lists the orphan std-* rules to remove', async () => {
    const files = await syncedFiles(sources());
    files['.cursor/rules/std-gone.mdc'] = 'old';

    const plan = await planAgentConfig(memoryIo(files), identity);

    expect(plan.remove).toEqual(['.cursor/rules/std-gone.mdc']);
  });
});

describe('checkAgentConfig: legacy Cursor locations', () => {
  it('reports a skill put back under .cursor/skills', async () => {
    const files = await syncedFiles(sources());
    files['.cursor/skills/x/SKILL.md'] = 'skill';

    expect(await checkAgentConfig(memoryIo(files), identity)).toEqual([
      expect.stringContaining(
        'Skills live in `.claude/skills/` (read by Cursor and Claude Code). How to fix: move',
      ),
    ]);
  });

  it('reports a .cursor/hooks.json, which would run every hook twice in Cursor', async () => {
    const files = await syncedFiles(sources());
    files['.cursor/hooks.json'] = '{}';

    expect(await checkAgentConfig(memoryIo(files), identity)).toEqual([
      expect.stringContaining('Hooks live in `.claude/settings.json`'),
    ]);
  });
});
