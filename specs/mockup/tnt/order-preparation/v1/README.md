# Order preparation mockup (back-office), v1

responsive: desktop+mobile (768px, 1024px, 1280px). Breakpoints are the Tailwind defaults (`md`, `lg`, `xl`) written in rem, as in the anchor: the project still defines no custom breakpoint. Checked at 390, 768, 1024, 1280, 1366×650 and 1440px (no horizontal page scroll at any of them).

design system: the one of `tnt/stock-entry/consolidated` ("Garnet Refined", read-only anchor). The `:root` block, base rules, atoms (set code, condition, language, finish badges, key cap, count), card image, back-office top bar (3.5rem, current section "Commandes" marked in text and by an underline, order counter, `[menu] [logo] [Rechercher ou agir…] [avatar]` header below 768px), panel and the button families (`se-btn-primary`, `se-btn-secondary`, `se-ghost-btn`) are copied from `mixed-batch.html` without change. No new benchmark was run.

Screen: "Préparation de commande", ux.md 8.12 (decision D17, assumptions A4, A5, A11, A12). Visible copy says **version**, never "impression", for cards (the only "Imprimer" is the print action). The demo order is the same as `tnt/cart/consolidated`: order 4F7K, 3 lines, 4 cards, 144,00 €, customer Camille Laurent (sample data).

## Variants

Static, self-contained HTML (inline `<style>`, images in `assets/`). Visible copy is French. `index.html` is the showcase page, not a variant. No script.

