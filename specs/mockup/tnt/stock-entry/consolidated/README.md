consolidated_on: 2026-12-07

# Stock entry mockup — consolidated ("Garnet Refined", from v1)

Winning direction: `v1/` "Garnet Refined" (the handoff pack `_handoff-A/` applied on top of the previous "Garnet vault" consolidation). The `v1/` folder was committed in git and then deleted; `consolidated/` is the only source of truth on disk. Sections below are the former `v1/` README, kept as the record of what changed. Where they say `consolidated/` they mean the previous (2026-12-03) consolidation, now replaced.

Artifacts: the six variants, `index.html` (showcase), one desktop (`<variant>.png`, 1280×800) and one mobile (`<variant>.mobile.png`, 390×844) full-page screenshot per variant, `design-tokens.md`, `design-tokens.json` and `design-components.md` (proposals, regenerated for this consolidation).

responsive: desktop+mobile (768px, 1024px, 1280px) — inherited from `consolidated/`. The project still defines no custom breakpoint, so the values are Tailwind defaults (`md`, `lg`, `xl`). `1280px` (`xl`) is new, see "Layout and breakpoints".

design system: the one of `consolidated/` (benchmarked, "Garnet vault"). No new benchmark was run. All colour, type and spacing values are `--tnt-*` tokens declared in each file's `:root`.

## Variants

All files are static, self-contained HTML (inline `<style>`, assets in `assets/`). Visible copy is French.

