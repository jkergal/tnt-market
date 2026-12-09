import { describe, expect, it } from 'vitest';
import { checkAgentConfig, planAgentConfig, toClaudeReadRule } from './check-agent-config';
import { indexYml, sources, memoryIo, identity, syncedFiles } from './check-agent-config.helpers';

describe('toClaudeReadRule', () => {
  it.each([
    ['data/raw/', 'Read(./data/raw/**)'],
    ['*.bulk.json', 'Read(./**/*.bulk.json)'],
    ['**/price_guide*.json', 'Read(./**/price_guide*.json)'],
    ['.env', 'Read(./.env)'],
    ['/build', 'Read(./build)'],
  ])('translates the gitignore pattern %s into %s', (pattern, rule) => {
    expect(toClaudeReadRule(pattern)).toBe(rule);
  });
});

describe('planAgentConfig: read restrictions', () => {
  it('generates .cursorignore from deny and .cursorindexingignore from search_only', async () => {
    const plan = await planAgentConfig(memoryIo(sources()), identity);
    const byPath = Object.fromEntries(plan.files.map((file) => [file.path, file.content]));

    expect(byPath['.cursorignore']).toBe(
      '# Generated from `.agentignore.yml` by `pnpm agents:sync`. Do not edit.\n' +
        '# Cursor does not read these files.\n' +
        'data/raw/\n*.bulk.json\n.env\n',
    );
    expect(byPath['.cursorindexingignore']).toBe(
      '# Generated from `.agentignore.yml` by `pnpm agents:sync`. Do not edit.\n' +
        '# Cursor does not search these files, but can still open them.\n' +
        '.scratch/\n',
    );
  });

  it('creates the Read deny rules of .claude/settings.json when the file does not exist', async () => {
    const plan = await planAgentConfig(memoryIo(sources()), identity);

    expect(JSON.parse(plan.settings?.content ?? '')).toEqual({
      permissions: {
        deny: ['Read(./data/raw/**)', 'Read(./**/*.bulk.json)', 'Read(./.env)'],
      },
    });
  });

  it('replaces only the Read rules and keeps the other settings', async () => {
    const settings = {
      hooks: { Stop: [] },
      permissions: { allow: ['Bash(ls)'], deny: ['Bash(rm -rf *)', 'Read(./old)'] },
    };
    const plan = await planAgentConfig(
      memoryIo({ ...sources(), '.claude/settings.json': JSON.stringify(settings) }),
      identity,
    );

    expect(JSON.parse(plan.settings?.content ?? '')).toEqual({
      hooks: { Stop: [] },
      permissions: {
        allow: ['Bash(ls)'],
        deny: ['Bash(rm -rf *)', 'Read(./data/raw/**)', 'Read(./**/*.bulk.json)', 'Read(./.env)'],
      },
    });
  });

  it('refuses a negated pattern, which a Claude deny rule cannot express', async () => {
    const plan = await planAgentConfig(
      memoryIo(sources('deny:\n  - .env*\n  - "!.env.example"\n')),
      identity,
    );

    expect(plan.errors).toEqual([expect.stringContaining('"!.env.example"')]);
    expect(plan.errors[0]).toContain('How to fix:');
  });

  it('reports a missing .agentignore.yml', async () => {
    const plan = await planAgentConfig(memoryIo({ '.standards/index.yml': indexYml }), identity);

    expect(plan.errors).toEqual([
      expect.stringContaining('.agentignore.yml is missing or not valid'),
    ]);
  });
});

describe('checkAgentConfig: read restrictions', () => {
  it('reports a line added by hand to .cursorindexingignore', async () => {
    const files = await syncedFiles(sources());
    files['.cursorindexingignore'] = `${files['.cursorindexingignore'] ?? ''}reports/\n`;

    expect(await checkAgentConfig(memoryIo(files), identity)).toEqual([
      expect.stringContaining(
        '.cursorindexingignore is missing or out of date. How to fix: edit `.agentignore.yml`, then run `pnpm agents:sync`.',
      ),
    ]);
  });

  it('reports a Read rule added by hand and a missing one', async () => {
    const files = await syncedFiles(sources());
    files['.claude/settings.json'] = JSON.stringify({
      permissions: { deny: ['Read(./data/raw/**)', 'Read(./**/*.bulk.json)', 'Read(./x)'] },
    });

    expect(await checkAgentConfig(memoryIo(files), identity)).toEqual([
      expect.stringContaining('.claude/settings.json has an extra Read deny rule: Read(./x)'),
      expect.stringContaining('.claude/settings.json lacks the Read deny rule: Read(./.env)'),
    ]);
  });

  it('leaves the other deny rules and settings free', async () => {
    const files = await syncedFiles(sources());
    const settings = JSON.parse(files['.claude/settings.json'] ?? '{}') as {
      permissions: { deny: string[] };
    };
    settings.permissions.deny.unshift('Bash(git push --force)');
    files['.claude/settings.json'] = JSON.stringify({ ...settings, model: 'opus' });

    expect(await checkAgentConfig(memoryIo(files), identity)).toEqual([]);
  });

  it('reports a .claude/settings.json that is not valid JSON', async () => {
    const files = await syncedFiles(sources());
    files['.claude/settings.json'] = '{ nope';

    expect(await checkAgentConfig(memoryIo(files), identity)).toEqual([
      expect.stringContaining('.claude/settings.json is not valid JSON'),
    ]);
  });
});
