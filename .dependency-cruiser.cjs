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
        'The generated Prisma client may only be imported by src/core/db.ts. Import `db` from "@/core/db" instead (and generated types through a type-only import in the data layer if needed).',
      from: { pathNot: '^src/(core/db\\.ts|generated/)' },
      to: { path: '^src/generated/prisma' },
    },
    {
      name: 'design-system-is-leaf',
      severity: 'error',
      comment:
        'The design system must not depend on the application. Remove the import: pass data and labels through props, and keep src/design-system free of app, i18n, features and core imports.',
      from: { path: '^src/design-system/' },
      to: { path: '^src/', pathNot: '^src/design-system/' },
    },
    {
      name: 'feature-isolation',
      severity: 'error',
      comment:
        'A feature must not import another feature. Move the module that both features need to src/features/shared (business code) or src/design-system (generic UI), and import it from there.',
      from: { path: '^src/features/([^/]+)/' },
      to: { path: '^src/features/', pathNot: ['^src/features/$1/', '^src/features/shared/'] },
    },
    {
      name: 'shared-is-feature-agnostic',
      severity: 'error',
      comment:
        'src/features/shared must not import a feature or the app routes. Move the dependency into src/features/shared if it is really shared, or pass the value as a parameter.',
      from: { path: '^src/features/shared/' },
      to: { path: '^src/(features/(?!shared/)|app/)' },
    },
    {
      name: 'core-is-feature-agnostic',
      severity: 'error',
      comment:
        'src/core is technical code and must not import features or app routes. Remove the import: pass the value as a parameter, or move the business logic out of src/core.',
      from: { path: '^src/core/' },
      to: { path: '^src/(features|app)/' },
    },
    {
      name: 'shop-admin-isolation',
      severity: 'error',
      comment:
        'The shop and the back-office route groups must never import each other. Move the shared code to src/features/shared (or src/core if technical) and import it from both sides.',
      from: { path: '^src/app/\\[locale\\]/\\(shop\\)/' },
      to: { path: '^src/app/\\[locale\\]/\\(admin\\)/' },
    },
    {
      name: 'admin-shop-isolation',
      severity: 'error',
      comment:
        'The shop and the back-office route groups must never import each other. Move the shared code to src/features/shared (or src/core if technical) and import it from both sides.',
      from: { path: '^src/app/\\[locale\\]/\\(admin\\)/' },
      to: { path: '^src/app/\\[locale\\]/\\(shop\\)/' },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsConfig: { fileName: 'tsconfig.json' },
    exclude: { path: '^src/generated/.*/(internal|models)' },
  },
};
