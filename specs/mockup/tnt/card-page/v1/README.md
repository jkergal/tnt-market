# Card page mockup (storefront), v1

responsive: mobile-first (768px, 1024px, 1280px). Breakpoints are the Tailwind defaults (`md`, `lg`, `xl`) written in rem, as in `tnt/stock-entry/consolidated` and `tnt/search-results/consolidated`: the project still defines no custom breakpoint. Checked at 320, 390, 768, 1024 and 1440px.

design system: the one of `tnt/stock-entry/consolidated` ("Garnet Refined", read-only anchor), plus the storefront frame, density and `--tnt-sf-*` tokens of `tnt/search-results/consolidated` (second read-only anchor). The `:root` blocks, base rules, atoms, header, footer and `sf-tile` are copied from `search-results/consolidated/results.html` (filters, toolbar, pagination, empty state and colour glow rules were dropped, they do not exist on this screen). No new benchmark was run.

Screen: "Fiche carte", ux.md 8.3 (and 8.8 for the condition description).

## Variants

Static, self-contained HTML (inline `<style>`, images in `assets/`). Visible copy is French. `index.html` is the showcase page, not a variant. No script: the foil preview and the flip control are pure CSS (`:has()` on native radio inputs).

| File | Frozen state |
| --- | --- |
| `in-stock.html` | Ragavan, Nimble Pilferer, MH2 #138. Five stock lines (Normal NM FR, Normal NM EN, Normal EX EN, Foil NM EN, Foil EX EN) sorted by finish then condition, steppers capped at the available quantity ("Plus que 1" locks the stepper at 1), "Ajouter". The Foil NM line is selected, so the image carries the foil effect (and the "Aperçu Foil" label). The condition description of the first line is open (ux 8.8). "Aussi en stock": three `sf-tile` for MH2 #315, H2R #11 and MUL #21. Printing gallery of the five printings with their stock badge (PMH2 #138s is "Épuisé"), card details, Cardmarket reference prices with date and finish. |
| `printing-no-stock.html` | Same card, PMH2 #138s (Promo prerelease), no stock: "Aucun exemplaire de cette impression en stock" and "Autres impressions en stock" (four tiles). Gallery marks this printing as current and "Épuisé". |
| `double-faced.html` | Fable of the Mirror-Breaker // Reflection of Kiki-Jiki, NEO #141, with the Recto / Verso control (native radios, clickable without script; the back face is a labelled 63:88 placeholder). Details list both faces. Normal NM EN line selected (no foil effect). No other printing in stock. |
| `sold-out-everywhere.html` | Counterspell, MH2 #267: "Épuisé dans toutes les impressions", links to arrivals and search, Cardmarket reference prices, gallery of three printings all "Épuisé" (7ED #66 and MMQ #69 are placeholders). |

## Layout

DOM order equals visual order at every width inside `main` (no `order`, no grid placement that moves content):

1. back link, 2. card image (with flip control for double-faced cards), 3. name and printing line, 4. stock table, 5. "Aussi en stock", 6. printing gallery, 7. details, 8. Cardmarket reference price (in `sold-out-everywhere` it sits right after the notice, because the stock table is empty).

| Width | Behaviour |
| --- | --- |
| < 768px | Single column, image capped at 15rem and centered. Stock lines are cards on three rows: radio, badges and price; availability; stepper and a full-width "Ajouter" (44px targets, 48px for the button). Gallery auto-fills 6.5rem columns. Condition description is a bottom sheet. |
| 768px – 1023px | Image column (`clamp(12rem, 28vw, 20rem)`, sticky) next to the content. Rows keep the stacked layout. Details in two columns. Description is still a bottom sheet. |
| 1024px – 1279px | Description becomes a popover under the badge. Details and reference price side by side (2fr / 1fr), gallery full width. Labels of Compte and Panier appear (frame). |
| ≥ 1280px | Stock line fits on one row: radio, badges, price, availability, stepper, "Ajouter". |

