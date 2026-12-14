<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Project map

- Commands: `pnpm check` (format, lint, typecheck, knip, depcruise, shared, jscpd, traceability, standards, agents, ratchet, unit tests) ends every task and runs on pre-push and in CI; `pnpm check:full` adds integration tests and the build; `pnpm db:worktree:init` creates the database of the current worktree.
- Code placement (enforced by depcruise and `pnpm check:shared`, details in `.standards/architecture/code-placement.md`):
  - `src/core`: technical services, no business logic.
  - `src/design-system`: generic UI that does not know the domain.
  - `src/features/<x>`: one feature; features never import each other.
  - `src/features/shared`: business code used by at least 2 features.
  - `src/app`: routing and assembly only.
- Skills: `.claude/skills/` (single source, read by Cursor and Claude Code).
- Standards: `.standards/` (registry `index.yml`, meta-standard `how-to-follow-standards.md`). UI code follows `.standards/ui/design-system.md`, test code follows `.standards/testing/test-strategy.md`; `pnpm check:standards` verifies the registry and the `Applicable standards` section of every plan. Standards are loaded into both agents by rules generated from `.standards/index.yml` (`pnpm agents:sync`, never edit `std-*` by hand).
- Read restrictions: `.agentignore.yml` (generates `.cursorignore`, `.cursorindexingignore` and the `Read` deny rules of `.claude/settings.json`).
- Feature workflow: Spec Kit (`.specify/`, specs in `specs/`), constitution in `.specify/memory/constitution.md`.
- Open follow-ups (deferred work, known debt): `.project/follow-up/open/`.
- UI mockups: `specs/mockup/tnt/<screen>/consolidated/` is the visual source of truth for the screens of `.project/ux.md` (read-only); specify and plan read it.
- Harness: hooks in `.claude/settings.json` + `.claude/hooks/` (run by Cursor and Claude Code), CI in `.github/workflows/`. Thresholds are never lowered.

## Language

- Chat replies to the user: **French**.
- Non-versioned files and reports for the user: **French**. They live in `reports/` (git-ignored).
- Everything else is **English**, even when the request is written in French:
  - code, identifiers, code comments, logs, error messages
  - commit messages, branch names, PR titles and descriptions
  - Spec Kit artifacts (constitution, spec, plan, tasks, research, data model, contracts)
  - docs, ADRs, README, AGENTS.md, rules, skills
- When the user describes something in French, translate it into English in the artifacts.
- Exception: user-facing UI text follows the app's i18n setup (keys in English, values in French).

## Workflow

- Features follow Spec Kit: /speckit-specify, /speckit-clarify (structuring features only), /speckit-plan, /speckit-tasks, /speckit-analyze (structuring features only), /speckit-implement, then /speckit-converge until it reports `Converged`.
- Features are large and cohesive (target 8 to 12 for the MVP). Do not split into many tiny specs.
- Tests are written before code (TDD) and must fail first. A task is done only when the relevant test suite passes.
- Before claiming completion, run the verification skill. When debugging, use the systematic-debugging skill: find the root cause, no trial-and-error patches.
- Use the narrowest test command that covers the change (unit or integration subset), for example `pnpm vitest run --project unit <path>`; `vitest related <files>` is an option to run only the tests affected by a change. Use `pnpm check:full` when the task touches integration tests or the build.
- ESLint errors carry a fix instruction in their message: follow it instead of disabling the rule. A disable comment needs a rule name and a justification (`// eslint-disable-next-line rule -- reason`).
- Mutation testing (Stryker, `pnpm test:mutation`, weekly in CI and on demand) targets business code. The `thresholds.break` in `stryker.config.mjs` is raised by hand at the end of each feature and never lowered.
- Keep test output short (failures only).
- Never read or open raw bulk data files (see `.agentignore.yml`). Use the small fixtures in the repository.
- Models and cost: use a strong model for the constitution, specs (specify, clarify) and plans (Opus); use a cheaper model for `/speckit-implement` (Sonnet).
- One task per chat. Start a new chat per implementation batch.
- Superpowers skills are partially installed. Skills that are not present (writing-plans, executing-plans, subagent-driven-development, dispatching-parallel-agents, using-git-worktrees) must not be emulated: Spec Kit owns planning and execution.
- The brainstorming skill is only for the one-off UX phase. It ends by writing to `.project/ux.md` instead of invoking writing-plans, and skips the subagent builder check.
