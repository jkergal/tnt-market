// The URL lives here for the Prisma CLI (migrate, generate, studio).
// Runtime connections use @prisma/adapter-pg in src/core/db.ts.
import { config } from 'dotenv';
import { defineConfig } from 'prisma/config';

// Load .env.local for local development; CI and tests inject DATABASE_URL directly.
config({ path: '.env.local', override: false, quiet: true });

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: {
    ...(process.env.DATABASE_URL !== undefined && { url: process.env.DATABASE_URL }),
  },
});
