import { describe, expect, it } from 'vitest';
import { formatMessages, REMEDIATION } from '../../.claude/hooks/remediation.mjs';

describe('formatMessages', () => {
  it('appends the remediation hint of a known rule', () => {
    const [line] = formatMessages([
      {
        line: 3,
        column: 5,
        message: 'Unexpected any.',
        ruleId: '@typescript-eslint/no-explicit-any',
        severity: 2,
      },
    ]);

    expect(line).toContain('3:5 Unexpected any.');
    expect(line).toContain('How to fix:');
  });

  it('keeps the bare message for a rule without a hint', () => {
    const [line] = formatMessages([
      { line: 1, column: 1, message: 'Odd thing.', ruleId: 'some/unknown-rule', severity: 2 },
    ]);

    expect(line).toBe('1:1 Odd thing. (some/unknown-rule)');
  });

  it('only reports errors', () => {
    const lines = formatMessages([
      { line: 1, column: 1, message: 'warn', ruleId: 'a', severity: 1 },
      { line: 2, column: 1, message: 'error', ruleId: 'b', severity: 2 },
    ]);

    expect(lines).toHaveLength(1);
  });

  it('has a hint for the rules that ship without a fix instruction', () => {
    for (const ruleId of [
      '@typescript-eslint/no-explicit-any',
      'vitest/expect-expect',
      'import/no-unresolved',
      'testing-library/prefer-screen-queries',
      'no-warning-comments',
    ]) {
      expect(REMEDIATION).toHaveProperty([ruleId]);
    }
  });
});