| File | Frozen state |
| --- | --- |
| `partially-picked.html` | Status "Reçue". Pick list sorted by set then number, split in "À préparer (2)" (Ragavan MH2 #138 Foil, Fable NEO #141 ×2) and "Préparées (1)" (Sheoldred DMU #107, checked, moved to the bottom, thumbnail dimmed). Progress 1 / 3. "Marquer prête à retirer" is a secondary button with a hint. Details: customer, e-mail with the "Email non vérifié" badge, date, content, total, payment, "Annuler la commande". |
| `all-picked.html` | The three lines are checked and grouped under "Préparées (3)". A success notice says all lines are prepared. Progress 3 / 3 and "Marquer prête à retirer" is now the primary (garnet) action. |
| `missing-line.html` | Ragavan MH2 #138 was just marked "Manquante": it left the list, the order shows 2 lines · 3 cards · 83,00 € (was 144,00 €), the details panel records the missing line, and a toast "Manquante : … retirée de la commande. Stock ajusté." offers "Annuler" (`Ctrl Z`). The toast is fixed at the bottom (above the sticky action bar below 1024px, bottom-left on desktop). |
| `print.html` | Printable pick sheet. On screen: a paper-coloured sheet on the dark frame, with "Retour à la commande" and "Imprimer". Content: "Liste de préparation", order number 4F7K in very large type (`--tnt-size-print-number`), customer (with "Email non vérifié"), date, content, amount due, one line per card with a "Pris" box and a "Manq." box, set, number, name, condition, language, finish (written) and quantity. `@media print` hides the top bar, the toolbar and the skip link, drops the sheet frame and uses `@page { size: A4; margin: 12mm }`. Checked with print media emulation. |

## Layout

DOM order equals visual order at every width inside `main`, no CSS `order`, no placement that changes reading order: header, pick list, progress and status action, order details. The only block that changes place by width is the progress and action panel: written after the pick list, it is a sticky bottom bar below 1024px and the top of the right column from 1024px (the grid puts the aside in column 2, reading order is unchanged).

| Width | Behaviour |
| --- | --- |
| < 768px | One column. A line is: checkbox (44px target), thumbnail, set + number, name, badges, quantity, then a 44px "Manquante" button on a second row. The whole line is the checking target (the label is stretched over the line), the button sits above it. The progress and "Marquer prête à retirer" form a sticky bar (safe area honoured). Header `[menu] [logo] [Rechercher ou agir…] [avatar]`. |
| 768px – 1023px | One column. A line is one row: checkbox, thumbnail, details, quantity, "Manquante". Sticky bar kept, wider. Top bar loses its labels. |
| ≥ 1024px | Two columns (list, then a 22rem right column holding the progress panel and the details). The right column is sticky when the viewport is at least 50rem high, otherwise the page scrolls. Top bar labels come back progressively above 1280px (as in the anchor). |

## Behaviour notes

- **Picking**: click anywhere on a line, or Space on the focused checkbox, checks it. Checked lines move to the bottom group and are dimmed (the thumbnail is faded, text keeps its contrast); the check mark and the group title carry the state, not colour alone. A checked line has no "Manquante" button, uncheck it first.
- **Sort**: default "Set puis numéro" (A12); "Nom" and "État" are in the select, not frozen.
- **Status action**: always visible; primary only when everything is checked (8.12). "Marquer retirée" (at the counter, status "Prête à retirer") and the read-only completed/cancelled orders are not mocked.
- **Cancel**: "Annuler la commande" is in the details panel, with a note about releasing the held copies and the 10 s undo (4.6).
- **Not frozen**: loading skeleton, error with "Réessayer", the other statuses, customer notification when a line is missing or the order is ready (A6, open), the keyboard shortcuts panel, hover and focus states, the open menu.

## Tokens added (second `:root` block, none in the anchor)

Primitives `--tnt-primitive-paper-0`, `--tnt-primitive-ink-900`, `--tnt-primitive-ink-700`, `--tnt-primitive-ink-400`; semantics `--tnt-color-print-paper`, `--tnt-color-print-ink`, `--tnt-color-print-muted`, `--tnt-color-print-rule` (the print sheet only); component sizes `--tnt-size-order-aside` (22rem), `--tnt-size-pick-box` (1.5rem), `--tnt-size-pick-thumb` (3rem), `--tnt-size-print-number` (`clamp(4.5rem, 22vw, 9rem)`); `--tnt-bar-shadow` (sticky bar shadow). No new colour in the app theme.

## Components introduced here

`op-line` (pick line, with `--done`), `op-check` / `op-box` (large checkbox), `op-missing`, `op-qty`, `op-group-head`, `op-banner`, `op-actions` (panel that becomes a sticky bar), `op-meter`, `op-dl` (details list), `op-unverified` (e-mail badge), `op-cancel`, `op-toast`, `op-status`, and the print sheet (`op-sheet*`, `op-pbox`). Panels, badges, key caps and buttons are reused from the anchor.

## Test identifiers

`order-number`, `order-status`, `pick-list`, `pick-group-todo`, `pick-group-done`, `pick-line`, `pick-checkbox`, `pick-missing`, `pick-sort`, `print-order`, `order-actions`, `order-progress`, `mark-ready`, `all-picked-notice`, `order-details`, `customer-name`, `customer-email`, `email-unverified`, `order-total`, `missing-lines`, `cancel-order`, `undo-toast`, `toast-undo`, `back-to-orders`, `orders-to-prepare-count`, `command-palette-trigger`, and on the print sheet `print-sheet`, `print-order-number`, `print-lines`, `print-line`, `print-trigger`, `back-to-order`.

## Verification

Checked in Chromium (Playwright, throw-away captures in `.scratch/`): the four variants at 390×844, 768×1024, 1024×768, 1280×800, 1366×650 and 1440×900, no horizontal page scroll; print media emulation of `print.html`. Static checks on the four files: no orphan class, no duplicate id, no hex outside `:root`, no `var(--tnt-primitive-*)` outside the token tiers, no `order` property, visible copy in French.

## Simplified or faked

- Order, customer, e-mail, dates and prices are sample data; names stay English (ux 4.1). Only illustrations of the anchor are used (Ragavan MH2 #138, Fable NEO #141, Sheoldred DMU #107).
- The three lines are few for a real pick list; sorting and the dimmed group are shown with them.
- The printed page has no storage location column (not in the data model of the UX document).
- The sticky bar and the toast are `position: fixed` or `sticky`, so a full-page screenshot shows them mid-page.

Disposable visual-iteration artifact, outside the spec-driven gates: no story needed, not a production reference. Downstream spec or design skills consume the consolidated output.
