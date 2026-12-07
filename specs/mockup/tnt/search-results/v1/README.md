# Search results mockup (storefront), v1

responsive: mobile-first (768px, 1024px, 1280px; the last one only changes the tile name size). Breakpoints are the Tailwind defaults (`md`, `lg`, `xl`) written in rem, same as `tnt/stock-entry/consolidated`: the project still defines no custom breakpoint. Checked at 320, 390, 768, 1024 and 1440px.

design system: the one of `tnt/stock-entry/consolidated` ("Garnet Refined", read-only anchor). The `:root` block, the base rules and the atoms (set, condition, language and finish badges, key cap, count, card image, skip link, icons) are copied verbatim from `mixed-batch.html`. No new benchmark was run.

This is the first storefront screen. It defines the **storefront frame** and the **storefront density** that `tnt/card-page`, `tnt/home` and `tnt/cart` reuse as is.

## Variants

All files are static, self-contained HTML (inline `<style>`, images in `assets/`, no JS). Visible copy is French. `index.html` is the showcase page, not a variant.

| File | Frozen state |
| --- | --- |
| `results.html` | Query `ragavan`, filters Rouge and Créature, 128 cards, relevance sort, 12 tiles (10 in stock, 2 "Épuisé"), compact printing picker with "+N" (Ragavan: MH2 #138, MH2 #315, H2R #11, MUL #21, PMH2 #138s), pagination on page 1 of 11. |
| `empty.html` | 0 results with 5 active filters (En stock seulement, Rouge, Créature, Langue JA, État NM): one-click removal of each filter, "Tout effacer", supported query forms. |
| `refining.html` | Same as `results` after "Foil" was added: the grid and pagination are replaced by 12 animated skeleton tiles (see "Skeleton loading" below), a progress bar sits on top of the results and "Mise à jour…" shows next to the count. `aria-busy="true"`; the skeleton list and pagination are `aria-hidden`. |
| `filters-drawer-mobile.html` | Filters drawer open with "Filtres (3)" and "Voir 54 résultats". The drawer is a right-hand dialog below 1024px; from 1024px the filters are an inline sidebar and the drawer chrome (header, footer, scrim) is hidden, so the file then looks like `results` with Foil pending. Most useful below 768px. |

## Storefront frame (reused by the other storefront screens)

- **Header.** Skip link, then a 2px garnet top rule and two rows, at every width:
  1. bar: `[menu]` (below 768px) · logo + "TNT" · "Arrivages" (from 768px) · "Compte" · "Panier" with its count. Labels of Compte and Panier appear from 1024px, icons only before. Targets are 44px.
  2. search bar, always visible: `role="search"`, 48px, `type="search"`, 16px text, clear button, `/` key cap (from 768px), submit button (icon only below 768px).
  The menu is closed (its content is not frozen). Search sits under the bar on desktop too, so the DOM order (menu, brand, nav, account, cart, search) is the visual order at every width and no `order` is needed. This differs from the one-row sketch of ux.md 8.2: to be confirmed.
- **Footer.** Address, opening hours, contact, condition guide (the 7 badges plus a link) and the FR / EN switch (`radiogroup`). 1 column, 2 from 768px, 4 from 1024px. Address, hours and contact are invented sample data.
- **Page.** `max-width` 90rem, fluid gutter `clamp(1rem, 4vw, 2rem)`.

## Storefront density

16px body text (the back-office uses 14px), `--tnt-control-height-lg` (44px) targets by default. From 1024px, where a pointer is assumed, the filter toggles, picker chips and chips drop to 36px (above the WCAG 2.2 AA floor of 24px). Tiles are on `--tnt-panel-bg` with `--tnt-radius-lg`; filters are plain facets with dividers. Palette, radii (lg containers, md controls, sm atoms) and borders follow the anchor.

## Layout and breakpoints

| Width | Layout |
| --- | --- |
| < 768px | 2-column tile grid. Toolbar: count, then "Filtres (n)" and sort side by side, then the sort note. Active filters: "En stock seulement" toggle, then chips in one row that scrolls inside itself. Pagination shows 1, 2, …, 11. Filters in a right drawer. |
| 768px – 1023px | Auto-fill grid (`minmax(10.25rem, 1fr)`, 3 columns at 768px). Count, "Filtres", sort on one row. Chips wrap. Page 3 appears. Filters still in the drawer. |
| ≥ 1024px | Filters become a 16rem sidebar (facets as `<details>`, Couleurs, Type and Finition open). The "Filtres" button disappears. Sort sits on the right of the count. Labels of Compte and Panier appear. |

Reading order equals visual order at every width (no `order`, no grid placement that moves content). The sidebar comes first in the DOM because on desktop it is on the left and below 1024px it is out of the flow.

## Components introduced here

- `sf-tile`: result tile. The whole tile opens the card page through a stretched link on the name (`::after`); the picker sits above it. Image link is `aria-hidden` and not focusable. Stock line (`sf-stock--in|low|out`) has a dot (filled or hollow) and always its text. Sold-out tiles dim the image to 50%, keep the name readable, show no "À partir de" and may show the Cardmarket reference with its label.
- `sf-picker`: compact printing picker, the selected printing first. A container query shows 1, 2 or 3 printings and the matching "+N" depending on the tile width (11.5rem and 15rem). Selection is `aria-pressed`.
- `sf-toggle`, `sf-chip`, `sf-check`, `sf-select`, `sf-field`, `sf-btn`, `sf-page`: storefront controls built from the anchor's tokens.
- `sf-filters`: sidebar below the drawer breakpoint is a `role="dialog"` with sticky head and foot; `sf-scrim` behind it.

## Tokens added (all in a second `:root` block, none in the anchor)

`--tnt-sf-gutter`, `--tnt-sf-container` (90rem), `--tnt-sf-search-height` (3rem), `--tnt-sf-filters-width` (16rem), `--tnt-sf-tile-min` (10.25rem), `--tnt-sf-drawer-width`, `--tnt-sf-scrim`, `--tnt-sf-skeleton-base` (`bg-control`), `--tnt-sf-skeleton-shine` (`border-default`), `--tnt-sf-skeleton-duration` (1.6s), `--tnt-sf-shadow-drawer`. No new colour and no new primitive. (`--tnt-sf-dim-opacity` was removed: the refining state no longer dims stale tiles.)

## Skeleton loading (`refining.html`)

Replaces the previous "dimmed stale tiles" treatment.

- **Same boxes as the real tile.** Skeleton tiles reuse `sf-tile`, `sf-tile-media`, `sf-tile-body`, `sf-tile-name|type|price`, `sf-stock`, `sf-finishes` and `sf-picker`, so padding, gaps, type scale and line heights come from the real CSS. Only the content is swapped for blocks (`sk`, `sk-badge`, `sk-btn`, `sk-card`). Measured in a browser at 1000px: every skeleton tile is the same size as the matching tile of `results.html` (188 × 479 px, 460 px for the last one), card included (63:88).
- **Content shapes.** Card silhouette (title bar, art window, text box), 1 or 2 name lines, type line, "À partir de" label + price + finish badge, stock dot + text, finish badges, printing button (36px from 1024px, 44px before, like `sf-print`). Widths vary per tile so the grid does not look stamped. 12 tiles like page 1; pagination is replaced by 6 button-sized blocks and a status line.
- **Animation.** One shimmer sweep (`sf-shimmer`, 1.6s, `ease-in-out`) on a `bg-control` base, staggered per tile by four negative delays so a soft wave travels across the grid. With `prefers-reduced-motion` the existing global rule stops it and the blocks stay static.
- **Kept live during refresh.** Header, filters, count ("Mise à jour…"), sort and active chips stay interactive; only the results area is a placeholder.
- **Not frozen.** The hand-off from skeleton to real tiles, and the skeleton for the first load of a page (same markup would apply).

## Decisions and deviations to review

- **"En stock seulement" is unchecked in `results`.** The brief asked for it checked and for at least one "Épuisé" tile, which cannot both be true (the filter hides sold-out cards). The tile state wins: with the filter off and in-stock-first sorting, the 10 in-stock cards come first and the 2 sold-out ones close page 1. The stock-only filter is checked in `empty` and is a facet of the drawer count elsewhere.
- **Counts differ from the brief.** `results` says 128 cards. The drawer says "Voir 54 résultats" (not 128) because Foil is pending there, and shows "Filtres (3)" in its header while the button behind it reads "Filtres (2)" (the applied state). In `empty` the count is "Filtres (5)".
- **Mana colours are text chips** (Blanc, Bleu, Noir, Rouge, Vert), because the palette has no mana colours and colour must never be the only signal. A set of mana colours would be a new token family.
- **Tiles contain more than red creatures** (Sheoldred, Atraxa…) because the sample illustrations are limited. The colour filter is faked.
- **Five tiles use the labelled 63:88 placeholder**: Goblin Guide and Monastery Swiftspear have no sample illustration, and Dragon's Rage Channeler, Grief and Endurance would have had a wrong one: in `tnt/stock-entry/consolidated/assets`, `dragons-rage-channeler-mh2-130.jpg`, `grief-mh2-88.jpg` and `endurance-mh2-171.jpg` actually show Goblin Traprunner, Hell Mongrel and Sanctum Weaver. Those files were not copied here and the anchor was left untouched (to fix in the anchor).
- **Card names are English.** French names are not in the sample data; ux.md 4.1 shows the English name when none exists in the interface language. The "matched name" line is not shown.
- Prices, stock figures, printings per card, address, hours and contact are sample data. Hover preview of a printing, open `<select>` lists and the open menu are not frozen. Foil effect on images is not used on tiles (it belongs to the card page).
Disposable visual-iteration artifact, outside the spec-driven gates: no story needed, not a production reference. Downstream spec or design skills consume the consolidated output. Not consolidated; commit `specs/mockup/tnt/search-results/v1/` by hand after review.
