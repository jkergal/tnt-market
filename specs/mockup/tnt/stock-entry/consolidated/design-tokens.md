# Design tokens extract — `stock-entry`

Source: `specs/mockup/tnt/stock-entry/consolidated/mixed-batch.html` (consolidated on
`2026-12-07`, "Garnet Refined"), cross-checked against the five other variants (same `<style>`
block except the `not-found` grid and the `resume-session` session line, see
Section 6). Screenshot: `mixed-batch.png` (+ `mixed-batch.mobile.png`).

**Status: proposal, not applied.** Every value below is a candidate token
name/value for the project token files. A human decides what actually lands —
this document does not modify the real design system.

## 0. Existing design system coverage

No design system implemented in this repo yet — every token/value below is new.
`src/app/globals.css` only contains `@import 'tailwindcss';`, there is no
`tokens.css`, and `src/design-system/` only holds the `cn` utility.

The mockup already uses the three-tier naming (`--tnt-primitive-*` →
`--tnt-*` semantic → component), so the names below are the ones declared in
its `:root` block unless marked *proposed*.

## 1. Color

Theme: dark only (`color-scheme: dark`).

| Value | Role observed in mockup | Tier 1 primitive | Tier 2 semantic |
|---|---|---|---|
| `#0a0808` | Sunken fields, card frame, hero shadow colour | `--tnt-primitive-neutral-1000` | `--tnt-color-bg-sunken`, `--tnt-color-card-frame` |
| `#0e0c0c` | Page background, top bar, focus-ring gap | `--tnt-primitive-neutral-950` | `--tnt-color-bg-base` |
| `#161312` | Panels, banner, popover, resume card | `--tnt-primitive-neutral-900` | `--tnt-color-bg-elevated` |
| `#1d1918` | Hover surfaces, selected chip / segment | `--tnt-primitive-neutral-850` | `--tnt-color-bg-raised` |
| `#241f1e` | Controls (selects, mini buttons, kbd, badges) | `--tnt-primitive-neutral-800` | `--tnt-color-bg-control` |
| `#2b2523` | Hairline rules, panel border | `--tnt-primitive-neutral-750` | `--tnt-color-border-subtle` |
| `#3a3230` | Badge and kbd borders, session head rule | `--tnt-primitive-neutral-700` | `--tnt-color-border-default` |
| `#7d706c` | Control borders (≥ 3:1) | `--tnt-primitive-neutral-500` | `--tnt-color-border-control` |
| `#a39591` | Muted text, icons, placeholders | `--tnt-primitive-neutral-400` | `--tnt-color-text-muted` |
| `#cfc4be` | Secondary text | `--tnt-primitive-neutral-300` | `--tnt-color-text-secondary` |
| `#f4eee7` | Primary text, focus ring, text on garnet | `--tnt-primitive-neutral-50` | `--tnt-color-text-primary`, `--tnt-color-border-focus`, `--tnt-color-accent-foreground` |
| `#2a0f14` | Lock chip and open trigger background | `--tnt-primitive-garnet-950` | `--tnt-color-accent-subtle` |
| `#a3182f` | Primary fill, top bar rule, resume card rule | `--tnt-primitive-garnet-700` | `--tnt-color-accent` |
| `#b51f38` | Primary fill on hover | `--tnt-primitive-garnet-600` | `--tnt-color-accent-hover` |
| `#e0566a` | 1px inner edge of primary, lock chip border | `--tnt-primitive-garnet-400` | `--tnt-color-accent-edge` |
| `#f27a8e` | Current state on dark: nav underline, active field, selected printing, open trigger, checked chip | `--tnt-primitive-garnet-300` | `--tnt-color-accent-text` |
| `#9fdc5a` | Condition NM | `--tnt-primitive-green-300` | `--tnt-color-condition-nm` |
| `#4fc4cf` | Condition MT | `--tnt-primitive-teal-300` | `--tnt-color-condition-mt` |
| `#b7cf5a` | Condition EX | `--tnt-primitive-lime-300` | `--tnt-color-condition-ex` |
| `#e3c552` | Condition GD | `--tnt-primitive-yellow-300` | `--tnt-color-condition-gd` |
| `#efa24e` | Condition LP | `--tnt-primitive-orange-300` | `--tnt-color-condition-lp` |
| `#f2895e` | Condition PL | `--tnt-primitive-tangerine-300` | `--tnt-color-condition-pl` |
| `#d65a45` | Condition PO | `--tnt-primitive-brick-400` | `--tnt-color-condition-po` |
| `#8ee7f5` | Foil gradient stop 1 | `--tnt-primitive-foil-cyan` | `--tnt-color-foil-1` |
| `#c3b4ff` | Foil gradient stop 2 | `--tnt-primitive-foil-lavender` | `--tnt-color-foil-2` |
| `#f1dc9a` | Foil gradient stop 3 | `--tnt-primitive-foil-gold` | `--tnt-color-foil-3` |
| `#d9d3cc` | Etched finish dashed border | `--tnt-primitive-etched-silver` | `--tnt-color-etched` |

