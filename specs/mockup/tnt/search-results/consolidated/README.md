consolidated_on: 2026-12-07

> Winning direction: 1/ (the only version). Sections below are the former v1 README, kept as the record of what changed. Where they say "variants", they mean the four files of this folder.

Artifacts: the four variants, index.html (showcase, not a variant), one desktop (<variant>.png, 1280x800) and one mobile (<variant>.mobile.png, 390x844) full-page screenshot per variant, design-tokens.md, design-tokens.json and design-components.md (proposals, never applied to the real design system). Screenshots show the frozen state only (no hover, no open <select>).
# Search results mockup (storefront), consolidated

responsive: mobile-first (768px, 1024px, 1280px; the last one only changes the tile name size). Breakpoints are the Tailwind defaults (`md`, `lg`, `xl`) written in rem, same as `tnt/stock-entry/consolidated`: the project still defines no custom breakpoint. Checked at 320, 390, 768, 1024 and 1440px.

design system: the one of `tnt/stock-entry/consolidated` ("Garnet Refined", read-only anchor). The `:root` block, the base rules and the atoms (set, condition, language and finish badges, key cap, count, card image, skip link, icons) are copied verbatim from `mixed-batch.html`. No new benchmark was run.

This is the first storefront screen. It defines the **storefront frame** and the **storefront density** that `tnt/card-page`, `tnt/home` and `tnt/cart` reuse as is.

## Variants

All files are static, self-contained HTML (inline `<style>`, images in `assets/`, no JS). Visible copy is French. `index.html` is the showcase page, not a variant.

| File | Frozen state |
| --- | --- |
| `results.html` | Query `ragavan`, filters Rouge and Créature, 128 cards, relevance sort, 12 tiles (10 in stock, 2 "Épuisé"), full set name, "Version en stock" and "+ N autres versions" lines on each tile, pagination on page 1 of 11. |
| `empty.html` | 0 results with 5 active filters (En stock seulement, Rouge, Créature, Langue JA, État NM): one-click removal of each filter, "Tout effacer", supported query forms. |
| `refining.html` | Same as `results` after "Foil" was added: the grid and pagination are replaced by 12 animated skeleton tiles (see "Skeleton loading" below), a progress bar sits on top of the results and "Mise à jour…" shows next to the count. `aria-busy="true"`; the skeleton list and pagination are `aria-hidden`. |
| `filters-drawer-mobile.html` | Filters drawer open with "Filtres (3)" and "Voir 54 résultats". The drawer is a right-hand dialog below 1024px; from 1024px the filters are an inline sidebar and the drawer chrome (header, footer, scrim) is hidden, so the file then looks like `results` with Foil pending. Most useful below 768px. |

## Changes in this iteration (review 1)

- Removed the visible "Résultats pour « … »" heading; an equivalent visually hidden h1 stays for screen readers.
- Colour facet: mana symbols without text, plus Incolore.
- Dropdown facets (Set, Format): no label above the control; the label is visually hidden and the select keeps its accessible name.
- Sort: two dropdowns, "Tri" (Pertinence, Nom, Prix, Date de sortie, Ajouté au stock) and the order (Décroissant, Croissant). The frozen state is Pertinence, where an order is meaningless, so the order dropdown is shown disabled (50% opacity); it is enabled for every other sort. "Prix croissant/décroissant" no longer exist as options.
- Search bar moved into the main header (see Header). Applied to the four variants.

## Changes in this iteration (review 2)

- "Texte de la carte" facet: the label repeating the facet title is now visually hidden (the other dropdown facets were done in review 1).
- Dropdowns: one style everywhere (16px, regular weight, no bold) for the filter selects and both sort selects.
- Result tiles, all four variants (the skeleton in `refining` follows):
  - Aligned rows: the name always reserves two lines (clamped at two), then type, set, price, stock and versions at the same height on every tile. Sold-out tiles keep the price slot (Cardmarket reference in the same two-line shape, muted; a hidden placeholder for Monastery Swiftspear, which has no reference).
  - No printing picker and no quick-add control.
  - Set shown as its full French name on one line with an ellipsis (long names such as "Le Seigneur des anneaux : Chroniques de la Terre du Milieu" show the truncation).
  - No Normal / Foil / Etched badges, neither under the stock nor next to the price (the "Normal" label also left the Cardmarket reference line).
  - Stock line reads "Version en stock" (the count is gone), then the underlined "+ N autres versions" ("+ 1 autre version" in the singular, nothing when there is a single version). Low stock keeps "Plus que 1" and sold-out keeps "Épuisé", each with "+ N autres versions" when other versions exist.
- Sample data: set names and version counts are invented.
## Changes in this iteration (review 3)

