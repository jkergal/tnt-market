---
name: standards-check
description: Reviews a code diff against the standards registered in .standards/index.yml and lists deviations from the rules that lint and tests cannot check. Use after /speckit-implement (after_implement hook), before opening a PR, or when asked to check standards conformance or review UI code against the design system standard.
---

# Standards check

Judges the current diff against the project standards. It covers the `[review]` rules: `[lint]`, `[test]` and `[check]` rules are already enforced by `pnpm check`.

## Steps

1. **Read the registry**: `.standards/index.yml` lists each standard with its `id`, `path` and glob `matchers`.
2. **Get the diff**: changed files of the feature, for example `git diff --name-only main...HEAD` plus `git status --short` for uncommitted work.
3. **Select the standards**: a standard applies when at least one changed file matches one of its `matchers`. Cross-check with the plan's `## Applicable standards` section; if the plan misses an applicable standard, report it.
4. **Read each selected standard** in full. Do not rely on memory of its rules.
5. **Review the diff** against every rule tagged `[review]`. Quote the rule and the offending line for each finding.
6. **Run `pnpm check:standards`** and report its errors. `matcher_gaps` lines are notices, not findings.

## Report

Write the report in French in chat, with this structure:

```text
Standards applied: <ids>
Violations (MUST): <file:line, rule quoted, how to fix>
Warnings (SHOULD): <file:line, rule quoted>
Not verifiable: <rules that need the running app or a missing file>
```

- Report only real deviations, with the evidence (file and line). No finding, no filler: write "No deviation".
- A rule tagged `[lint]` that the diff bypasses with `eslint-disable` needs a rule name, a reason and a follow-up; report any that lack one.
- Do not edit code during the check. Propose the fix and let the implementation task apply it.

## 7. Turn MUST violations into tasks

- For each MUST violation, append to the end of `specs/<feature>/tasks.md`, under a phase named "Standards conformance fixes" (create it if missing), one task per violation: `- [ ] TNNN [ui/design-system] Fix: <rule quoted> in <file:line>`. Continue the existing task numbering.
- SHOULD deviations stay in the report only: no task.
- The skill still never edits code. When tasks were added, `/speckit-implement` processes them, then the `after_implement` hook runs the check again.
