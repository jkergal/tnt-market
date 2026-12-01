---
origin: NOKEY
date: 2026-12-01
priority: low
status: open
---

# Follow-up: Revisit deferred harness checks

## Context

The harness engineering plan (lots 0 to 5) deliberately leaves out several deterministic checks to keep the first iteration focused and cheap. Each one has a trigger that tells when it becomes worth adding.

## What remains to be done

| Deferred item | Trigger to implement it |
|---|---|
| `eslint-plugin-boundaries` (layer rules app / features / lib) | The feature architecture and layers are fixed and `dependency-cruiser` feedback is too slow for the edit hook |
| `vitest related` in the Cursor end-of-turn hook | Agents regularly finish turns with broken tests despite the TDD rule |
| `sonarjs/cognitive-complexity` | Native complexity rules miss hard-to-read code in reviews |
| Mutation testing on the PR diff | Nightly Stryker runs are too slow or too late to catch weak tests |
| Filter the `jscpd` report on the diff | Pre-existing duplicates block unrelated work |
| Playwright + `@axe-core/playwright` | The first real UI screens exist |
| `size-limit` bundle budget | The first real UI screens exist |
| Internal link check of docs (e.g. `lychee --offline`) | `docs/` and the standards folder are populated |
| Design system token tests (every `var(--tnt-...)` is declared in `tokens.css`, registry never exposes a primitive) | `src/design-system/` exists |

## Points of attention

- Do not add several at once: one PR per item, each with a message that tells the agent how to fix a violation.
