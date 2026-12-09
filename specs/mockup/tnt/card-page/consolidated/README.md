consolidated_on: 2026-12-07

> Winning direction: `v1/` (the only version). Sections below are the former v1 README, kept as the record of what changed, with the quick fixes folded in. Where they say "variants", they mean the four files of this folder.

Artifacts: the four variants, `index.html` (showcase, not a variant), one desktop (`<variant>.png`, 1280x800) and one mobile (`<variant>.mobile.png`, 390x844) full-page screenshot per variant, `design-tokens.md`, `design-tokens.json` and `design-components.md` (proposals, never applied to the real design system). Screenshots show the frozen state only (no hover, no open condition description).

# Card page mockup (storefront), consolidated

responsive: mobile-first (768px, 1024px, 1280px). Breakpoints are the Tailwind defaults (`md`, `lg`, `xl`) written in rem, as in `tnt/stock-entry/consolidated` and `tnt/search-results/consolidated`: the project still defines no custom breakpoint. Checked at 320, 390, 768, 1024 and 1440px.

design system: the one of `tnt/stock-entry/consolidated` ("Garnet Refined", read-only anchor), plus the storefront frame, density and `--tnt-sf-*` tokens of `tnt/search-results/consolidated` (second read-only anchor). The `:root` blocks, base rules, atoms, header, footer and `sf-tile` are copied from `search-results/consolidated/results.html` (filters, toolbar, pagination, empty state and colour glow rules were dropped, they do not exist on this screen). No new benchmark was run.

Screen: "Fiche carte", ux.md 8.3 (and 8.8 for the condition description).

Visible copy says **version**, not "impression".

## What changed

- One section does the job the tiles and the gallery were both doing. "Autres versions en stock" is a single horizontal rail of other versions that are actually in stock (the current version is not repeated). Ragavan's pages freeze ten of them, so the row scrolls sideways at desktop width as well as on a phone. `sold-out-everywhere` has no rail, because nothing is in stock. `double-faced` keeps a one-line empty notice in that same role.
- Stock rows are not selectable. Every line already has its own "Ajouter". The foil sheen and the "Aperçu Foil" label left with that selection. Foil stays written on the line (badge and price).
- The Verso icon is the horizontal mirror of the Recto icon (`scaleX(-1)`, origin at the center).
- Quick fixes folded in: the Cardmarket reference price panel was removed from every variant (markup and CSS); the stock-row badge inset is aligned with the panel heading; other-version prices no longer say Normal/Foil; the footer language switch is stacked under its link; the empty "other versions" state has vertical space around it below desktop.

## Variants

Static, self-contained HTML (inline `<style>`, images in `assets/`). Visible copy is French. `index.html` is the showcase page, not a variant. No script: the flip control is pure CSS (`:has()` on native radio inputs).

| File | Frozen state |
| --- | --- |
| `in-stock.html` | Ragavan, Nimble Pilferer, MH2 #138. Five stock lines (Normal NM FR, Normal NM EN, Normal EX EN, Foil NM EN, Foil EX EN) sorted by finish then condition, steppers capped at the available quantity ("Plus que 1" locks the stepper at 1), "Ajouter" on every line, no row selection. The condition description of the first line is open (ux 8.8). Full-width rail of ten other in-stock versions (the regular MH2 #138 is the page itself, so it is absent). Card details. |
| `printing-no-stock.html` | Same card, PMH2 #138s (Promo prerelease), no stock: "Aucun exemplaire de cette version en stock" and the same kind of rail, ten other in-stock versions, including MH2 #138. |
| `double-faced.html` | Fable of the Mirror-Breaker // Reflection of Kiki-Jiki, NEO #141, with the Recto / Verso control (native radios, clickable without script; Verso icon mirrored; the back face is a labelled 63:88 placeholder). Details list both faces. "Autres versions en stock" says there is no other version in stock. |
| `sold-out-everywhere.html` | Counterspell, MH2 #267: "Épuisé dans toutes les versions", links to arrivals and search. No version rail. |

## Layout

DOM order equals visual order at every width inside `main` (no `order`, no grid placement that moves content):

