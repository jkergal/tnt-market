import { describe, expect, it } from 'vitest';
import {
  additionalContextOutput,
  blockStopOutput,
  commandOf,
  denyShellOutput,
  editedFileOf,
  mayBlockStop,
} from '../../.claude/hooks/hook-io.mjs';

describe('commandOf', () => {
  it('reads the command of a Claude Code PreToolUse input', () => {
    expect(commandOf({ tool_name: 'Bash', tool_input: { command: 'git status' } })).toBe(
      'git status',
    );
  });

  it('reads the command of a Cursor beforeShellExecution input', () => {
    expect(commandOf({ command: 'git push' })).toBe('git push');
  });

  it('returns an empty command when the input has none', () => {
    expect(commandOf({})).toBe('');
  });
});

describe('editedFileOf', () => {
  it('reads the file_path of a Claude Code Write or Edit input', () => {
    expect(editedFileOf({ tool_input: { file_path: 'src/core/env.ts' } })).toBe('src/core/env.ts');
  });

  it('reads the path of a Cursor Write input', () => {
    expect(editedFileOf({ tool_input: { path: 'src/core/db.ts' } })).toBe('src/core/db.ts');
  });

  it('returns undefined when the input names no file', () => {
    expect(editedFileOf({ tool_input: {} })).toBeUndefined();
  });
});

describe('denyShellOutput', () => {
  it('refuses the command in the PreToolUse format, which Cursor also reads', () => {
    expect(denyShellOutput('No bypass.')).toEqual({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: 'deny',
        permissionDecisionReason: 'No bypass.',
      },
    });
  });
});

describe('additionalContextOutput', () => {
  it('sends the text in the Claude Code field and in the Cursor field', () => {
    expect(additionalContextOutput('Fix the lint.')).toEqual({
      hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: 'Fix the lint.' },
      additional_context: 'Fix the lint.',
    });
  });
});

describe('blockStopOutput', () => {
  it('asks the agent to continue with the reason', () => {
    expect(blockStopOutput('Checks failed.')).toEqual({
      decision: 'block',
      reason: 'Checks failed.',
    });
  });
});

describe('mayBlockStop', () => {
  it('allows a first retry', () => {
    expect(mayBlockStop({})).toBe(true);
    expect(mayBlockStop({ stop_hook_active: false, loop_count: 0 })).toBe(true);
  });

  it('lets Claude Code stop after one retry', () => {
    expect(mayBlockStop({ stop_hook_active: true })).toBe(false);
  });

  it('lets Cursor stop after one retry, since it does not cap Claude hooks', () => {
    expect(mayBlockStop({ loop_count: 1 })).toBe(false);
  });
});
