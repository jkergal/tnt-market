import { describe, expect, it } from 'vitest';
import { isAgentConfigSource } from '../../.claude/hooks/agent-config-sources.mjs';

const root = String.raw`C:\repo`;

describe('isAgentConfigSource', () => {
  it.each([
    '.standards/index.yml',
    '.standards/testing/test-strategy.md',
    String.raw`C:\repo\.standards\ui\design-system.md`,
    '.agentignore.yml',
    String.raw`C:\repo\.agentignore.yml`,
    '/home/me/repo/.agentignore.yml',
  ])('asks for a sync after an edit of %s', (file) => {
    const projectRoot = file.startsWith('/home') ? '/home/me/repo' : root;

    expect(isAgentConfigSource(file, projectRoot)).toBe(true);
  });

  it.each([
    'src/core/env.ts',
    '.cursorignore',
    '.claude/rules/std-ui-design-system.md',
    'docs/.standards/notes.md',
    String.raw`C:\elsewhere\.standards\index.yml`,
  ])('does not ask for a sync after an edit of %s', (file) => {
    expect(isAgentConfigSource(file, root)).toBe(false);
  });
});
