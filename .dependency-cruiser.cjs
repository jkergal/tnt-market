/**
 * Architecture boundaries, checked by `pnpm depcruise` (pre-push and CI).
 * Each `comment` is written as a fix instruction: it is what the agent reads when a rule fails.
 *
 * @type {import('dependency-cruiser').IConfiguration}
 */
module.exports = {
  forbidden: [
    {
      name: 'no-circular',
      severity: 'error',
      comment:
        'Circular dependency. Extract the shared code into a third module that both sides import, or invert one dependency (pass the value as a parameter).',
      from: {},
      to: { circular: true },
    },
    {
      name: 'prisma-only-via-db',
      severity: 'error',
      comment:
        'The generated Prisma client may only be imported by src/lib/db.ts. Import `db` from "@/lib/db" instead (and generated types through a type-only import in the data layer if needed).',
      from: { pathNot: '^src/(lib/db\\.ts|generated/)' },
      to: { path: '^src/generated/prisma' },
    },
    {
      name: 'design-system-is-leaf',
      severity: 'error',
      comment:
        'The design system must not depend on the application. Remove the import: pass data and labels through props, and keep src/design-system free of app, i18n, features and lib imports.',
      from: { path: '^src/design-system/' },
      to: { path: '^src/', pathNot: '^src/design-system/' },
    },
    {
      name: 'shop-admin-isolation',
      severity: 'error',
      comment:
        'The shop and the back-office must never import each other. Move the shared code to src/lib or src/features/shared and import it from both sides.',
      from: { path: '^src/(features/shop|app/\\[locale\\]/\\(shop\\))/' },
      to: { path: '^src/(features/admin|app/\\[locale\\]/\\(admin\\))/' },
    },
    {
      name: 'admin-shop-isolation',
      severity: 'error',
      comment:
        'The shop and the back-office must never import each other. Move the shared code to src/lib or src/features/shared and import it from both sides.',
      from: { path: '^src/(features/admin|app/\\[locale\\]/\\(admin\\))/' },
      to: { path: '^src/(features/shop|app/\\[locale\\]/\\(shop\\))/' },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsConfig: { fileName: 'tsconfig.json' },
    exclude: { path: '^src/generated/.*/(internal|models)' },
  },
};
