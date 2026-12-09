# Stock entry mockup — Ludo Trotter, "Green vault" (v1)

responsive: desktop+mobile (768px, 1024px) — inherited from `specs/mockup/tnt/stock-entry/consolidated/` (Tailwind default breakpoints).

design system: inherited from the TNT "Garnet vault" direction, recoloured. No new benchmark.

## What this is

An exact copy of `specs/mockup/tnt/stock-entry/consolidated/` (same six states, same markup, same layout, same typography, same components) with only the colours and the brand changed to match the Ludo Trotter shop. Same dark mood, green instead of garnet.

Variants: `mixed-batch`, `set-lock`, `not-found`, `unlocked`, `unlocked-center`, `resume-session` (same frozen states as the TNT ones). Card images are in `assets/`; `assets/logo.png` is the Ludo Trotter runner logo (background removed, cropped, 160px).

## Changes against the TNT consolidated mockup

- **Brand colour.** Garnet primitives renamed `--tnt-primitive-brand-*` and recoloured to green, taken from the logo (`#049e2b`):
  - `brand-950` `#0a2814` (lock chip surface), `brand-700` `#0b7a2e` (primary fill), `brand-600` `#096a27` (hover, darker), `brand-400` `#3fc866` (inner edge of the primary), `brand-300` `#5fe085` (accent text, nav marker, active field border).
  - Ivory text on the primary fill: about 5:1 (was 6.7 on garnet). Not recomputed with a tool, check before reuse.
- **Neutrals.** Warm brown-black swapped for a very slightly green-tinted black (`#0b0f0d` base, `#121815` panels) and cool off-white text (`#eef4ee`), same steps and roles.
- **Unchanged.** Status colours (coral error, amber warning, jade success), condition badges, foil gradient, spacing, radii, type. Error coral stays clearly distinct from the green brand; NM green (`#9fdc5a`) and success jade stay close to the brand, the code text and icons keep them readable.
- **Brand mark.** The top bar shows the full Ludo Trotter lockup (`assets/logo-full.png`, runner + wordmark, 1.875rem tall, leaving vertical margin in the 3rem bar) instead of logo + text; the tag next to it reads `TCG Back-office`. Page titles updated. `assets/logo.png` (runner only) is no longer used.
- Token names keep the `--tnt-` prefix so the file stays diffable against the TNT mockup.

## Simplified or faked

Same as the TNT mockup: sample prices and data, closed menus, no JS. No screenshots and no design-system extraction yet (these are generated at consolidation).

Disposable visual-iteration artifact, outside the spec-driven gates — no story needed, not a production reference.