- **Black mana is violet.** `--tnt-sf-mana-b` changed from a grey (`#cbc2bf`) to a light violet (`#b9a3d6`), the colour commonly used for black in Magic UIs. The dark ink of the skull keeps a strong contrast on it. Applies to the facet toggle and the active chip.
- **Colour glow (new).** When exactly one colour is filtered, a soft radial halo of that colour sits behind the page, starting under the header and fading out (about 44rem high). Same recipe as the stock-entry stage glow (`color-mix` radial gradient, ~46% then ~16%). It is driven by `data-mana-glow="w|u|b|r|g"` on `<body>`; with no attribute (zero or several colours, or Incolore only) there is no glow. Decorative only (`pointer-events: none`), content stays above it. All four variants are frozen on Rouge, so all four show the red glow (`--tnt-sf-glow-r` = garnet glow of the anchor).
- Tokens added: `--tnt-sf-glow-w|u|b|r|g`. The violet glow for black is `#8a4fc8`.
- Cosmetic script (end of each variant, the only JS in these files): the colour toggles are clickable. A click flips `aria-pressed`, rebuilds the colour chips (clicking a chip unpresses its colour) and sets or removes `data-mana-glow` (one colour = glow, otherwise none; Incolore has no glow). The result count, the tiles and the other filters do not react. The frozen state (Rouge) is the markup itself and is readable without the script.

## Storefront frame (reused by the other storefront screens)

- **Header.** Skip link, then a 2px garnet top rule and a single grid (search moved into the main header):
  - below 768px: row 1 = [menu] · logo + "Troc'n'Troll" wordmark · "Compte" · "Panier" (count); row 2 = search bar, full width. "Arrivages" lives in the menu.
  - 768px and up: one row = logo + "Troc'n'Troll" wordmark · search bar (centered, max 40rem, flexible) · "Arrivages" · "Compte" · "Panier". Labels of Compte and Panier appear from 1024px, icons only before. The / key cap and the "Rechercher" label of the submit button also appear from 1024px (not enough room before).
  - Search: ole="search", 48px, 	ype="search", 16px text, clear button, submit button. Targets are 44px.
  The menu is closed (its content is not frozen). DOM order is menu, brand, search, nav, actions. Below 768px the search drops to row 2 through grid areas, so keyboard order (brand, search, account, cart) differs slightly from the visual order there; accepted so that the desktop reading order stays natural and no order is used. Matches the one-row sketch of ux.md 8.2.
- **Footer.** Address, opening hours, contact, condition guide (the 7 badges plus a link) and the FR / EN switch (`radiogroup`). 1 column, 2 from 768px, 4 from 1024px. Address, hours and contact are invented sample data.
- **Page.** `max-width` 90rem, fluid gutter `clamp(1rem, 4vw, 2rem)`.

## Storefront density

16px body text (the back-office uses 14px), `--tnt-control-height-lg` (44px) targets by default. From 1024px, where a pointer is assumed, the filter toggles and chips drop to 36px (above the WCAG 2.2 AA floor of 24px). Tiles are on `--tnt-panel-bg` with `--tnt-radius-lg`; filters are plain facets with dividers. Palette, radii (lg containers, md controls, sm atoms) and borders follow the anchor.

## Layout and breakpoints

| Width | Layout |
| --- | --- |
| < 768px | 2-column tile grid. Toolbar: count and "Filtres (n)" on one row, then the two sort dropdowns (type, order) side by side, then the sort note. Active filters: "En stock seulement" toggle, then chips in one row that scrolls inside itself. Pagination shows 1, 2, …, 11. Filters in a right drawer. |
| 768px – 1023px | Auto-fill grid (`minmax(10.25rem, 1fr)`, 3 columns at 768px). Count, "Filtres", sort on one row. Chips wrap. Page 3 appears. Filters still in the drawer. |
| ≥ 1024px | Filters become a 16rem sidebar (facets as `<details>`, Couleurs, Type and Finition open). The "Filtres" button disappears. The two sort dropdowns sit on the right of the count. Labels of Compte and Panier appear. |

Reading order equals visual order at every width (no `order`, no grid placement that moves content). The sidebar comes first in the DOM because on desktop it is on the left and below 1024px it is out of the flow.

## Components introduced here

- `sf-tile`: result tile. The whole tile opens the card page through a stretched link on the name (`::after`); the picker sits above it. Image link is `aria-hidden` and not focusable. Stock line (`sf-stock--in|low|out`) has a dot (filled or hollow) and always its text. Sold-out tiles dim the image to 50%, keep the name readable, show no "À partir de" and may show the Cardmarket reference with its label.
- `sf-tile-set` and `sf-versions`: the set name in full (one line, ellipsis, `title` carries the full text) and the underlined "+ N autres versions" text. It is not a separate control: the whole tile already opens the card page, where the other versions are listed. The printing picker (`sf-picker`) and the Normal / Foil / Etched badges were removed from tiles.
- `sf-toggle`, `sf-chip`, `sf-check`, `sf-select`, `sf-field`, `sf-btn`, `sf-page`: storefront controls built from the anchor's tokens.
- `sf-filters`: sidebar below the drawer breakpoint is a `role="dialog"` with sticky head and foot; `sf-scrim` behind it.

