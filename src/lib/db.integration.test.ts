import { describe, expect, it } from 'vitest';
import { createWorkerDatabase } from '../../test/integration/database';
import { createDbClient, db } from './db';

describe('database client', () => {
  it('runs SELECT 1 through the Prisma client', async () => {
    const client = createDbClient(await createWorkerDatabase());

    const rows = await client.$queryRaw<{ one: number }[]>`SELECT 1 AS one`;

    expect(rows).toEqual([{ one: 1 }]);
    await client.$disconnect();
  });

  it('creates the shared client lazily from DATABASE_URL on first use', async () => {
    process.env.DATABASE_URL = await createWorkerDatabase();

    const rows = await db.$queryRaw<{ one: number }[]>`SELECT 1 AS one`;

    expect(rows).toEqual([{ one: 1 }]);
    await db.$disconnect();
  });
});
