# TNT Market Constitution

## Core Principles

### I. English Everywhere
All project artifacts and code are written in English. UI strings go through i18n with English keys and French and English values.

### II. Single Application and Code Structure
One application hosts the customer space and the back-office under a protected `/admin` area, and the domain logic is shared.
- Code lives in `src/core` (technical services, no business logic), `src/design-system` (generic UI that does not know the domain), `src/features/<x>` (one feature), `src/features/shared` (business code) and `src/app` (routing and assembly only).
- Features MUST NOT import each other. `src/features/shared` MUST only hold code used by at least 2 features.
- The route groups `(storefront)` and `(admin)` count as separate features, so customer UI and admin UI MUST NOT import each other. Route-level code splitting MUST ensure customers never download admin code.

### III. Frozen Stack
The stack is Next.js (App Router), strict TypeScript, pnpm, Tailwind CSS, Radix UI primitives with CVA, PostgreSQL in Docker with Prisma, Better Auth, next-intl and Vitest. Search MUST run on PostgreSQL only (`unaccent`, `pg_trgm`, full-text) for the MVP, with no separate search engine. Changing the stack requires a constitution amendment.

### IV. Security
- Every admin route, endpoint and action MUST check the required role server-side through one central guard, and new admin routes MUST be closed until explicitly opened. There are three roles: `customer`, `staff` and `admin`. Configuring business rules (pricing rules) is reserved to `admin`.
- Every admin action MUST have an integration test proving that anonymous and customer users get a 403, and that staff users get a 403 when the action is reserved to `admin`.
- Authentication MUST use a proven library, never custom password or session code. Two-factor authentication and login rate limiting are out of the MVP.
- All inputs MUST be validated server-side with schemas. The server MUST recompute prices and totals and never trust the client.
- Cookies MUST be secure, with CSRF protection.
- Changes to stock lines (quantity, attributes, removal) and to their price MUST be recorded in an audit log with the author, the date, the value before and the value after.
- Dependencies MUST be audited in CI.

### V. Test-First (NON-NEGOTIABLE)
- Tests MUST be written first and fail before implementation.
- Business logic MUST have unit tests. Database access, APIs and scheduled jobs MUST have integration tests against a real database (Testcontainers).
- Only external boundaries are mocked (MSW for HTTP, injected interfaces for other services). Internal modules and the database MUST NOT be mocked.
- External data is replaced by small versioned fixtures.
- Test names MUST cite the acceptance scenario they cover (`NNN-USx-ASy`).
- The full suite (unit and integration) MUST run in CI on every pull request and on every push to `main`.
- E2E tests come later as their own feature. Until then, key UI elements MUST carry stable `data-testid` attributes.
- Test code MUST follow `.standards/testing/test-strategy.md`, registered in `.standards/index.yml`.

### VI. Acceptance Criteria
Every spec MUST express requirements as Given / When / Then scenarios, which become integration tests. Every spec MUST also include UX criteria (keyboard accessibility, loading, empty and error states), its own measurable performance targets and, for admin features, an access-control criterion.

### VII. UI and UX
- The design system is built in-house: three-tier design tokens (primitive, semantic, component) exposed as CSS variables, components built on headless Radix UI primitives, styled with Tailwind CSS, with variants declared through CVA. Components MUST NOT use raw values (colors, spacing, sizes).
- UI code MUST follow `.standards/ui/design-system.md`, registered in `.standards/index.yml`.
- The customer space is spacious and visual. The back-office is dense and mouse-first: every action has a visible control reachable in one click, with large targets where the eye already is. The keyboard is a first-class accelerator (command palette, shortcuts shown next to their controls), never the only path. Batch entry remembers the last values, feedback is immediate, and undo replaces blocking confirmations.

### VIII. Strict Typing
TypeScript MUST run in strict mode with no `any`. Every external input MUST be parsed with a schema, and database access MUST be typed. Type check and lint MUST block the merge.

### IX. Simplicity
No premature abstraction. Support for multiple trading card games only requires a `game` field and a generic product model at this stage.

## Governance

This constitution supersedes other practices. Amendments go through a pull request and bump the version: MAJOR for removed or redefined principles, MINOR for a new or materially expanded principle, PATCH for clarifications. Compliance is checked in review and by `/speckit-analyze`, where a MUST violation is CRITICAL. Complexity beyond these principles MUST be justified in the plan.

Standards registered in `.standards/index.yml` apply to the files their matchers select, at the severity they declare. Every plan MUST list the applicable standards, and a violation of a MUST rule of a standard is CRITICAL for `/speckit-analyze`.

**Version**: 2.1.0 | **Ratified**: 2026-12-01 | **Last Amended**: 2026-12-03
