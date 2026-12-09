---
origin: NOKEY
date: 2026-11-30
priority: medium
status: open
---

# Follow-up: Finish wiring project standards into the Spec Kit workflow

## Context

Standards must reach the agent through files the Spec Kit skills already read, and be backed by automated checks. The standards folder is `.standards/` (registry `.standards/index.yml`, meta-standard `.standards/how-to-follow-standards.md`, first standard `.standards/ui/design-system.md`). Most of the wiring is done; only the points that cannot be completed yet remain open.

## What remains to be done

Done:

- [x] **Standard.** `.standards/ui/design-system.md`, with a verification mode (`[lint]`, `[test]`, `[check]`, `[review]`) on every rule.
- [x] **Registry and check.** `.standards/index.yml` and `pnpm check:standards` (index, paths, frontmatter, matchers, cross-references, `Applicable standards` section of every `plan.md`), run by `pnpm check`, pre-push and the CI `standards` job.
- [x] **Constitution.** v1.1.0: principle VII points to `.standards/ui/design-system.md` and `.standards/index.yml`, and standards apply to the files their matchers select.
- [x] **Plan template.** `.specify/templates/overrides/plan-template.md` adds the `Applicable standards` section.
- [x] **Tasks template.** `.specify/templates/overrides/tasks-template.md`: UI tasks cite the standard, and a final standards conformance task closes every feature.
- [x] **Agent rules.** `.cursor/rules/std-ui-design-system.mdc` and `.claude/rules/std-ui-design-system.md`, generated from the matchers of `.standards/index.yml` by `pnpm agents:sync`.
- [x] **Spec Kit hook.** `.specify/extensions.yml` registers `hooks.after_implement` (`optional: false`), which runs the `standards-check` skill (`.claude/skills/standards-check/SKILL.md`).
- [x] **Lint rules.** ESLint design system rules aligned with `design-system-archi.md`, plus `outline-none` and `createPortal` rules; `jsx-a11y` and `@next/next/no-img-element` were already enabled.
- [x] **Review.** `.cursor/BUGBOT.md` gives the standards to the Bugbot-style review.
- [x] **Testing standard**: `.standards/testing/test-strategy.md`, registered in `.standards/index.yml`, referenced by principle V of the constitution v2.1.0, loaded on test files by the generated `std-testing-test-strategy` rules and given to the review by `.cursor/BUGBOT.md` (follow-up `2026-12-01-NOKEY-testing-standard.md`, now done).

Still open:

- [ ] **Deferred design system tests**: tracked in `2026-12-02-NOKEY-design-system-deferred-tests.md` (token tests, registry test, per-component tests, `vitest-axe`, WCAG contrast).
- [ ] **First real run**: during the first feature, confirm that `/speckit-plan` fills `Applicable standards` from the override template and that `/speckit-implement` runs the `standards-check` hook. Fix the wording of the templates or the skill if it does not.
- [ ] **Bugbot activation**: confirm that the Bugbot-style review actually reads `.cursor/BUGBOT.md` (enable it in the review tool settings if needed).

## Points of attention

- A template override is a full copy. A Spec Kit upgrade neither overwrites it nor brings its improvements: compare `.specify/templates/overrides/plan-template.md` and `tasks-template.md` with the base templates at each upgrade.
- The overrides also deviate on purpose from the base templates on tests (mandatory, written first) and on the project structure (the real `src/` layout instead of the generic options).
- Only ESLint and `pnpm check:standards` make a standard mandatory; the template, skill, rule and Bugbot instructions only raise the chance that it is read.
- `eslint.config.mjs` and `.github/workflows/ci.yml` belong to the harness: the pull request needs the `harness-change` label.
