# Stock management mockup — v1 (back-office, section 8.10 of `.project/ux.md`)

responsive: desktop+mobile (768px, 1024px, 1280px) — Tailwind defaults (`md`, `lg`, `xl`), written in rem. The project defines no custom breakpoint.

design system: tokens copied from `tnt/stock-entry/consolidated` ("Garnet Refined", read-only anchor). No new benchmark, no new palette. The back-office frame (top bar 3.5rem, mobile header `[menu] [logo] [Rechercher ou agir…] [avatar]`) is the one of the anchor; the CSS block was taken from the anchor through the identical copy in `tnt/order-preparation/consolidated`.

Disposable visual-iteration artifact, outside the spec-driven gates. Not a production reference. Downstream spec or design skills consume the consolidated output only.

## Variants

`index.html` is the showcase page (tooling, not a variant).

| File | Freezes |
| --- | --- |
| `table.html` | Search and the eight filters (set, état, langue, finition, prix, quantité, date d'ajout, prix manuel), two active filters as chips. Dense table of 25 lines (184 results). The price cell of "Orcish Bowmasters LTR #103" is being edited in place (value, validate, cancel, rule price, Entrée / Échap). |
| `bulk-selection.html` | 24 of the 25 lines of the page selected (select-all box in mixed state). Selection bar: "Modifier le prix", "Modifier la quantité", "Retirer du stock", "Tout sélectionner (184 résultats)", "Tout désélectionner", and the note explaining that reserved cards cannot be removed. Toast "24 lignes modifiées · prix −5 %" with "Annuler Ctrl Z"; the selected prices already show the new value and "(manuel)". |
| `line-history.html` | History of "Ragavan, Nimble Pilferer MH2 #138 NM FR Foil": right column from 1024px, drawer with scrim below 1024px. Four entries (who, when, what, before, after), including an "Annulation" entry (4.6: an undo is itself logged). |
| `journal.html` | Global "Journal" view, section "Journal" current in the top bar. Filters: member, date, type of change; table of 16 changes over three days, bulk edits and sessions identified in "Détail". |
| `command-palette.html` | "Rechercher ou agir…" open over the table (page behind is `inert`). Empty query showing the four result kinds: order (4F7K highlighted), cards, screens, actions, with shortcuts. |

## Decisions

- **Table scrolls in its own container, never the page.** `.sm-scroll` is the only scrolling box (both axes, sticky header). The check box and card columns are sticky on the left, so the card stays identifiable when the table is scrolled sideways on mobile. Below 768px the page itself has no horizontal scroll (checked at 390px).
- **Fits without sideways scroll** from 1024px (table) up to the 1366 and 1440px screens. With the history column open, the table scrolls sideways between 1024 and about 1440px: the history keeps the 1024px breakpoint of the anchor (column from 1024px, drawer below) rather than a larger one. To reconsider if staff use that width.
- **Filters** are always visible from 768px. Below 768px a "Filtres (2)" button opens them (closed state frozen); the active filters stay visible as chips at every width.
- **Quantity cell** shows `disponible / réservée` (`3 / 1`); the header says so and the cell carries the same words for screen readers. Only the available quantity is editable. A line with 0 available and 1 reserved ("Counterspell MH2 #267 EX FR Foil") exists in the data.
- **Price cell** always carries "(règle)" or "(manuel)" as text. Manual prices use the accent text color as a secondary signal.
- **Edit in place** (price): input, validate, cancel, the rule price as a reference, `Entrée` / `Échap` shown on desktop and hidden below 768px (touch).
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
