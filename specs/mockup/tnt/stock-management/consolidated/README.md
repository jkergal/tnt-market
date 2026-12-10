consolidated_on: 2026-12-10

> Winning direction: `v1/` (the only version), snapshotted in commit `1898a6e` before the `v1/` folder was deleted. The sections below are the former v1 README, kept as the record of what this screen freezes and why.

Artifacts: the seven variants, `index.html` (showcase, not a variant), one desktop and one mobile full-page screenshot per variant, `design-tokens.md`, `design-tokens.json` and `design-components.md` (proposals, never applied to the real design system). Screenshots show the frozen state only (no hover). Above 768px the page is an app shell that never scrolls, so the desktop screenshot is exactly the 1280×800 viewport; below 768px the page scrolls, and fixed layers (stock sheet and history drawers, filter bottom sheet, toast, palette) stay at the top or bottom of the stretched full-page capture instead of the viewport.

# Stock management mockup (back-office, section 8.10 of `.project/ux.md`), consolidated

responsive: desktop+mobile (768px, 1024px, 1280px) — Tailwind defaults (`md`, `lg`, `xl`), written in rem. The project defines no custom breakpoint.

design system: tokens copied from `tnt/stock-entry/consolidated` ("Garnet Refined", read-only anchor). No new benchmark, no new palette. The back-office frame (top bar 3.5rem, mobile header `[menu] [logo] [Rechercher ou agir…] [avatar]`) is the one of the anchor; the CSS block was taken from the anchor through the identical copy in `tnt/order-preparation/consolidated`.

Disposable visual-iteration artifact, outside the spec-driven gates. Not a production reference. Downstream spec or design skills consume the consolidated output only.

## Variants

`index.html` is the showcase page (tooling, not a variant), regenerated from `.claude/skills/ui-mockup/templates/showcase.html` at consolidation. Each variant has a desktop screenshot `<variant>.png` (1280×800 viewport) and a mobile one `<variant>.mobile.png` (390×844), listed in the last column.