1. back link, 2. card image (with flip control for double-faced cards), 3. name and version line, 4. stock table (or the no-stock notice), 5. "Autres versions en stock" when there is something to show (full width, under the hero; on `double-faced` the empty sentence stays in the content column), 6. details.

| Width | Behaviour |
| --- | --- |
| < 768px | Single column, image capped at 15rem and centered. Stock lines are cards on three rows: badges and price; availability; stepper and a full-width "Ajouter" (44px targets, 48px for the button). The version rail scrolls sideways (10.5rem cards, the next card peeks). Condition description is a bottom sheet. |
| 768px – 1023px | Image column (`clamp(12rem, 28vw, 20rem)`, sticky) next to the content. Rows keep the stacked layout. The rail stays full width under the hero and still scrolls. Details in two columns. Description is still a bottom sheet. |
| 1024px – 1279px | Description becomes a popover under the badge. The version rail spans the full width. Labels of Compte and Panier appear (frame). |
| ≥ 1280px | Stock line fits on one row: badges, price, availability, stepper, "Ajouter". The rail still scrolls: ten 10.5rem cards do not fit the container. |

### Header DOM order (decision)

The header DOM is written in the mobile visual order: menu, logo, Compte, Panier, search, then the "Arrivages" nav (hidden below 768px). On desktop the grid areas put the search in the middle, so the keyboard order (logo, Compte, Panier, search, Arrivages) differs from the visual one there. This is the accepted trade-off of the brief (no `order`); the search anchor keeps `/` as its shortcut. Same fix still to apply in `search-results/consolidated`.

## Behaviour notes

- **Stock lines**: not a radiogroup. Each line is badges, price, availability, a capped stepper and "Ajouter". Nothing on the row changes the card image.
- **Condition description** (ux 8.8): the badge is a 44px button (`aria-haspopup="dialog"`). The open dialog shows the name, a short description and the link to the condition guide. It has no scrim and does not trap focus (`aria-modal="false"`), so the page stays readable; in a real build a bottom sheet may get one.
- **Other versions**: one link per in-stock version, in a horizontal rail (`overflow-x: auto`, `scroll-snap-type: x proximity`, thin scrollbar, `overscroll-behavior-x: contain`). The whole card is the link. The treatment sits under the set code (Borderless, Retro, Timeshifted, Showcase, …). Several cards reuse the five Ragavan photos already in `assets/`; the set code and treatment distinguish them.
- **Flip control**: Recto uses `#i-flip`. Verso uses the same symbol with `.cp-flip-back` (`scaleX(-1)`), so the two arrows are mirrors.
- **Not frozen**: the stock skeleton while stock loads (reuse the `refining.html` skeleton of `search-results`, same boxes as the real rows), the stock error with "Réessayer", the add-to-cart confirmation with "Voir le panier", the open menu, hover states.

## Tokens added (second `:root` block, none in the anchors)

`--tnt-sf-card-col` (image column, `clamp(12rem, 28vw, 20rem)`), `--tnt-sf-art-max` (15rem, mobile image cap), `--tnt-sf-pop-width` (19rem) and `--tnt-sf-sheet-shadow`. No new colour, no new primitive.

## Components introduced here

`cp-row` (stock line), `cp-stepper` (44px version of the back-office stepper, capped), `cp-cond-btn` + `cp-pop` (condition popover / bottom sheet), `cp-art` (card image), `cp-flip` (face control, with `cp-flip-back` on Verso), `cp-version` (one card in the horizontal rail), `cp-panel`, `cp-notice`, `cp-dl`, `cp-legal`. Condition, language and finish badges are the anchor atoms enlarged to 24px height and 13px text inside stock lines (storefront density).

## Simplified or faked

- Prices, quantities, set names, collector totals, legalities, dates, address and hours are sample data. Oracle texts are paraphrased in French, card names stay English (ux 4.1: no French name in the sample data).
- Only the illustrations available in the anchor are used; Reflection of Kiki-Jiki, Counterspell 7ED #66 and MMQ #69 are labelled placeholders.
- Mana symbols are not used here (cost is written as text, `{R}`); real assets to come at implementation.

Disposable visual-iteration artifact, outside the spec-driven gates: no story needed, not a production reference. Downstream spec or design skills consume the consolidated output.