### Header DOM order (decision)

As asked, the header DOM is written in the mobile visual order: menu, logo, Compte, Panier, search, then the "Arrivages" nav (hidden below 768px). On desktop the grid areas put the search in the middle, so the keyboard order (logo, Compte, Panier, search, Arrivages) differs from the visual one there. This is the accepted trade-off of the brief (no `order`); the search anchor keeps `/` as its shortcut. Same fix still to apply in `search-results/consolidated`.

## Behaviour notes

- **Foil effect**: `.cp-sheen` over the image, only `opacity` (layer pulse, show/hide) and `transform` (a sweeping band) are animated. It shows only when a Foil line is selected (`:has(input[data-finish="foil"]:checked)` on the radio of the line) and stops under the existing `prefers-reduced-motion` rule (the tint stays, the band is parked outside the card). The finish is always written too: on the line and in the "Aperçu Foil" label.
- **Line selection**: the round radio of each line (44px target, accessible name with condition, language, finish and price) selects the line shown on the image. It is not required to add to the cart.
- **Condition description** (ux 8.8): the badge is a 44px button (`aria-haspopup="dialog"`). The open dialog shows the name, a short description and the link to the condition guide. It has no scrim and does not trap focus (`aria-modal="false"`), so the page stays readable; in a real build a bottom sheet may get one.
- **Printing gallery**: links, one per printing, each with its own URL (ux 8.3). The current one is `aria-current`. Arrow-key roving is not frozen (to build with the design-system selection grid).
- **"Aussi en stock" tiles** follow `sf-tile` (stretched link on the name, no picker, no finish badge, no "+ N autres versions": a tile here is one printing). The finish is written in the price label ("À partir de · Foil") because ux principle 2.3 requires it on every price. The type slot carries the treatment (Borderless, Timeshifts, Showcase).
- **Not frozen**: the stock skeleton while stock loads (reuse the `refining.html` skeleton of `search-results`, same boxes as the real rows), the stock error with "Réessayer", the add-to-cart confirmation with "Voir le panier", the open menu, hover states.

## Tokens added (second `:root` block, none in the anchors)

`--tnt-sf-card-col` (image column, `clamp(12rem, 28vw, 20rem)`), `--tnt-sf-art-max` (15rem, mobile image cap), `--tnt-sf-pop-width` (19rem), `--tnt-sf-sheet-shadow`, `--tnt-sf-sheen-duration` (3.2s) and `--tnt-sf-sheen-band` (foil band gradient built from `--tnt-color-foil-*`). No new colour, no new primitive. Removed from the inherited storefront block because unused here: mana colours and glows, filter sidebar width, drawer width and shadow, dim opacity.

## Components introduced here

`cp-row` (stock line), `cp-stepper` (44px version of the back-office stepper, capped), `cp-radio`, `cp-cond-btn` + `cp-pop` (condition popover / bottom sheet), `cp-art` + `cp-sheen` (image with foil effect), `cp-flip` (face control), `cp-print` (gallery item), `cp-panel`, `cp-notice`, `cp-dl`, `cp-legal`, `cp-ref-list`. Condition, language and finish badges are the anchor atoms enlarged to 24px height and 13px text inside stock lines (storefront density).

## Simplified or faked

- Prices, quantities, set names, collector totals, legalities, Cardmarket figures, dates, address and hours are sample data. Oracle texts are paraphrased in French, card names stay English (ux 4.1: no French name in the sample data).
- Only the illustrations available in the anchor are used; Reflection of Kiki-Jiki, Counterspell 7ED #66 and MMQ #69 are labelled placeholders.
- Mana symbols are not used here (cost is written as text, `{R}`); real assets to come at implementation.

Disposable visual-iteration artifact, outside the spec-driven gates: no story needed, not a production reference. Downstream spec or design skills consume the consolidated output.
