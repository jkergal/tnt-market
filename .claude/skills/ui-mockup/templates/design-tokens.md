<!--
Template — filled by mockup on consolidation. Do not hand-author from
scratch; copy this skeleton and fill every section from the consolidated
mockup HTML/CSS. Delete a section only if genuinely empty (say so, don't
just omit it). Values here are PROPOSALS for the real design system
(tiered CSS custom-property architecture: primitive -> semantic ->
component; see the project's design-system ADRs, if any) —
this file never edits the project's token files directly.
-->

# Design tokens extract — `<page-name>`

Source: `specs/mockup/<shop>/<page-name>/consolidated/<variant-slug>.html` (consolidated on
`<date>`). Screenshot: `<variant-slug>.png`.

**Status: proposal, not applied.** Every value below is a candidate token
name/value for the project token files. A human decides what actually lands —
this document does not modify the real design system.

## 0. Existing design system coverage

<!-- Only fill if a token file and/or a component library exist at
consolidation time. If neither exists yet, write: "No design system
implemented in this repo yet — every token/value below is new." -->

| This mockup uses | Already covered by | Verdict |
|---|---|---|
| e.g. `#1a1a1a` background | `--tnt-primitive-color-charcoal-950` (project token file) | Reuse — do not add a new primitive |
| e.g. `18px` card radius | *(nothing found)* | New — propose below |

## 1. Color

Every distinct color value found in the mockup's `<style>` block, grouped by
apparent role. One row per distinct value, not per usage site.

| Value (hex/rgb) | Role observed in mockup | Proposed Tier 1 primitive | Proposed Tier 2 semantic |
|---|---|---|---|
| `#...` | e.g. page background | `--tnt-primitive-color-{name}-{scale}` | `--tnt-color-bg-base` |
| `#...` | e.g. primary CTA fill | `--tnt-primitive-color-{name}-{scale}` | `--tnt-color-accent` |

State colors (success/error/warning/info), if present in the mockup:

| Value | State | Proposed semantic |
|---|---|---|
| | | `--tnt-color-{state}-{bg\|text\|border}` |

## 2. Typography

Font families (from `<link>` Google Fonts tags or `font-family` declarations):

| Family | Used for (role) | Weight(s) seen |
|---|---|---|

Type scale — every distinct `font-size`/`line-height`/`font-weight`/
`letter-spacing` combination, grouped by text role (H1, H2, body, caption,
label, button text, ...):

| Role | font-size | line-height | weight | letter-spacing | Proposed token |
|---|---|---|---|---|---|
| | | | | | `--tnt-font-{role}-*` |

## 3. Spacing

Every distinct padding/margin/gap value found, in ascending order:

| Value | Where observed | Proposed primitive |
|---|---|---|
| | | `--tnt-primitive-space-{n}` |

## 4. Radius, border, shadow

| Value | Property | Where observed | Proposed token |
|---|---|---|---|
| | radius | | `--tnt-primitive-radius-{size}` |
| | border width/color | | |
| | box-shadow | | `--tnt-shadow-{elevation}` |

## 5. Breakpoints & responsive behavior

Responsive level of the mockup: `desktop-only` | `desktop+mobile` | `mobile-first`
(from the README's `responsive:` line). Write "Not applicable — desktop-only."
if there are no media queries.

| Media condition | Proposed token | What changes at this breakpoint |
|---|---|---|
| e.g. `(min-width: 768px)` | `--tnt-breakpoint-md` | e.g. 1 → 2 columns, nav expands |

## 6. Open questions / gaps

<!-- Values that don't cleanly fit a tier, ad hoc one-off values that look
like mistakes rather than intentional design, anything needing a human
call before it becomes a real token. Empty list is fine — say "None." -->

-