## Tokens added (all in a second `:root` block, none in the anchor)

`--tnt-sf-gutter`, `--tnt-sf-container` (90rem), `--tnt-sf-search-height` (3rem), `--tnt-sf-filters-width` (16rem), `--tnt-sf-tile-min` (10.25rem), `--tnt-sf-drawer-width`, `--tnt-sf-scrim`, `--tnt-sf-skeleton-base` (`bg-control`), `--tnt-sf-skeleton-shine` (`border-default`), `--tnt-sf-skeleton-duration` (1.6s), `--tnt-sf-shadow-drawer`, and the mana family `--tnt-sf-mana-w|u|b|r|g|c` (symbol background) with `--tnt-sf-mana-ink` (= neutral-1000). Mana backgrounds are the only new colours; no new primitive. (`--tnt-sf-dim-opacity` was removed: the refining state no longer dims stale tiles.)

## Skeleton loading (`refining.html`)

Replaces the previous "dimmed stale tiles" treatment.

- **Same boxes as the real tile.** Skeleton tiles reuse `sf-tile`, `sf-tile-media`, `sf-tile-body`, `sf-tile-name|type|price`, `sf-tile-set`, `sf-stock` and `sf-versions`, so padding, gaps, type scale and line heights come from the real CSS. Only the content is swapped for blocks (`sk`, `sk-badge`, `sk-btn`, `sk-card`). Measured in a browser at 1000px: every skeleton tile is the same size as the matching tile of `results.html` (188 × 479 px, 460 px for the last one), card included (63:88).
- **Content shapes.** Card silhouette (title bar, art window, text box), 2 name lines, type line, set line, "À partir de" label + price, stock dot + text, "+ N autres versions" line. Widths vary per tile so the grid does not look stamped. 12 tiles like page 1; pagination is replaced by 6 button-sized blocks and a status line.
- **Animation.** One shimmer sweep (`sf-shimmer`, 1.6s, `ease-in-out`) on a `bg-control` base, staggered per tile by four negative delays so a soft wave travels across the grid. With `prefers-reduced-motion` the existing global rule stops it and the blocks stay static.
- **Kept live during refresh.** Header, filters, count ("Mise à jour…"), sort and active chips stay interactive; only the results area is a placeholder.
- **Not frozen.** The hand-off from skeleton to real tiles, and the skeleton for the first load of a page (same markup would apply).

## Decisions and deviations to review

- **"En stock seulement" is unchecked in `results`.** The brief asked for it checked and for at least one "Épuisé" tile, which cannot both be true (the filter hides sold-out cards). The tile state wins: with the filter off and in-stock-first sorting, the 10 in-stock cards come first and the 2 sold-out ones close page 1. The stock-only filter is checked in `empty` and is a facet of the drawer count elsewhere.
- **Counts differ from the brief.** `results` says 128 cards. The drawer says "Voir 54 résultats" (not 128) because Foil is pending there, and shows "Filtres (3)" in its header while the button behind it reads "Filtres (2)" (the applied state). In `empty` the count is "Filtres (5)".
- **Mana colours are symbol-only toggles** (Blanc, Bleu, Noir, Rouge, Vert, Incolore), no text in the badge. Symbols are simplified inline-SVG approximations (sun, drop, skull, flame, tree, diamond), not the official artwork: replace them with the real mana font/assets at implementation. Colour is never the only signal: each symbol has its own shape, `aria-label` and `title`, and the selected state is a ring. The active chip "Rouge" keeps its text next to a small symbol.
- **Tiles contain more than red creatures** (Sheoldred, Atraxa…) because the sample illustrations are limited. The colour filter is faked.
- **Five tiles use the labelled 63:88 placeholder**: Goblin Guide and Monastery Swiftspear have no sample illustration, and Dragon's Rage Channeler, Grief and Endurance would have had a wrong one: in `tnt/stock-entry/consolidated/assets`, `dragons-rage-channeler-mh2-130.jpg`, `grief-mh2-88.jpg` and `endurance-mh2-171.jpg` actually show Goblin Traprunner, Hell Mongrel and Sanctum Weaver. Those files were not copied here and the anchor was left untouched (to fix in the anchor).
- **Card names are English.** French names are not in the sample data; ux.md 4.1 shows the English name when none exists in the interface language. The "matched name" line is not shown.
- Prices, stock figures, printings per card, address, hours and contact are sample data. Hover preview of a printing, open `<select>` lists and the open menu are not frozen. Foil effect on images is not used on tiles (it belongs to the card page).
Disposable visual-iteration artifact, outside the spec-driven gates: no story needed, not a production reference. Downstream spec or design skills consume the consolidated output. Consolidated from `v1/` on 2026-12-07 (v1 committed as `af5217d`, then deleted); `consolidated/` is the only source of truth on disk. The `.quick-fixes.md` scratch log of v1 (removal of the top progress bar in `refining.html`) is already reflected in the HTML and in the "Skeleton loading" section above.

