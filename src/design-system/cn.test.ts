import { describe, expect, it } from 'vitest';
import { cn } from './cn';

describe('cn', () => {
  it('joins class names and drops falsy values', () => {
    expect(cn('flex', false, undefined, 'p-4')).toBe('flex p-4');
  });

  it('lets the last conflicting Tailwind class win', () => {
    expect(cn('p-2', 'p-4')).toBe('p-4');
  });
});
