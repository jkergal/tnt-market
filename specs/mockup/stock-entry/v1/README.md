# Stock entry mockup — v1 (reopened from consolidated)

Reopened from `consolidated/` (garnet vault direction) to fix the open points listed in its design-token extract. `consolidated/` is unchanged and still holds the previous state, screenshots and extraction docs; re-run `/ui-mockup consolidate stock-entry v1` to replace it with this version.

responsive: desktop+mobile (768px, 1024px) — Tailwind default breakpoints (`md`, `lg`), the project defines no custom breakpoint yet.

design system: benchmarked (see `consolidated/README.md` for sources).

## Variants

Same six variants as `consolidated/`: `mixed-batch`, `set-lock`, `not-found`, `unlocked`, `unlocked-center`, `resume-session`.

## What changed

- **Spacing back on the 4px grid.** Badge, key cap, count and set code inline padding (0.3 / 0.35 / 0.375 / 0.4rem) → `0.25rem`; badge and caption gaps (0.3rem, 0.1rem) → `0.25rem`; session line row gap (0.2rem) → `0.25rem`; `.se-code` padding → `0 0.5rem`; `+ Ajouter` trigger gap → `0.25rem`. Badges are about 2px narrower each; the fixed `min-width` of set codes is unchanged.
- **One marker thickness.** The "Dernier ajout" banner marker uses `var(--tnt-line-marker-width)` (2px) like the session lines (was a hard-coded 3px).
- **Success and NM no longer share a colour.** New primitive `--tnt-primitive-green-300` (`#9fdc5a`) for `--tnt-color-condition-nm`; `status-success` keeps jade `#6ccb8f`. Trade-off: NM green is now close to EX lime (`#b7cf5a`); the code text on every badge keeps them distinguishable, but a later pass may want a larger hue gap.
- **`resume-session.html` CSS synced.** It had no session line in its markup, only a stale copy of the line CSS (no thumbnail column). Its style block is now identical to the other variants, so a future line there inherits the thumbnail layout.

## Simplified or faked

Same as `consolidated/`. Contrast ratios for the new NM green were not recomputed (text on badges is primary ivory; the dot is redundant with the code).

Disposable visual-iteration artifact, outside the spec-driven gates — no story needed, not a production reference.
