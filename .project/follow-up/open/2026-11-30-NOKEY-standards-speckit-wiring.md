---
origin: NOKEY
date: 2026-11-30
priority: medium
status: open
---

# Follow-up: Wire project standards into the Spec Kit workflow

## Context

The design system architecture is documented (`.scratch/tech/design-system-archi.md`), but nothing guarantees that agents follow it during the official Spec Kit flow. The Spec Kit skills read a fixed list of files: `/speckit-plan` reads the spec and `.specify/memory/constitution.md`; `/speckit-implement` requires `tasks.md` and `plan.md` and optionally reads the constitution, `research.md`, `data-model.md` and `contracts/`; `/speckit-analyze` flags any constitution MUST violation as CRITICAL. A standards folder outside those files is not on that list. The constitution is still the empty template. Cursor rules with globs load when matching files are touched, but they only inform the agent and do not enforce anything.

## What remains to be done

Standards must reach the agent through files the skills already read, and be backed by automated checks.

1. **Write the standard.** Turn the "Styling rules" and "Front-end engineering standards" sections of `design-system-archi.md` into `<standards-dir>/design-system.md`: intent, MUST / SHOULD / MAY rules, correct and forbidden examples, token reference table. Keep the architecture document as the rationale.
2. **Constitution.** Run `/speckit-constitution` using `.scratch/constitution-principles.md`, with a short principle stating that UI code follows `<standards-dir>/design-system.md` (and any future standard). Add a second short principle that freezes the stack: Next.js, strict TypeScript and pnpm, with a pointer to `technical-requirements.md` for the full list. Add a third short principle for the code structure (`src/core`, `src/design-system`, `src/features/<x>`, `src/features/shared`, `src/app`): features are isolated, and `src/features/shared` only holds code used by at least 2 features (enforced by depcruise and `pnpm check:shared`; see `.cursor/rules/architecture.mdc`). Principles only, no detailed rules.
3. **Plan template.** Add an "Applicable standards" section to `.specify/templates/plan-template.md` listing the standard paths relevant to the feature. `/speckit-implement` must read `plan.md`, so this is the strongest link. Before editing, check how `resolve-template.ps1` / `Resolve-TemplateContent` (in `.specify/scripts/powershell/common.ps1`) handles template overrides, so a Spec Kit upgrade does not overwrite the change.
4. **Tasks template.** UI tasks cite the standard; every feature ends with a "standards conformance" task.
5. **Cursor rule.** Add `.cursor/rules/ui-design-system.mdc`, glob-scoped to UI files (not `alwaysApply`), short, pointing to the standard.
6. **Spec Kit hook.** Register a hook in `.specify/extensions.yml` (`hooks.after_implement`, `optional: false`) that runs a project skill, for example `standards-check`, which reviews the diff against the applicable standards and lists deviations. `/speckit-plan` and `/speckit-implement` already read `hooks.*` from that file.
7. **Automated checks (the only real guarantee).** Implemented as ESLint rules, not a separate script (harness plan, lot 3): `eslint-plugin-better-tailwindcss` (`no-unregistered-classes` replaces the shadcn legacy names list, `no-restricted-classes`) plus `no-restricted-syntax` for hard-coded colors, `pointer-events-none` with `cursor-not-allowed`, and the other forbidden patterns. Exceptions use `eslint-disable-next-line ... -- reason`. They run through `pnpm check` (verification skill, pre-push, CI). Still to do here: design system token tests (every `var(--tnt-...)` declared in `tokens.css`, registry never exposes a primitive) once `src/design-system/` exists.
8. **Review.** Add the standards as custom instructions for the Bugbot-style review, for judgement rules lint cannot check (composition over configuration, no "AI look").

Decide the final location of the standards folder first (docs/ is currently empty by choice; `.scratch/` is git-ignored, so it cannot hold versioned standards). Order: 1, 2, 7 first (they unblock everything), then 3 to 6, then 8. Estimated effort: about half a day, excluding the lint and CI setup that depends on the application skeleton.

## Points of attention

- Spec Kit upgrades may overwrite customised templates; verify the override mechanism before step 3. The constitution and `extensions.yml` are designed to be customised.
- Steps 5, 6 and 8 improve the chance that standards are read; only step 7 prevents non-conforming code from being merged.
- Step 7 needs the application skeleton (`package.json`, lint config, CI) to exist.