| File | Frozen state |
| --- | --- |
| `mixed-batch.html` | The state of `reference-A.html`: query `ragavan`, 5 printings (MH2 #138 selected, PMH2 #138s foil only), État NM and Langue FR locked, no set lock, session of 412 cards with a failed line and an "À résoudre" line, "Dernier ajout" footer. |
| `set-lock.html` | Set lock chip "MH2 + H2R" in the search bar, input `138`, a single printing, larger card, Versions panel collapsed to one tile plus the two scope notes. |
| `not-found.html` | Input `ragvan`, no match: supported query forms in the Versions panel, the not-found block (note, "Mettre de côté") replaces the stage. |
| `unlocked.html` | État and Langue left on "À chaque ajout"; tile popover open on MH2 #138; "Pour cet ajout" chips preselected NM · FR from the last add. |
| `unlocked-center.html` | Same as `unlocked` but nothing chosen yet (no chip selected, captions "à préciser", amber prompt, accent ring on the "Pour cet ajout" card); no popover open. |
| `resume-session.html` | Unfinished session on open: inert search bar and lock bar, resume card, no session column, no footer. |

## What changed against `consolidated/`

- **Layout.** The session column starts at the top of the body and runs down to the footer (360px). The left column is: search bar, then a work area with the picker column (lock bar above the Versions panel, 404px) and the stage panel. The "Dernier ajout" banner became a full-width footer.
- **Search bar.** No "Carte" label and no shortcut-hint line above it (the input keeps `aria-label="Carte"`). The set lock lives inside the left of the bar (268px slot, panel background, 1px divider, `Alt+S` key cap, bare chevron). With a lock, the slot shows the garnet-tint chip with its cross; the chevron stays on the right.
- **Lock bar.** One bar (État | Langue) above the Versions panel, same border, radius and top highlight as the panels. Removable badges, bare chevrons, empty state "À chaque ajout".
- **Versions.** 3 columns, `↑ ↓ ← →` hint in the header (the "Ajout en NM FR · verrouillés" strip is gone), a reserved subtitle line on every tile, `+1` / `Foil +1` row (2fr 3fr, 28px). A missing finish renders only the existing button at full width, with no explanatory text and no disabled button (PMH2 #138s shows only "Foil +1").
- **Stage.** Garnet glow behind the card, stronger red glow on the card, new "Évolution du prix" card (7-point line chart, 3-state sentence), "Pour cet ajout" card (État 4 columns × 2 rows, 12 languages 6 columns × 2 rows, `title` with the French language name), Both cards are borderless. `+1` and `Foil +1` side by side in the right column, multi-add row directly under them (see "Add targets in the right column").
- **Session.** Three stat cards (412 / 318 / 2 140 €), the latest line has a 13% green tint and a 2px marker.
- **Key caps.** Every key cap has the visible edge (`--tnt-color-border-kbd`), including inside both CTAs.
- **Tokens added in `:root`** (proposals, `design-tokens.*` is not regenerated here): `--tnt-color-border-kbd`, `--tnt-glow-card-selected`, `--tnt-glow-stage`, `--tnt-surface-inset-card`, `--tnt-line-success-tint`, `--tnt-color-trend-up|down|flat`, `--tnt-color-text-on-foil` (+ `-muted`), `--tnt-color-accent-foreground-muted`, `--tnt-size-search|lock-set|picker|tile-action|cta|multi`, `--tnt-spacing-5|8`, `--tnt-type-2xl|entry`, `--tnt-foil-fill`, `--tnt-focus-ring-inset`, plus the primitives behind them (`neutral-600`, `garnet-100`, `garnet-glow`, `garnet-glow-deep`). `--tnt-session-width` is now 22.5rem (was 24rem) and `--tnt-topbar-height` 3.5rem (was 3rem).

## Add targets in the right column (iteration after review)

> Mobile fiche modal (below 768px) now reads: card + title → "Pour cet ajout" (État, Langue) → `+1` / `Foil +1` → multi-add → price evolution. The chips sit right above the CTAs and the price card moved to the bottom. The tablet modal is unchanged. The order below describes the desktop and tablet stage.

The first v1 pass stacked the two CTAs at full width and put the multi-add row under both stage columns, so the stage scrolled on short screens and hid the multi-add bar. A first fix (sticky full-width dock, hidden chart, shrunken card) went too far and was reverted. Current state:

- `+1` (garnet) and `Foil +1` (foil gradient, black text) sit **side by side inside the right-hand column** of the stage (the one with the title, price and "Pour cet ajout"). Each button shows the figure, then the caption, then its key cap underneath (the column is too narrow for the key cap on the right). When the stage is wider than 44rem (tablet) the key cap goes back to the right.
- The multi-add row sits **directly under them, in the same column**, where the stacked `Foil +1` used to be: label "Plusieurs exemplaires", Normal/Foil segmented control and stepper on one line, then the "Ajouter ×N | Normal · NM · FR" button at full column width.
- The price evolution card (with its chart), the card size and the left column are exactly as in the first v1 pass. Nothing is sticky, nothing is hidden on short screens.
- Result: at 1440×900 and 1920×1080 the stage fits with no scroll. On shorter desktop screens (1366×650) the stage still scrolls inside its panel and the multi-add row is below the fold until scrolled. Known and accepted for now; options if it must go (not applied): compact "Pour cet ajout" chips, smaller card, or a taller top of the stage.
- Tablet and mobile keep their flow (CTAs side by side from 368px on mobile, multi-add last).
## Layout and breakpoints

| Width | Layout |
| --- | --- |
| ≥ 1280px | Desktop, as in the reference: no page scroll. Picker column (lock bar + Versions), stage and session are three panes. The Versions grid, the stage and the session list scroll inside their panels. The picker column (`clamp(19rem, 28vw, 25.25rem)`), the card column and the stage gutter are fluid, so the stage stays usable between 1280 and 1440 wide (404px / 240px at 1440). |
| 1024px – 1279px | Compact desktop (new). The three panes do not fit (the stage would get under 200px for its info column). Session column on the right (sticky), left side stacked: search bar, lock bar, stage, Versions (auto-fill grid). The page scrolls. |
| 768px – 1023px | Tablet, one column (see "One column: versions first"). Search bar, lock bar, then the Versions panel filling the rest of the viewport (auto-fill grid, ~10rem tiles, scrolls inside its panel). Top bar loses its labels. |
| < 768px | Mobile, same model: search bar (set lock collapses to an icon button) → lock bar (halves side by side, key caps and value names hidden) → Versions (2 columns, 44px actions). The fiche modal is full screen (card + title side by side, then "Pour cet ajout" chips 44px, `+1` / `Foil +1`, multi-add, price evolution). Key caps hidden. |

## One column: versions first (below 1024px)

Iteration after review. The search results (Versions) are the main view, so the card fiche and the session no longer stack under them.

- **Layout.** The page is `100dvh`; search bar and lock bar stay put, the Versions panel takes the rest and scrolls inside itself. No page scroll (the resume screen keeps its normal flow).
- **Fiche = modal.** Each printing tile has an eye button (`.se-peek`, 44px, bottom-right over the thumbnail, `aria-label="Voir la fiche : …"`). It opens the stage panel as a centered modal (tablet, `min(44rem, 100vw - 2rem)`) or full screen (mobile), with a sticky header ("Carte sélectionnée") and a close button. Clicking the thumbnail itself also opens it. The panel header hint reads "œil : fiche" instead of the arrow-key hint. In `not-found`, the "Mettre de côté" block opens the same way from a button in the Versions header.
- **Session = overlay panel.** A "Session" button with the card count sits at the left of the sticky "Dernier ajout" footer (full width above it on mobile), so it is always in reach. It opens the session column as a right-hand drawer (`min(22.5rem, 100vw - 2.75rem)`) with a close button; the scrim and `Esc` also close it.
- **Modal behaviour.** Small JS block (open/close, focus to the close button, `aria-modal`, `Esc`, return of focus, closes when the viewport goes back to ≥ 1024px). Purely cosmetic: the closed state is the frozen state, no JS is needed to read the mockup. `resume-session` has no session and no Versions, so none of this applies.
- **Popover** (`unlocked*`) stays a bottom sheet, positioned above the footer.
- **Mobile header (below 768px).** `[menu] [logo Troc'n'Troll] [search field] [avatar]`. The menu button moved before the logo in the markup (hidden on desktop, so no desktop change) so reading order matches the visual order. The "Rechercher ou agir…" palette button is now a real field that takes all the remaining width (label with ellipsis, no key cap) instead of a small icon. The "· Saisie" current-section label is dropped on mobile (the open menu still marks the current page); the Help button stays hidden as before. Checked at 320px, 390px, 820px and 1300px.
- **Bottom bar (below 1024px).** One compact line of 57px, no wrapping. On tablet: Session button, last add (name ellipsised), Annuler. On mobile only the Session button is visible; the last add stays available to screen readers only (so Annuler is not reachable on mobile in this mockup, to be reviewed).
- **Mobile fiche modal order.** Card + title, then "Pour cet ajout", then the `+1` / `Foil +1` CTAs, multi-add, price evolution last. The État / Langue chips are 2rem high there (below the 44px target, above the WCAG 2.2 AA 24px floor) with tight gaps, and the card preview column is 6.25rem (5.5rem below 23rem) so it is about as tall as the title / price block next to it.
- From 1024px up nothing changes: the eye, the modal headers and the footer button are hidden, the stage and the session are in the page.

Simple choices made on mobile, to review:

- The multi-add row stays right under the CTAs, inside the stage, not after the Versions grid as suggested in the handoff. It belongs to the stage and an extra DOM move would only desync reading order.
- Stage reading order (fixed after consolidation, 2026-12-07). The mobile stage used CSS `order` to show the price card last while it came second in the DOM (inside the card column), so screen readers read it before the title. The price card is now the last child of the stage grid: from 768px up it is placed under the card (`grid-row: 2`, the info column spans all rows; at ≥ 1280px the rows are `minmax(0, auto) auto minmax(0, 1fr)` so the card still shrinks first on short screens), and on mobile every block follows the DOM order with no `order` property. Desktop and tablet rendering is unchanged (checked at 1280×800, 1366×650, 1100×800, 1440×900, tablet modal at 820px, mobile modal at 390px).
- Desktop DOM order is lock bar → stage → Versions (so that the mobile order above needs no extra reorder); on desktop the Versions panel sits visually to the left of the stage, so keyboard order (lock bar, stage, Versions) differs from left-to-right order. Arrow keys drive the Versions list, so this is believed acceptable; to be confirmed.

## Earlier quick fixes (folded from the scratch log)

- Multi-add row on one line (finish toggle | stepper | "Ajouter ×N"); the "Normal · NM · FR" caption shows only when the row is at least 23rem wide (always kept for screen readers).
- `unlocked`: lock bar restored after a mistaken removal (`resume-session` never had one).
- Stage (`set-lock`, `mixed-batch`, `unlocked`, `unlocked-center`): the left column (card + trend card) always fits the stage height on desktop; the card shrinks, the trend card keeps its size, and stays left-aligned.
- `set-lock`: removed the "Hors set verrouillé" picker note; uses the same card column as `mixed-batch`.
- `unlocked-center`: add buttons disabled and greyed until a state and a language are chosen; "Pour cet ajout" border uses the warning colour.

## Decisions from HANDOFF section 6

1. **Radius.** Containers use `--tnt-radius-lg` (8px): panels, search bar, lock bar, stat cards, popover, resume card. Controls keep `--tnt-radius-md` (5px: buttons, chips, CTAs, inputs) and small atoms `--tnt-radius-sm` (3px). 8px wins on containers because the reference uses it consistently on every large surface, and 5px stays on controls so nested controls keep a smaller radius than their container. Same values in all six variants.
2. **Borderless cards.** `--tnt-surface-inset-card` on `--tnt-color-bg-elevated` is essentially invisible as a boundary (1.0:1); it is only a grouping hint, every element inside carries its own contrast. The reference used the decorative `line-2` border on the chips inside it (1.5:1, fails 3:1), so chips use `--tnt-color-border-control` instead (4.0:1 against the card fill). Rows that change are in the contrast table below.
3. **Trend thresholds and colours** are the proposals of the handoff (stable under 5% of the J-7 price, jade up / amber down / ivory flat, never coral). Not validated. Only the "En nette hausse" state is frozen; `.se-trend--down` and `.se-trend--flat` exist in the CSS but no variant shows them.
4. **Price data source is faked**: 7 hardcoded points (31,20 € → 33,90 €), same series in every variant.
5. **Vertical budget.** At 1440×900 the stage fits with no scroll. At 1366×650 it scrolls inside its panel as the handoff asks; touch targets and the price card are kept (see "Add targets in the right column").
6. **Variants beyond `mixed-batch`** — undefined states, flagged for review:
   - `set-lock`: card column larger (`clamp(14rem, 19vw, 17.5rem)`), Versions panel shrinks to its content, the two scope notes of `consolidated/` move under the single tile, price card kept. Stat values differ from `mixed-batch` (431 / 335 / 2 318 €), as in `consolidated/`.
   - `not-found`: stage panel shows only the not-found block (no card, no glow). Versions panel (0) holds the supported query forms. The old `Ctrl+Entrée` hint above the search bar is now only on the "Mettre de côté" CTA.
   - `unlocked` / `unlocked-center` — **decision: merge.** The inline "Pour cet ajout" card is the popover content for the central targets, so the central `+1` / `Foil +1` and the multi-add no longer open a popover; they add with the chips. The tile `+ Ajouter ⌄` popover stays (a tile cannot see the card's chips) and now offers the 12 languages. `unlocked` shows the chips preselected from the last add (NM · FR) with an adapted subtitle ("Rien n'est verrouillé…"). `unlocked-center` was a "popover on the central target" state; it now freezes the first add when nothing is chosen: chips empty, captions "à préciser", an amber prompt with icon + text, an accent ring on the card. This changes the interaction model, review it before consolidating.
   - `resume-session`: no session column and no footer (the numbers live in the resume card, a full session column would suggest an active session). Search bar and lock bar are inert and dimmed to 40%, with static badges (no cross, no chevron, no key caps). The lock bar is limited to the picker column width.
   - Tile popover opens upward on desktop so it stays inside the scrollable Versions panel; for tiles in columns 2 and 3 it would need right alignment, not frozen here.
7. `design-tokens.*` and `design-components.md` were regenerated at consolidation (2026-12-07).

## Verification

Checked in Chromium (Playwright, throw-away captures): 1366×650, 1280×720, 1024×768, 768×1024, 390×844 and 320×640 on all six variants. No horizontal page scroll at any width. No page scroll at 1366×650 and 1280×720 (only the Versions grid, the stage and the session list scroll). Mixed-batch compared with `reference-A.html` at 1440×900: layout, columns, glow, chips, CTAs, multi-add row and session column match; known differences: chip borders (contrast fix above), the stage multi-add row sits right under the columns instead of at the bottom of a fixed 900px artboard, session lines use `consolidated/` structure.

Static checks on the six files: no orphan class, no duplicate id, no hard-coded hex outside `:root`, no `var(--tnt-primitive-*)` outside the token tiers, visible copy in French.

## Contrast (rows that change or are new — WCAG 2.1 AA, computed from token hex values)

| Pair | Ratio | Requirement |
| --- | --- | --- |
| Chip border `#7d706c` vs borderless card fill (sunken 50% over panel) | 4.0 | 3 |
| Reference chip border `#3a3230` vs the same fill (not used) | 1.5 | 3 (fails) |
| Selected chip border `#f27a8e` vs raised `#1d1918` | 6.6 | 3 |
| Chip text `#cfc4be` on control / selected `#f4eee7` on raised | 9.5 / 15.1 | 4.5 |
| Muted / secondary / primary text on the borderless card fill | 6.7 / 11.3 / 16.8 | 4.5 |
| Trend jade `#6ccb8f` / amber `#e9b949` / ivory-grey `#cfc4be` on the card fill | 9.7 / 10.6 / 11.3 | 4.5 |
| Chart line `#f27a8e` vs card fill | 7.3 | 3 |
| Amber prompt on the card fill (`unlocked-center`) | 10.6 | 4.5 |
| Key cap border `#54494a` vs control fill (decorative edge) | 1.9 | decorative, text is 9.5 |
| Black `#0e0c0c` on foil gradient stops (cyan / lavender / gold) | 13.8 / 10.5 / 14.3 | 4.5 |
| Caption `#241f1e` on the same stops | 11.6 / 8.8 / 12.0 | 4.5 |
| Caption `#f4dcdd` on garnet `#a3182f` | 5.9 | 4.5 |
| Primary / secondary / muted text on the 13% success tint | 12.7 / 8.6 / 5.1 | 4.5 |
| Search bar border `#f27a8e` vs sunken field | 7.6 | 3 |
| Selected tile border `#f27a8e` vs panel | 7.0 | 3 |

All other rows of `consolidated/README.md` are unchanged.

## Simplified or faked

- Prices, price history, set membership, collector numbers and session data are sample data; dropdown lists, popovers other than the one shown, shortcuts panel and user menu are closed; no JS.
- Hover, press and focus states exist in CSS but are not frozen.
- Session lines without a matching illustration use a neutral placeholder thumbnail.

Disposable visual-iteration artifact, outside the spec-driven gates — no story needed, not a production reference. Downstream spec or design skills consume the consolidated output.
