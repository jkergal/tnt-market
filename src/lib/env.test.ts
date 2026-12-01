import { describe, expect, it } from 'vitest';
import { parseEnv } from './env';

describe('parseEnv', () => {
  it('accepts a valid environment and applies defaults', () => {
    const env = parseEnv({ DATABASE_URL: 'postgresql://u:p@127.0.0.1:5432/db' });

    expect(env.NODE_ENV).toBe('development');
    expect(env.LOG_LEVEL).toBe('info');
    expect(env.DATABASE_URL).toBe('postgresql://u:p@127.0.0.1:5432/db');
  });

  it('refuses a missing DATABASE_URL', () => {
    expect(() => parseEnv({})).toThrow(/DATABASE_URL/);
  });

  it('refuses an invalid LOG_LEVEL', () => {
    expect(() =>
      parseEnv({ DATABASE_URL: 'postgresql://u:p@127.0.0.1:5432/db', LOG_LEVEL: 'loud' }),
    ).toThrow(/LOG_LEVEL/);
  });
});
