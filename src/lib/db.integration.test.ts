import { describe, expect, it } from 'vitest';
import { createWorkerDatabase } from '../../test/integration/database';
import { createDbClient } from './db';

describe('database client', () => {
  it('runs SELECT 1 through the Prisma client', async () => {
    const client = createDbClient(await createWorkerDatabase());

    const rows = await client.$queryRaw<{ one: number }[]>`SELECT 1 AS one`;

    expect(rows).toEqual([{ one: 1 }]);
    await client.$disconnect();
  });
});
