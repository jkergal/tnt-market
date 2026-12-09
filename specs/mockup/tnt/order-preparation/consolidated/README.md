consolidated_on: 2026-12-09

> Winning direction: `v1/` (the only version). Sections below are the former v1 README, kept as the record of what this screen freezes. Where they say "variants", they mean the six files of this folder.

Artifacts: the six variants, `index.html` (showcase, not a variant), one desktop (`<variant>.png`, 1280×800) and one mobile (`<variant>.mobile.png`, 390×844) full-page screenshot per variant, `design-tokens.md`, `design-tokens.json` and `design-components.md` (proposals, never applied to the real design system). Screenshots show the frozen state only (no hover, no open menu).

# Order preparation mockup (back-office), consolidated

responsive: desktop+mobile (768px, 1024px, 1280px). Breakpoints are the Tailwind defaults (`md`, `lg`, `xl`) written in rem, as in the anchor: the project still defines no custom breakpoint. Checked at 390, 768, 1024, 1280, 1366×650 and 1440px (no horizontal page scroll at any of them).

design system: the one of `tnt/stock-entry/consolidated` ("Garnet Refined", read-only anchor). The `:root` block, base rules, atoms (set code, condition, language, finish badges, key cap, count), card image, back-office top bar (3.5rem, current section "Commandes" marked in text and by an underline, order counter, `[menu] [logo] [Rechercher ou agir…] [avatar]` header below 768px), panel and the button families (`se-btn-primary`, `se-btn-secondary`, `se-ghost-btn`) are copied from `mixed-batch.html` without change. No new benchmark was run.

Screen: "Préparation de commande", ux.md 8.12 (decision D17, assumptions A4, A5, A11, A12). Visible copy says **version**, never "impression", for cards (the only "Imprimer" is the print action). The demo order is the same as `tnt/cart/consolidated`: order 4F7K, 3 lines, 4 cards, 144,00 €, customer Camille Laurent (sample data).

## Variants

Static, self-contained HTML (inline `<style>`, images in `assets/`). Visible copy is French. `index.html` is the showcase page, not a variant. No script, except a cosmetic one (Escape closes the card zoom).

## Card zoom

Each pick line has an icon-only button (magnifier with a plus, `Agrandir l’image : <card>`) right after the card name. It opens the card image in an overlay over the page, the background is darkened (`--tnt-color-scrim`) and the page scroll is locked. Closing: the cross at the top right, a click outside the card, or Escape. Pure CSS (`:target` on `#zoom-<image>`), so it works from `file://`; the button sits above the stretched label, so opening the zoom never checks the line. The card is sized by `--tnt-size-zoom-card` (`min(88vw, 30rem, 63/88 of the height left)`), so it fits any viewport. Hit area 36px on desktop, 44px below 768px (the layout does not grow: the button overlaps the line padding with a negative margin). Components: `op-namerow`, `op-zoom-btn`, `op-zoom` (with `op-zoom-backdrop`, `op-zoom-card`, `op-zoom-close`). Test ids: `card-zoom-open`, `card-zoom`, `card-zoom-backdrop`, `card-zoom-close`. The open state is only frozen in `card-zoom.html`.

