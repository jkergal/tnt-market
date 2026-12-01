import 'server-only';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@/generated/prisma/client';

/** Creates a Prisma client on the `pg` driver adapter. */
export function createDbClient(connectionString: string): PrismaClient {
  return new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
}

type GlobalWithDb = typeof globalThis & { tntDb?: PrismaClient };
const globalWithDb = globalThis as GlobalWithDb;

function getDb(): PrismaClient {
  // eslint-disable-next-line no-restricted-properties -- lazy read so `next build` works without DATABASE_URL, whereas importing `env` validates eagerly
  globalWithDb.tntDb ??= createDbClient(process.env.DATABASE_URL ?? '');
  return globalWithDb.tntDb;
}

/** Shared lazy client: the connection is only created on first use (build-safe, HMR-safe). */
export const db: PrismaClient = new Proxy({} as PrismaClient, {
  get: (target, property) => Reflect.get(getDb(), property) as unknown,
});
