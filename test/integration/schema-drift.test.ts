import { describe, expect, it } from 'vitest';
import { assertNoSchemaDrift } from './schema-drift';

describe('assertNoSchemaDrift', () => {
  it('passes when prisma migrate diff reports no difference (exit code 0)', () => {
    expect(() => {
      assertNoSchemaDrift('postgresql://x', () => ({ status: 0 }));
    }).not.toThrow();
  });

  it('fails with a fix instruction when the schema changed without a migration (exit code 2)', () => {
    expect(() => {
      assertNoSchemaDrift('postgresql://x', () => ({ status: 2 }));
    }).toThrow('Schema changed without a migration: run `pnpm db:migrate`');
  });

  it('fails with the Prisma error when the diff itself breaks (exit code 1)', () => {
    expect(() => {
      assertNoSchemaDrift('postgresql://x', () => ({ status: 1 }));
    }).toThrow('prisma migrate diff failed');
  });

  it('passes the database url to the Prisma CLI through DATABASE_URL', () => {
    let received: string | undefined;

    assertNoSchemaDrift('postgresql://target', (databaseUrl) => {
      received = databaseUrl;
      return { status: 0 };
    });

    expect(received).toBe('postgresql://target');
  });
});
