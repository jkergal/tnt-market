<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Project map

- Commands: `pnpm check` (format, lint, typecheck, knip, depcruise, shared, jscpd, traceability, standards, ratchet, unit tests) ends every task and runs on pre-push and in CI; `pnpm check:full` adds integration tests and the build; `pnpm db:worktree:init` creates the database of the current worktree.
- Code placement (enforced by depcruise and `pnpm check:shared`, details in `.cursor/rules/architecture.mdc`):
  - `src/core`: technical services, no business logic.
  - `src/design-system`: generic UI that does not know the domain.
  - `src/features/<x>`: one feature; features never import each other.
  - `src/features/shared`: business code used by at least 2 features.
  - `src/app`: routing and assembly only.
- Standards: `.standards/` (registry `index.yml`, meta-standard `how-to-follow-standards.md`). UI code follows `.standards/ui/design-system.md`, test code follows `.standards/testing/test-strategy.md`; `pnpm check:standards` verifies the registry and the `Applicable standards` section of every plan.
- Rules: `.cursor/rules/` (workflow, language, architecture). Lint errors carry their fix instruction.
- Feature workflow: Spec Kit (`.specify/`, specs in `specs/`), constitution in `.specify/memory/constitution.md`.
- Open follow-ups (deferred work, known debt): `.project/follow-up/open/`.
- Harness: Cursor hooks in `.cursor/hooks/`, CI in `.github/workflows/`. Thresholds are never lowered.
