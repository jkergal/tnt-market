import { describe, expect, it } from 'vitest';
import { logger } from './logger';

describe('logger', () => {
  it('exposes the level configured through the validated environment', () => {
    expect(logger.level).toBe('info');
  });

  it('provides the standard pino log methods', () => {
    expect(typeof logger.info).toBe('function');
    expect(typeof logger.error).toBe('function');
  });
});