Derived colours (all `color-mix(in srgb, …)` over a semantic token, no extra hex):

| Expression | Where | Proposed token |
|---|---|---|
| text-primary 5% → transparent | Panel top inner highlight | part of `--tnt-panel-edge` |
| condition colour 45% / 10% | Condition badge border / fill | *proposed* `--tnt-badge-condition-border-mix`, `--tnt-badge-condition-bg-mix` |
| status colour 6% (success), 8% (danger, warning) | Session line tints | *proposed* `--tnt-line-tint-{success,danger,warning}` |
| status-warning 60% / 8% | `À résoudre` button border / fill | *proposed* `--tnt-button-warning-{border,bg}` |
| status-warning 70% | Pending chip dashed border | *proposed* `--tnt-chip-pending-border` |
| status-danger 12% | Retry hover | *proposed* `--tnt-button-danger-bg-hover` |
| accent-foreground 50% | Key cap border inside garnet targets | *proposed* `--tnt-kbd-on-accent-border` |
| foil stops 12% into control / 20% into raised | Foil surface / hover | `--tnt-foil-surface`, `--tnt-foil-surface-hover` |

Added or changed in the 2026-12-07 consolidation (all declared in `:root`):

| Value | Role observed in mockup | Tier 1 primitive | Tier 2 semantic |
|---|---|---|---|
| `#54494a` | Key cap edge (visible on control fill) | `--tnt-primitive-neutral-600` | `--tnt-color-border-kbd` |
| `#f4dcdd` | Caption text on garnet targets | `--tnt-primitive-garnet-100` | `--tnt-color-accent-foreground-muted` |
| `#c81e3c` | Glow behind the selected card | `--tnt-primitive-garnet-glow` | via `--tnt-glow-card-selected` |
| `#be1c38` | Stage radial glow | `--tnt-primitive-garnet-glow-deep` | via `--tnt-glow-stage` |
| `#0e0c0c` | Text on foil gradient | `--tnt-primitive-neutral-950` | `--tnt-color-text-on-foil` |
| `#241f1e` | Caption on foil gradient | `--tnt-primitive-neutral-800` | `--tnt-color-text-on-foil-muted` |
| `#6ccb8f` / `#e9b949` / `#cfc4be` | Price trend up / down / flat | jade-300 / amber-300 / neutral-300 | `--tnt-color-trend-up` / `-down` / `-flat` |

Derived surfaces and effects (Tier 3): `--tnt-surface-inset-card` (sunken 50% over the panel, borderless cards), `--tnt-line-success-tint` (success 13% over elevated, latest session line), `--tnt-glow-card-selected` (`0 0 70px 6px`, garnet-glow 55%), `--tnt-glow-stage` (radial gradient behind the card), `--tnt-foil-fill` (solid foil gradient for the Foil +1 button), `--tnt-focus-ring-inset`.

State colors:

| Value | State | Semantic |
|---|---|---|
| `#6ccb8f` (`--tnt-primitive-jade-300`) | Success ("Dernier ajout", new line marker) | `--tnt-color-status-success` |
| `#ff9a72` (`--tnt-primitive-coral-300`) | Danger / error ("Échec", retry border, failed line marker) | `--tnt-color-status-danger` |
| `#e9b949` (`--tnt-primitive-amber-300`) | Warning ("À résoudre", pending chips, printing reason) | `--tnt-color-status-warning` |
| *(none)* | Info | Not represented in the mockup |

## 2. Typography

| Family | Used for (role) | Weight(s) seen |
|---|---|---|
| Bricolage Grotesque (Google Fonts, `opsz 12..96`, `wght 500..800`, `font-optical-sizing: auto`) — `--tnt-font-display` | Brand, card name, session / resume / not-found / forms titles, banner card name, `+1` / `Foil +1` figures | 600 |
| IBM Plex Sans (Google Fonts, 400–700) — `--tnt-font-sans` | All UI text, codes and numbers (`tabular-nums lining-nums`) | 400, 500, 600, 700 (avatar initials only) |

Font-size scale (`--tnt-type-*`): `2xs 0.6875rem (11px)`, `xs 0.75rem (12px)`,
`sm 0.8125rem (13px)`, `base 0.875rem (14px)`, `md 1rem (16px)`,
`lg 1.125rem (18px)`, `xl 1.375rem (22px)`, `2xl 1.5rem (24px)`, `entry 1.25rem (20px, typed search text)`. Tracking:
`--tnt-tracking-caps 0.07em`, `--tnt-tracking-label 0.015em`.

