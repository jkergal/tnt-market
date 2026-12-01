import { execSync } from 'node:child_process';
import { PostgreSqlContainer, type StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import pg from 'pg';
import { assertNoSchemaDrift } from './schema-drift';

const TEMPLATE_DB = 'tnt_template';

let container: StartedPostgreSqlContainer | undefined;

/**
 * Starts one Postgres 18 container, applies the migrations on a template database, and exposes
 * a per-worker clone through `provide`d values (see `test/integration/database.ts`).
 */
export default async function setup(project: {
  provide: (key: 'adminUrl' | 'templateDb', value: string) => void;
}) {
  container = await new PostgreSqlContainer('postgres:18.1-alpine').start();
  const adminUrl = container.getConnectionUri();

  const admin = new pg.Client({ connectionString: adminUrl });
  await admin.connect();
  await admin.query(`CREATE DATABASE ${TEMPLATE_DB}`);
  await admin.end();

  const templateUrl = new URL(adminUrl);
  templateUrl.pathname = `/${TEMPLATE_DB}`;
  execSync('pnpm exec prisma migrate deploy', {
    env: { ...process.env, DATABASE_URL: templateUrl.toString() },
    stdio: 'inherit',
  });

  // Done here rather than in a test: an open connection on the template would break its cloning.
  assertNoSchemaDrift(templateUrl.toString());

  project.provide('adminUrl', adminUrl);
  project.provide('templateDb', TEMPLATE_DB);

  return async () => {
    await container?.stop();
  };
}

declare module 'vitest' {
  export interface ProvidedContext {
    adminUrl: string;
    templateDb: string;
  }
}
