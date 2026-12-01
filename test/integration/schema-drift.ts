import { spawnSync } from 'node:child_process';

type DiffRunner = (databaseUrl: string) => { status: number | null };

/** Runs `prisma migrate diff` between the migrated database and prisma/schema.prisma. */
function runPrismaDiff(databaseUrl: string): { status: number | null } {
  return spawnSync(
    'pnpm',
    [
      'exec',
      'prisma',
      'migrate',
      'diff',
      '--from-config-datasource',
      '--to-schema',
      'prisma/schema.prisma',
      '--exit-code',
    ],
    {
      env: { ...process.env, DATABASE_URL: databaseUrl },
      stdio: 'inherit',
      shell: true,
    },
  );
}

/**
 * Fails when applying the migrations does not produce the schema declared in prisma/schema.prisma.
 * Exit codes of `--exit-code`: 0 no difference, 1 error, 2 difference.
 */
export function assertNoSchemaDrift(
  databaseUrl: string,
  runDiff: DiffRunner = runPrismaDiff,
): void {
  const { status } = runDiff(databaseUrl);
  if (status === 2) {
    throw new Error('Schema changed without a migration: run `pnpm db:migrate`.');
  }
  if (status !== 0) {
    throw new Error('prisma migrate diff failed: see the Prisma output above.');
  }
}