| Role | font-size | line-height | weight | letter-spacing | Proposed token |
|---|---|---|---|---|---|
| Resume title (display) | 22px (`xl`) | 1.15 | 600 | -0.01em | `--tnt-font-title-lg-*` |
| Add target figure `+1` / `Foil +1` (display) | 22px (`xl`) | 1.1 | 600 | 0 | `--tnt-font-figure-*` |
| Card name, session title, not-found title (display) | 18px (`lg`); 16px card name on mobile | 1.15–1.2 | 600 | -0.005em | `--tnt-font-title-md-*` |
| Brand word (display) | 18px (`lg`) | 1.45 | 600 | -0.005em | `--tnt-font-brand-*` |
| Banner card name, forms title (display) | 16px (`md`) | 1.45 | 600 | 0 | `--tnt-font-title-sm-*` |
| Entry input | 20px (`entry`); 16px on mobile | normal | 500 (placeholder 400, regular `md` size) | 0 | `--tnt-font-input-lg-*` |
| Price figure | 18px (`lg`) | 1.45 | 600 | -0.01em | `--tnt-font-price-*` |
| Primary button (resume) | 16px (`md`) | 1.45 | 600 | 0 | `--tnt-font-button-lg-*` |
| Body / nav link / session line name | 14px (`base`) | 1.45 | 400 / 500 nav / 600 current & line name | 0 | `--tnt-font-body-*` |
| Secondary text (card line, price label, line price, stats) | 13px (`sm`) | 1.45 | 400–500 | 0–0.015em | `--tnt-font-body-sm-*` |
| Panel title, status label, banner label | 12px (`xs`) | 1.45 | 600 | 0.015em | `--tnt-font-label-strong-*` |
| Field label, brand tag, pop label | 12px (`xs`) | 1.45 | 500 | 0.015em | `--tnt-font-label-*` |
| Hints, muted captions, add-target summary | 12px (`xs`) | 1.25–1.5 | 400 | 0–0.01em | `--tnt-font-caption-*` |
| Small button (mini add, trigger, chip, retry) | 12px (`xs`); 13px in popover / mobile | 1 | 500–600 | 0 | `--tnt-font-button-sm-*` |
| Info badge, key cap | 11px (`2xs`) | 1 | 400 | 0 | `--tnt-font-badge-*` |
| Mini key cap | 10px (`2xs - 1px`) | 1 | 400 | 0 | `--tnt-font-badge-xs-*` |
| Printing reason | 11px (`2xs`) | 1.45 | 400 | 0 | `--tnt-font-caption-xs-*` |

Body base: `font-size 0.875rem`, `line-height 1.45`, `-webkit-font-smoothing: antialiased`.

## 3. Spacing

| Value | Where observed | Primitive |
|---|---|---|
| 2px | Chip and segmented gaps, segmented padding, printing select padding | *proposed* `--tnt-primitive-space-0-5` |
| 0.125rem (2px) | Kbd inner gap, multi-add label gap | *proposed* `--tnt-primitive-space-0-5` (same) |
| 0.25rem (4px) | Gaps, badge / key cap / count / set code inline padding, session line row gap, add target row gap | `--tnt-spacing-1` |
| 0.5rem (8px) | Default small gap, panel head bottom, line padding, `.se-code` padding | `--tnt-spacing-2` |
| 0.75rem (12px) | Page padding, workspace gap, field padding | `--tnt-spacing-3` |
| 1.25rem (20px) | Stage and card gutters | `--tnt-spacing-5` |
| 2rem (32px) | Large gaps | `--tnt-spacing-8` |
| 1rem (16px) | Panel padding, top bar padding, add target block padding, picker column gap | `--tnt-spacing-4` |
| 1.5rem (24px) | Resume card padding | `--tnt-spacing-6` |

## 4. Radius, border, shadow