| File | Frozen state |
| --- | --- |
| `partially-picked.html` | Status "Reçue". Pick list sorted by set then number, split in "À préparer (2)" (Ragavan MH2 #138 Foil, Fable NEO #141 ×2) and "Préparées (1)" (Sheoldred DMU #107, checked, moved to the bottom, thumbnail dimmed). Progress 1 / 3. "Marquer prête à retirer" is the primary (garnet) button, with a hint. Details: customer, e-mail with the "Email non vérifié" badge, date, content, total, payment, "Annuler la commande". Screenshot: `partially-picked.png`, `partially-picked.mobile.png`. |
| `all-picked.html` | The three lines are checked and grouped under "Préparées (3)". A success notice says all lines are prepared. Progress 3 / 3 and "Marquer prête à retirer" keeps the same primary (garnet) style. Screenshot: `all-picked.png`, `all-picked.mobile.png`. |
| `missing-line.html` | Ragavan MH2 #138 was just marked "Manquante": it left the list, the order shows 2 lines · 3 cards · 83,00 € (was 144,00 €), the details panel records the missing line, and a toast "Manquante : … retirée de la commande. Stock ajusté." offers "Annuler" (`Ctrl Z`). The toast is fixed at the bottom (above the sticky action bar below 1024px, bottom-left on desktop). Screenshot: `missing-line.png`, `missing-line.mobile.png`. |
| `trend-legend.html` | Same state as `partially-picked.html`, with the "Tendances" disclosure open: the legend of the five price trend levels and their thresholds (see "Cardmarket price trend" below). Below 768px the legend spans the pick list, right under the toggle. Screenshot: `trend-legend.png`, `trend-legend.mobile.png`. |
| `card-zoom.html` | Same state as `partially-picked.html`, with the card zoom open on Ragavan MH2 #138: the page is darkened (scrim), the card image is shown large and centred with a caption, and a cross sits at the top right. Its cross and backdrop link back to `partially-picked.html` (in the real pages they only clear `:target`). Screenshot: `card-zoom.png`, `card-zoom.mobile.png`. |
| `print.html` | Compact printable pick sheet, A4 portrait. On screen: a paper-coloured sheet 210 mm wide (at least 297 mm tall from 768px) on the dark frame, with "Retour à la commande" and "Imprimer". Everything is small so that a page holds about 40 card lines: 12px text, 13px names, 16px "Pris" and "Manq." boxes, one row per card (boxes, set + number, name, condition / language / finish, quantity), order number 4F7K next to "Commande" (`--tnt-size-print-number`, `clamp(1.75rem, 9vw, 2.5rem)` on this file). Below 640px the badges drop under the name. `@media print` hides the top bar, the toolbar and the skip link, drops the sheet frame and uses `@page { size: A4 portrait; margin: 10mm }`; lines never split across pages. Only three sample lines are frozen, the density is shown by the row height. Checked at 390 and 900px. Screenshot: `print.png`, `print.mobile.png`. |

`design-tokens.md`, `design-tokens.json` and `design-components.md` sit next to these files. They are proposals for the real design system, not edits to it.

Every pick line of `partially-picked.html`, `all-picked.html`, `missing-line.html` and `trend-legend.html` shows the Cardmarket price trend of the card (Ragavan: strong rise, Fable: fall, Sheoldred: stable). `print.html` does not: the link is useless on paper and the trend is a screen decision aid. `card-zoom.html` keeps the same lines, with the zoom open.

## Cardmarket price trend

Why: a customer often orders a card because it is spiking on Cardmarket, to buy it in the shop before the price climbs. The shop is blind to this today. The pick line tells it, card by card, so it can react (check the price of its remaining copies, prepare the order first).

**Display** (row under the badges of each line): a level chip (colour + icon + word), the change over 7 days in euros and percent, then a "Cardmarket" link (new tab) to the product page, filtered on the line's language and finish. Example: `[⇈ Forte hausse] +14,20 € (+24 %) les 7 derniers jours · Cardmarket ↗`. The level never relies on colour alone (icon and word). The link sits above the line's stretched label, so following it does not check the line; below 768px its hit area is enlarged to about 44px without changing the layout. Picked lines keep their trend.

**Business rules** (proposal, to be confirmed with the shop):

- Inputs: `P0` = Cardmarket trend price today, `P7` = the same value captured 7 days earlier, for the same product and finish (foil has its own trend price in the Cardmarket price guide). The platform stores one snapshot per day. Change: `Δ = P0 − P7` (euros), `r = Δ / P7` (percent).
- Levels, evaluated top to bottom, both thresholds required:

| Level | Rule | Colour token | Icon |
| --- | --- | --- | --- |
| Forte hausse | `r ≥ +20 %` and `Δ ≥ +3,00 €` | `--tnt-color-trend-strong-up` (new emerald), stronger tint | double chevron up |
| Hausse | `r ≥ +5 %` and `Δ ≥ +0,50 €` | `--tnt-color-trend-up` (jade, from the anchor) | arrow up-right |
| Forte baisse | `r ≤ −20 %` and `Δ ≤ −3,00 €` | `--tnt-color-trend-strong-down` (coral, = danger), stronger tint | double chevron down |
| Baisse | `r ≤ −5 %` and `Δ ≤ −0,50 €` | `--tnt-color-trend-down` (amber, from the anchor) | arrow down-right |
| Stable | every other case | `--tnt-color-trend-flat` (neutral) | arrow right |

- Why two thresholds: the percentage alone flags noise on cheap cards (0,40 € → 0,60 € is +50 % but only +0,20 €, stays "Stable"); the euro amount alone flags normal noise on expensive cards (a 400 € card moving 5 € is about 1 %, stays "Stable"). A line that meets only the lower level's thresholds gets that level (e.g. +40 % and +2 € is "Hausse").
- Thresholds apply to unrounded values. Display: `Δ` with 2 decimals and an explicit sign (`+`, `−`), `r` rounded to the unit.
- No `P7` (card added less than 7 days ago, no Cardmarket price) or no `P0`: neutral text "Tendance indisponible", link kept. Not frozen in a variant.
- Prices refreshed once a day (Cardmarket price guide); the trend is the same for every language, the link filters the language.
- Sample values: Ragavan MH2 foil 59,00 € → 73,20 € (+14,20 €, +24 %, strong rise); Fable NEO 18,40 € → 17,30 € (−1,10 €, −6 %, fall); Sheoldred DMU 70,90 € → 71,60 € (+0,70 €, +1 %, stable: the euro threshold is met, not the percentage).

**Legend**: a "Tendances" ghost button in the pick list toolbar (native `<details>`, no script) opens a floating panel with the five levels, their thresholds, an example and the unavailable case. Below 768px the toolbar wraps and the panel spans the pick list under the toggle.

## Layout

DOM order equals visual order at every width inside `main`, no CSS `order`, no placement that changes reading order: header, pick list, progress and status action, order details. The only block that changes place by width is the progress and action panel: written after the pick list, it is a sticky bottom bar below 1024px and the top of the right column from 1024px (the grid puts the aside in column 2, reading order is unchanged).

| Width | Behaviour |
| --- | --- |
| < 768px | One column. A line is: checkbox (44px target), thumbnail, set + number, name, badges, quantity, then a 44px "Marquer comme manquante" button on a second row. The whole line is the checking target (the label is stretched over the line), the button sits above it. The progress and "Marquer prête à retirer" form a sticky bar (safe area honoured). Header `[menu] [logo] [Rechercher ou agir…] [avatar]`. |
| 768px – 1023px | One column. A line is one row: checkbox, thumbnail, details, quantity, "Marquer comme manquante". Sticky bar kept, wider. Top bar loses its labels. |
| ≥ 1024px | Two columns (list, then a 22rem right column holding the progress panel and the details). The right column is sticky when the viewport is at least 50rem high, otherwise the page scrolls. Top bar labels come back progressively above 1280px (as in the anchor). |

## Behaviour notes

- **Picking**: click anywhere on a line checks it (no keyboard hint is displayed). Checked lines move to the bottom group and are dimmed (the thumbnail is faded, text keeps its contrast); the check mark and the group title carry the state, not colour alone. A checked line has no "Marquer comme manquante" button, uncheck it first.
- **Sort**: default "Set puis numéro" (A12); "Nom" and "État" are in the select, not frozen.
- **Status action**: always visible and always primary (garnet), whatever the progress: it never blocks, the hint and the counter tell what is left. A quantity above 1 uses the same style as ×1 (the former accent-coloured `op-qty--multi` chip is removed: the accent reads as an alert next to "Annuler la commande"). "Marquer retirée" (at the counter, status "Prête à retirer") and the read-only completed/cancelled orders are not mocked.
- **Cancel**: "Annuler la commande" is in the details panel, with a note about releasing the held copies and the 10 s undo (4.6).
- **Not frozen**: loading skeleton, error with "Réessayer", the other statuses, customer notification when a line is missing or the order is ready (A6, open), the keyboard shortcuts panel, hover and focus states, the open menu.

## Tokens added (second `:root` block, none in the anchor)

Primitives `--tnt-primitive-paper-0`, `--tnt-primitive-ink-900`, `--tnt-primitive-ink-700`, `--tnt-primitive-ink-400`; semantics `--tnt-color-print-paper`, `--tnt-color-print-ink`, `--tnt-color-print-muted`, `--tnt-color-print-rule` (the print sheet only); component sizes `--tnt-size-order-aside` (22rem), `--tnt-size-pick-box` (1.5rem), `--tnt-size-pick-thumb` (3rem), `--tnt-size-print-number`; `--tnt-bar-shadow` (sticky bar shadow). Price trend, on the five screen variants (not `print.html`): primitive `--tnt-primitive-emerald-300`, semantics `--tnt-color-trend-strong-up` (emerald) and `--tnt-color-trend-strong-down` (alias of `--tnt-color-status-danger`), size `--tnt-size-trend-legend` (26rem). `--tnt-color-trend-up`, `--tnt-color-trend-down` and `--tnt-color-trend-flat` already existed in the anchor. Card zoom, same five files: `--tnt-color-scrim`, `--tnt-size-zoom-card`. The pick list panel no longer clips its content (`overflow: hidden` replaced by a rounded last line) so the legend can float over it.

`--tnt-size-print-number` is `clamp(4.5rem, 22vw, 9rem)` on the five screen variants (the token is declared, the sheet is not shown) and `clamp(1.75rem, 9vw, 2.5rem)` on `print.html`, which is the value the sheet actually uses.

## Components introduced here

`op-line` (pick line, with `--done`), `op-check` / `op-box` (large checkbox), `op-missing`, `op-qty`, `op-group-head`, `op-banner`, `op-actions` (panel that becomes a sticky bar), `op-meter`, `op-dl` (details list), `op-unverified` (e-mail badge), `op-cancel`, `op-toast`, `op-status`, the price trend (`op-trend` with `--strong-up`, `--up`, `--flat`, `--down`, `--strong-down`, `op-trend-level`, `op-trend-delta`, `op-trend-link`) and its legend (`op-legend`, `op-legend-pop`, `op-legend-list`, `op-legend-rule`), the card zoom (`op-zoom`, `op-zoom-btn`), and the print sheet (`op-sheet*`, `op-pbox`). Panels, badges, key caps and buttons are reused from the anchor.

## Test identifiers

`order-number`, `order-status`, `pick-list`, `pick-group-todo`, `pick-group-done`, `pick-line`, `pick-checkbox`, `pick-missing`, `pick-sort`, `print-order`, `order-actions`, `order-progress`, `mark-ready`, `all-picked-notice`, `order-details`, `customer-name`, `customer-email`, `email-unverified`, `order-total`, `missing-lines`, `cancel-order`, `undo-toast`, `toast-undo`, `back-to-orders`, `orders-to-prepare-count`, `command-palette-trigger`, `price-trend` (with `data-trend`), `price-trend-link`, `trend-legend`, `trend-legend-toggle`, and on the print sheet `print-sheet`, `print-order-number`, `print-lines`, `print-line`, `print-trigger`, `back-to-order`. Card zoom: `card-zoom-open`, `card-zoom`, `card-zoom-backdrop`, `card-zoom-close`.

## Verification

Checked in Chromium (Playwright, throw-away captures in `.scratch/`): the four original variants at 390×844, 768×1024, 1024×768, 1280×800, 1366×650 and 1440×900, no horizontal page scroll; print media emulation of `print.html`. Price trend: checked at 320, 390, 768 and 1280px (legend closed and open). Known, older issue: at 320px the "Marquer comme manquante" button overflows the pick list (the level was checked from 390px). Static checks on the variant files (re-run on the five after the price trend): no orphan class, no duplicate id, no hex outside `:root`, no `var(--tnt-primitive-*)` outside the token tiers, no `order` property, visible copy in French.

## Simplified or faked

- Order, customer, e-mail, dates and prices are sample data; names stay English (ux 4.1). Only illustrations of the anchor are used (Ragavan MH2 #138, Fable NEO #141, Sheoldred DMU #107).
- The three lines are few for a real pick list; sorting and the dimmed group are shown with them.
- Price trend values are sample data; the Cardmarket links point to the real product pages but no price is fetched.
- Only three of the five trend levels appear on lines (three cards); all five are shown in the legend.
- The printed page has no storage location column (not in the data model of the UX document).
- The sticky bar and the toast are `position: fixed` or `sticky`, so a full-page screenshot shows them mid-page.

Disposable visual-iteration artifact, outside the spec-driven gates: no story needed, not a production reference. Downstream spec or design skills consume the consolidated output.
