<!--
Template — filled by mockup on consolidation. Copy this skeleton and
fill every section from the consolidated mockup HTML/CSS. This documents
component-level style/anatomy candidates for the project's real component
library and its class-composition conventions (see the project's
design-system ADRs, if any). This file never edits the component library
directly.
-->

# Design components extract — `<page-name>`

Source: `specs/mockup/<shop>/<page-name>/consolidated/<variant-slug>.html` (consolidated on
`<date>`). Screenshot: `<variant-slug>.png`. Companion tokens doc:
`design-tokens.md` (+ `design-tokens.json`).

**Status: proposal, not applied.** Every component below is a candidate
for the project component library or a Tier 3 component token. A human decides
what actually lands.

## 0. Existing component library coverage

<!-- Only fill if the project has a component library at consolidation time
(e.g. `src/design-system/components/`, `src/components/`, a shared UI package). If it
doesn't exist yet, write: "No component library implemented in this repo
yet — every component below is new." -->

| This mockup uses | Already covered by | Verdict |
|---|---|---|
| e.g. primary button, pill shape | existing `Button` component (`variant="primary"`) | Reuse — matches existing anatomy |
| e.g. stat card with icon + trend arrow | *(no equivalent)* | New — propose below |

## 1. Component inventory

One subsection per distinct component family identified in the mockup
(button, card, badge, input, dialog, select, label, or anything else).

### `<ComponentName>`

- **Maps to family**: the matching component in the project's existing
  library if there is one (Section 0), otherwise the closest common family
  (e.g. `Button` / `Input` / `Card` / `Badge` / `Dialog` / `Label` /
  `Select`) or **none — new family candidate**.
- **Variants observed** (visual, not necessarily named in the mockup's
  markup): e.g. primary / secondary / ghost; small / medium / large.
- **States observed**: default, hover, focus, disabled, error, loading —
  list only what's actually present in the mockup (static HTML rarely
  shows hover/focus; say "not represented" rather than guessing).
- **Anatomy** (sub-parts, in DOM order): e.g. icon slot → label → trailing
  chevron.
- **Tier 3 component tokens implied**: e.g. `--tnt-button-primary-bg`,
  `--tnt-card-border-radius`. List candidate names, referencing Tier 2
  semantics from `design-tokens.md`, never raw values directly.
- **Notes**: anything a component author needs to know that doesn't fit
  the fields above (e.g. "icon is inline SVG, 20x20, uses `currentColor`").

<!-- repeat the ### block per component family found -->

## 2. Responsive behavior

<!-- Per component family: what it does at each breakpoint of the mockup
(stacks, collapses, hides, changes size/density). Write "Not applicable —
desktop-only." when the mockup has no media queries. -->

| Component family | Base (mobile or desktop) | At breakpoint(s) |
|---|---|---|
| | | |

## 3. Class composition notes

<!-- Only relevant if the project uses a utility-class styling approach
(e.g. Tailwind, possibly with variant helpers such as cva()/cn()) and the
mockup's inline <style> rules give a signal on how classes would group by
category (layout / spacing / color-surface-shape / text / other / state /
breakpoint) once ported. Optional — skip with "Not applicable" if the
project doesn't use utility classes or the mockup's CSS is plain rules. -->

## 4. Open questions / gaps

<!-- Components or states the mockup doesn't cover but that the real
component would need to handle in the app (e.g. loading skeleton, empty
state, error boundary) — flag them here so the design-system work isn't
scoped solely to what a static snapshot happened to freeze. -->

-