| File | Freezes | Screenshots |
| --- | --- | --- |
| `table.html` | One-row search bar: search, the four main filters inline (set, état, langue, finition) and a "Filtres" button with the active count; two active filters as chips below. Dense table of 25 lines (184 results). The price cell of "Orcish Bowmasters LTR #103" is being edited in place (value, validate, cancel, rule price, Entrée / Échap) in a rounded popover. | `table.png`, `table.mobile.png` |
| `filters-panel.html` | Same table with the "Tous les filtres" overlay open under the "Filtres" button: the eight filters (set, état, langue, finition, prix, quantité, date d'ajout, prix manuel), état and date active, footer "Tout effacer" / "Afficher les 184 résultats". No price edit in progress. Bottom sheet over a scrim below 768px. | `filters-panel.png`, `filters-panel.mobile.png` |
| `bulk-selection.html` | 24 of the 25 lines of the page selected (select-all box in mixed state). Selection bar: "Modifier le prix", "Modifier la quantité", "Retirer du stock", "Tout sélectionner (184 résultats)", "Tout désélectionner", and the note explaining that reserved cards cannot be removed. Toast "24 lignes modifiées · prix −5 %" with "Annuler Ctrl Z"; the selected prices already show the new value and "(manuel)". | `bulk-selection.png`, `bulk-selection.mobile.png` |
| `stock-sheet.html` | Stock sheet of "Ragavan, Nimble Pilferer MH2 #138 NM FR Foil" (opened from the card name or a click on the row): right column from 1024px, drawer with scrim below 1024px (same slot and responsive behaviour as the line history). Every attribute is editable: version ("Changer de version"), état, langue, finition, available quantity (stepper), price (manual, with the rule price and "Revenir au prix de la règle"), plus "Retirer du stock". Frozen with one unsaved change (quantité 3 → 4) and a sticky Annuler / Enregistrer footer. | `stock-sheet.png`, `stock-sheet.mobile.png` |
| `line-history.html` | History of "Ragavan, Nimble Pilferer MH2 #138 NM FR Foil": right column from 1024px, drawer with scrim below 1024px. Four entries (who, when, what, before, after), including an "Annulation" entry (4.6: an undo is itself logged). | `line-history.png`, `line-history.mobile.png` |
| `journal.html` | Global "Journal" view, section "Journal" current in the top bar. Filters: member, date, type of change; table of 16 changes over three days, bulk edits and sessions identified in "Détail". | `journal.png`, `journal.mobile.png` |
| `command-palette.html` | "Rechercher ou agir…" open over the table (page behind is `inert`). Empty query showing the four result kinds: order (4F7K highlighted), cards, screens, actions, with shortcuts. | `command-palette.png`, `command-palette.mobile.png` |

## Decisions

- **Scroll model: one scroll region at a time (reworked).** The earlier version let the page scroll *and* gave the table its own height-capped scroll box (plus a sticky history column with its own scroll). With `overscroll-behavior: contain`, the wheel got stuck in the table when it reached its end, and the page and table fought over the same gesture. Now:
  - **App shell from 768px wide and 576px tall** (`(min-width: 48rem) and (min-height: 36rem)`): the page never scrolls. Top bar, title and filters keep their natural height; the listing panel fills the remaining height (min 14rem) and only its table area (`.sm-scroll`) scrolls, both axes, with the header sticky and the selection bar and pager always visible. From 1024px the side panel (history or stock sheet) fills the same height as one scroll box, its head and footer pinned (sticky). `.se-main` keeps `overflow-y: auto` only as a safety valve for windows too short to fit the filters plus the minimum listing.
  - **Phones (< 768px) and short windows (< 576px tall)**: the page scrolls and the table grows to its full height. The table keeps only its horizontal scroll (sticky check box and card columns, `overscroll-behavior-x: contain` against swipe-back), so a vertical swipe always moves the page. Trade-off: the table header is not sticky in this mode.
  - Below 1024px the side panel stays a fixed drawer with a single scroll box, head and footer pinned.
  - Pattern of data-heavy back-offices (Linear, Airtable, Stripe dashboard lists): fixed chrome, one scroll region per pane. The filter area is now a single bar plus the chips row (the full filter list moved to an overlay), which gives the table back the height of a row of labelled filters.
- **Stock sheet footer buttons share one height**: "Annuler" and "Enregistrer" are both 2.75rem at every width (the primary button no longer inherits the 3.5rem `min-height` and the 1rem type of the anchor's large CTA), text centered, `type-sm`.
- **Table columns**: the check box and card columns are sticky on the left, so the card stays identifiable when the table is scrolled sideways on mobile. Below 768px the page itself has no horizontal scroll (checked at 390px).
- **Fits without sideways scroll** from 1024px (table) up to the 1366 and 1440px screens. With the history column open, the table scrolls sideways between 1024 and about 1440px: the history keeps the 1024px breakpoint of the anchor (column from 1024px, drawer below) rather than a larger one. To reconsider if staff use that width.
- **Filters: one-row search bar + overlay panel (reworked, to give the listing more height).** The row of eight labelled filters under the search is gone. The four main filters (set, état, langue, finition) sit to the right of the search as compact controls with an inline label (`Set Tous ▾`); the quick selects use short option text (set codes only), the panel keeps the full set names. A "Filtres" button with a funnel icon and the active count opens "Tous les filtres", an overlay anchored under the button (right-aligned, 42rem max, own scroll, closes with ×, Échap or a click outside) that lists all eight filters, the main four included. The active-filter chips stay under the bar. The main filters drop out one by one as space shrinks, through container queries on the filter panel (so opening the history or stock sheet narrows them too): finition below 72rem of panel width, then langue below 62rem, état below 52rem, set below 42rem (search + button only, the phone layout). Seen: all four at 1440px, three at 1280px, set + état at 900px, set only at 768px or at 1280px with the history open. Below 768px the panel is a bottom sheet over a scrim, with 44px targets. The filter area went from three rows to two (about 4.5rem more for the table at desktop sizes). Cosmetic JS only: panel open/close.
- **Top bar search field fixed (deviation from the anchor).** The anchor's "Rechercher ou agir…" field was too narrow between 1280 and 1440px (`clamp(12.5rem, 16vw, …)` gave about 12.8rem at 1280px): the label did not shrink and pushed the `Ctrl K` key past the field border. It now starts at 15rem (`clamp(15rem, 18vw, 18.75rem)`), the label truncates with an ellipsis, and the icon and the key never shrink. Below 1280px the field no longer collapses to icon + key: it keeps the placeholder (`clamp(11rem, 19vw, 15rem)`, truncated with an ellipsis when tight, about "Rechercher…" at 800px), the key stays visible down to 768px, and below 768px the existing mobile field takes over. `tnt/stock-entry/consolidated` still has the bug and is left as is (read-only anchor, a consolidated folder is not edited in place).
- **Select chevrons** are drawn (`appearance: none` + inline SVG) and inset by the control's own left padding, so the arrow sits as far from the right edge as the text from the left (the native arrow hugged the right edge). Applies to every select, journal included. The SVG stroke is the resolved value of `--tnt-color-text-secondary`, since a data URI cannot read custom properties.
- **Quantity cell** shows `réservée / disponible` (`1 / 3`), the available figure always bold and last so the bold column lines up when right-aligned; the header says so ("réservée / dispo.") and the cell carries the same words for screen readers. Only the available quantity is editable in the cell; the stock sheet edits it too. A line with 0 available and 1 reserved ("Counterspell MH2 #267 EX FR Foil") exists in the data.
- **Price cell** always carries "(règle)" or "(manuel)" as text. Manual prices use the accent text color as a secondary signal.
- **Edit in place** (price) **floats over the row**: the popover is absolutely positioned in its cell (vertically centered, right-aligned, `z-index` below the sticky header), and the cell keeps showing its current value underneath, so the row height and the column widths never change when editing starts. It overlaps the neighbouring rows and columns, like any popover.
- **Edit in place** (price): popover styled with tints and shadows only (lighter tinted surface, soft drop shadow, `radius-lg`), no coloured borders; the only accent is the validate button.
- **Stock sheet** (new): the card name is always a button with a pencil icon; the name is underlined on row hover and when the row is open; a click anywhere on the row (outside the cell buttons, checkbox and history button) opens the sheet. The sheet and the line history share the same slot: opening one closes the other. Below 1024px it is the same right drawer with scrim, full-width controls and ≥ 44px targets below 768px. "Retirer du stock" removes the available copies only and says that reserved ones stay (same rule as the bulk selection). Changing printing is a separate "Changer de version" action (not frozen). Cosmetic JS only: row click and drawer toggle.
- **Set column** has a wider left padding (`.sm-col-set`) so the set badge no longer hugs the card column.
- **Edit in place** (price), keys: input, validate, cancel, the rule price as a reference, `Entrée` / `Échap` shown on desktop and hidden below 768px (touch).
- **Held cards:** the "Retirer du stock" explanation is visible in the selection bar, not in a tooltip.
- **Journal types** (Ajout, Quantité, Attributs, Retrait, Prix, Annulation) are always written; the colored dot is a secondary signal.
- **Palette** shows the empty-query state, which lists one result of each kind. The typed behaviours (`4F7K` opens the order, card name opens its stock lines) are described in `ux.md` 4.4 and are not frozen separately. Shortcuts shown are only the ones `ux.md` already defines (`Ctrl+K`, `Ctrl+Z`, `?`, Entrée, Échap); screens and other actions have none yet.
- **DOM order = visual order at every width.** No CSS `order` anywhere in the variants. The history panel and its scrim come last in the DOM and are placed by the grid on desktop, as a fixed drawer below 1024px.
- **Vocabulary:** visible text says "version" where a printing is meant (no "impression"); finish is written on every line (Normal, Foil, Etched).

## Tokens

Source: `tnt/stock-entry/consolidated`. The `:root` block is copied; classes `se-*` (badges, keys, buttons, panels, top bar, image) are reused unchanged.

Tokens added for this screen (second `:root` block):

| Token | Value | Use |
| --- | --- | --- |
| `--tnt-size-history-col` | `23rem` | Line history column and drawer width |
| `--tnt-size-stock-table` | `60rem` | Minimum width of the stock table |
| `--tnt-size-journal-table` | `64rem` | Minimum width of the journal table |
| `--tnt-size-stock-thumb` | `2rem` | Card thumbnail in table rows |
| `--tnt-size-palette` | `38rem` | Command palette width |
| `--tnt-size-check-hit` | `2.75rem` | Hit area of row check boxes |
| `--tnt-color-scrim` | `color-mix(bg-sunken 78%)` | Veil behind the palette |
| `--tnt-color-row-selected` | `color-mix(accent 24%, bg-elevated)` | Selected table row |
| `--tnt-drawer-shadow` | shadow to the left | History drawer |

New component families (prefix `sm-`): `sm-filters` (search, selects, range, chips, type toggles), `sm-selbar` (selection bar), `sm-table` / `sm-scroll` (data table, sticky header and columns), `sm-cellbtn` and `sm-edit` (cells editable in place), `sm-kind` (journal type), `sm-history` and `sm-entry` (history), `sm-palette` (command palette), `sm-toast` (toast with undo, same as `op-toast` with a success marker).

## `data-testid` (ux.md 4.11)

`stock-search`, `filter-set`, `filter-condition`, `filter-language`, `filter-finish`, `filter-price-min`, `filter-price-max`, `filter-quantity`, `filter-date-added`, `filter-manual-price`, `filters-clear`, `filters-toggle`, `stock-table`, `stock-row`, `row-select`, `select-all-visible`, `select-all-results`, `clear-selection`, `selection-bar`, `bulk-price`, `bulk-quantity`, `bulk-remove`, `price-cell`, `price-input`, `price-confirm`, `price-cancel`, `quantity-cell`, `line-history-open`, `line-history`, `line-history-close`, `history-entry`, `journal-table`, `journal-entry`, `journal-search`, `journal-filter-member`, `journal-filter-date`, `journal-filter-type`, `command-palette-trigger`, `command-palette`, `command-palette-input`, `command-palette-option`, `undo-toast`, `toast-undo`, `pager`, `orders-to-prepare-count`.

## Faked or simplified

- Table, filters, pagination, sort buttons, history and palette are static; cosmetic script only toggles the filter disclosure, the history drawer and the mixed state of the select-all box.
- The "État" and "Ajoutée" selects show a chosen option ("NM, EX", "7 derniers jours") instead of a real multi-select and date range.
- Sample data (184 results, 1 842 lines, staff names, order 9C2M, journal entries) is invented. The 4F7K order is the one of the cart and order-preparation mockups.
- No hover preview of the card image in the table (a 2rem thumbnail is always visible); the large preview is left to the implementation.
- Three cards without a correct illustration (Dragon's Rage Channeler, Grief, Endurance) use a labelled 63:88 placeholder, as asked by the plan.
- Open follow-ups: price modes of the bulk "Modifier le prix" (fixed value, percentage, back to the rule) and the quantity editor are not mocked as open panels; the impact preview of pricing rules on stock lines (8.13) is out of scope.
