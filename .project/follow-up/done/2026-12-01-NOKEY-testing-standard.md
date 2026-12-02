---
origin: NOKEY
date: 2026-12-01
priority: medium
status: open
---

# Follow-up: Write the project testing standard

## Context

The harness checks (ESLint rules on tests, MSW, coverage, mutation testing, spec-to-test traceability) enforce part of the testing discipline, but no document states what to test at which level. The only written base is the "Testing" section of `.scratch/tech/design-system-archi.md` (git-ignored), which covers design system components only.

## What remains to be done

Write a versioned testing standard (location to be decided together with the standards folder of the `standards-speckit-wiring` follow-up) covering:

- **Levels**: business logic in unit tests; data access in integration tests with Testcontainers (never a mocked database); components with Testing Library queried by role and accessible name; end-to-end tests later (Playwright).
- **Mock policy**: mock only at system boundaries. No `vi.mock` / `vi.doMock` on internal modules, no `vi.stubGlobal('fetch')`. HTTP goes through MSW with `onUnhandledRequest: 'error'`. Time goes through Vitest fake timers. External dependencies sit behind an injected interface.
- **Scenario identifiers**: every acceptance scenario and edge case of a spec has an ID (`NNN-US1-AS1`, `NNN-EC1`); test names cite it so `check:traceability` can find it.
- **Coverage and mutation**: 80 % global and on new code, Stryker nightly, manual `break` threshold ratchet, triage rules for surviving mutants.
- Starting material: the "Testing" section of `.scratch/tech/design-system-archi.md`.

## Points of attention

- Write it after the harness lots 1 and 2 land, so the standard describes enforced reality.
- Once written, wire it into the constitution and the plan template (see `standards-speckit-wiring`).