| Value | Property | Where observed | Token |
|---|---|---|---|
| 0.1875rem (3px) | radius | Badges, key caps, small buttons, chips | `--tnt-radius-sm` |
| 0.3125rem (5px) | radius | Panels, controls, buttons, popover | `--tnt-radius-md` |
| `calc(md - 2px)` | radius | Segmented button inside its 2px frame | derived from `--tnt-radius-md` |
| 0.5rem (8px) | radius | Printing select outline (max radius, = `rounded-lg`) | `--tnt-radius-lg` |
| 4.75% / 3.4% | radius | Card images and card placeholders (real MTG card corner) | *proposed* `--tnt-radius-card` |
| 50% | radius | Avatar, selected tag, condition dot | *proposed* `--tnt-radius-full` |
| 1px solid | border width | Every border | *proposed* `--tnt-border-width` |
| 2px solid / inset | border width | Top bar and resume top rule, session line marker, banner marker, printing selection | `--tnt-line-marker-width` (+ *proposed* `--tnt-rule-width`) |
| 1px dashed | border style | Lock button, etched finish, empty art, pending chip | — |
| `inset 0 1px 0 primary 5%` | box-shadow | Panel top highlight | `--tnt-panel-edge` |
| `inset 0 0 0 1px accent-edge` | box-shadow | Primary button edge | `--tnt-button-primary-edge` |
| `0 1.25rem 2rem -1rem bg-sunken` | box-shadow | Preview card, popover | `--tnt-card-hero-shadow` |
| `0 0 0 2px bg-base, 0 0 0 4px border-focus` | box-shadow | Focus ring | `--tnt-focus-ring` |
| `inset 0 -1px 0 border-default` | box-shadow | Key cap bottom line | *proposed* `--tnt-kbd-edge` |
| `0 -0.5rem 1.5rem bg-base` | box-shadow | Sticky banner on mobile | *proposed* `--tnt-shadow-sticky` |
| `110deg` foil gradient | border-image (padding-box / border-box) | Foil badges, foil buttons, foil segment | `--tnt-foil-border` |
| 120ms ease-out | transition | Press scale on add targets and printings | `--tnt-duration-fast` |

## 5. Breakpoints & responsive behavior

Responsive level: `desktop+mobile` (768px, 1024px, 1280px) — Tailwind defaults `md`, `lg`, `xl`; the project defines no custom breakpoint. Media queries are written in `rem`. Container queries (`stage`, `multi`) adapt the add targets to the width of their column.

| Media condition | Proposed token | What changes at this breakpoint |
|---|---|---|
| `(min-width: 80rem)` | `--tnt-breakpoint-xl` | Three-pane desktop, no page scroll: picker column (lock bar + Versions, `clamp(19rem, 28vw, 25.25rem)`), stage, session (22.5rem); card column `clamp(12rem, 16.67vw, 15rem)` |
| `(max-width: 79.99rem)` | `--tnt-breakpoint-xl` (below) | Compact desktop (1024-1279px): session column on the right (sticky), left side stacked (search, lock bar, stage, Versions with auto-fill grid), page scrolls |
| `(max-width: 89.99rem)` / `(max-width: 84.99rem)` | — | Top bar role hidden / tool and user labels hidden |
| `(min-width: 64rem)` | `--tnt-breakpoint-lg` | Desktop layouts apply |
| `(max-width: 63.99rem)` | `--tnt-breakpoint-lg` (below) | One column, versions first: `100dvh`, search bar and lock bar fixed on top, Versions fill the rest and scroll inside; fiche opens as a centred modal (`min(44rem, 100vw - 2rem)`) from the eye button; session opens as a right drawer from the footer "Session" button; popover is a bottom sheet |
| `(min-width: 48rem)` | `--tnt-breakpoint-md` | Current page label in the top bar hidden |
| `(max-width: 47.99rem)` | `--tnt-breakpoint-md` (below) | Mobile: header `[menu] [logo] [search field] [avatar]`; set lock collapses to an icon button; lock bar halves side by side; Versions 2 columns with 44px actions; fiche modal full screen (card + title, "Pour cet ajout", CTAs, multi-add, price evolution); key caps hidden |
| `(max-width: 22.99rem)` | — | 320px tweaks |
| `@container stage (min-width: 44rem)` / `(max-width: 33rem)` | — | Add-target key cap moves to the right of the label / compact stage |
| `@container multi (min-width: 23rem)` | — | Multi-add controls on one line |
| `(prefers-reduced-motion: reduce)` | — | All transitions and animations removed |

Layout size tokens (Tier 3): `--tnt-topbar-height 3.5rem` (was 3rem), `--tnt-size-search 3.5rem`, `--tnt-size-lock-set 16.75rem`, `--tnt-size-picker 25.25rem`, `--tnt-size-tile-action 1.75rem`, `--tnt-size-cta 4rem`, `--tnt-size-multi 3rem`, `--tnt-session-width 22.5rem` (was 24rem), `--tnt-control-height-xl 3rem`.
## 6. Open questions / gaps

- Spacing is fully on the 4px grid except the 2px hairline gaps (chips, segmented control, key cap inner gap).
- NM green #9fdc5a is close to EX lime #b7cf5a; the code text in every badge keeps them distinguishable. Its contrast was not recomputed.
- esume-session.html has no session line in its markup; its style block is identical to the other variants, so a future line inherits the thumbnail layout.
- No light theme, no info status colour, no disabled colour token (disabled uses `opacity: 0.45–0.55`).
- The 7-point price chart, the 3-state trend sentence and the foil gradient button fill are new compared with the 2026-12-03 consolidation; chart stroke and trend colours reuse semantic tokens, no new hex.
- Typography roles above are proposals; the mockup only declares the size scale and families, not role tokens.
