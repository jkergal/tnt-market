# Design components extract — `home`

Source: `specs/mockup/tnt/home/consolidated/default.html` (consolidated on
`2026-12-08`, from `v1/`), cross-checked against the four other variants. Screenshot: `default.png`.
Companion tokens doc: `design-tokens.md` (+ `design-tokens.json`).

**Status: proposal, not applied.** Every component below is a candidate
for the project component library or a Tier 3 component token. A human decides
what actually lands.

## 0. Existing component library coverage

No component library implemented in this repo yet — every component below is new.
`src/design-system/` only holds the `cn` utility.

Families already proposed by the anchors are marked **anchor** and are not described again:
`tnt/stock-entry/consolidated/design-components.md` (badges: set, condition, language, finish; count; key cap; card image; icons) and `tnt/search-results/consolidated/design-components.md` (storefront header, search field, `sf-btn`, `sf-link`, footer, `sf-tile`, `sf-stock`, skeleton, empty state, card placeholder).

The header on this screen is the anchor header without a search row: menu, logo, "Arrivages", Compte, Panier, in that DOM order at every width.

## 1. Component inventory

### `HomeHero` (`hm-hero`, `hm-title`, `hm-combo`, `hm-search`)

- **Maps to family**: the anchor search field, centred, taller.
- **Variants observed**: empty field (`default`, `arrivals-loading`, `no-arrivals`); filled with an open list (`autocomplete-open`, `autocomplete-set-code`).
- **States observed**: collapsed (`aria-expanded="false"`); expanded with a listbox. Hover and focus are declared on the field, not frozen as their own file.
- **Anatomy**: h1 → form (search icon, visually hidden label, combobox input, `/` key cap from 1024px, submit).
- **Tier 3 tokens implied**: `--tnt-home-hero-width`, `--tnt-home-search-height`, `--tnt-font-title-home-*`, `--tnt-font-search-hero-*`.
- **Notes**: `role="combobox"`, `aria-autocomplete="list"`, `enterkeyhint="search"`. The submit is icon-only below 768px (`aria-label="Rechercher"`).

### `SuggestionList` (`hm-suggest`, `hm-opt`)

- **Maps to family**: none — new (combobox listbox). Closest: `Listbox`.
- **Variants observed**: name rows ("N versions", stock, lowest price) plus "Voir tous les résultats"; one exact-printing row ("Cette version", set code, collector number) plus the same last row.
- **States observed**: first card row `aria-selected="true"` (left bar and raised background, Entrée key cap from 768px). Hover is declared. The page under the list is dimmed (`hm-under`, opacity 0.35) and `inert`.
- **Anatomy**: thumbnail (image or dashed placeholder) → name (matched span in weight 700) and meta or printing line → trailing count or key cap. The last row drops the thumbnail column.
- **Tier 3 tokens implied**: `--tnt-suggest-thumb`, `--tnt-suggest-marker`, `--tnt-card-hero-shadow` (list shadow), `--tnt-font-suggest-name-*`.
- **Notes**: `role="listbox"` of `role="option"`. A name row opens the card page. A set-code row opens that printing. The last row and the submit button both open the search page. Entrée follows the highlighted row.

### `ArrivalTile` (`sf-tile` + `hm-attrs`)

- **Maps to family**: anchor `sf-tile`, with a badge row and a dated price label.
- **Variants observed**: "Arrivé aujourd'hui" / "Arrivé hier"; Normal, Foil, Etched; skeleton (`sf-tile--sk`, `hm-attrs--sk`, `arrivals-loading`); hidden from the 7th tile below 768px.
- **States observed**: default. Hover border is declared. The whole tile is one link to the card page on that version.
- **Anatomy**: card image → name (2 reserved lines) → badge row (condition with a visually hidden full name, language, finish) → type → set → price label and price → stock line.
- **Tier 3 tokens implied**: `--tnt-font-badge-storefront-*`, `--tnt-sf-tile-min` (anchor). No quick-add, no "+ N autres versions".
- **Notes**: finish is always written (Normal, Foil, Etched).

### `Spotlight` (`hm-spot-list`, `hm-pick`, `hm-kicker`)

- **Maps to family**: none — new (editorial row, not a tile grid).
- **Variants observed**: lead (`hm-pick--lead`, accent wash, larger image and type); compact row; kicker default (sunken) and `hm-kicker--move` (warning tint, "Tirage limité").
- **States observed**: default. Hover (raised background; lead also switches its border to accent edge), focus ring and active border are declared.
- **Anatomy**: image → kicker → name → set line → short pitch → badge row → price. The whole row is the link.
- **Tier 3 tokens implied**: `--tnt-panel-bg`, `--tnt-panel-border`, `--tnt-panel-edge`, `--tnt-font-kicker-*`, `--tnt-font-title-card-*`, `--tnt-font-price-*`.
- **Notes**: below 1024px every pick is a horizontal row (lead image wider). From 1024px the first item spans the left column and the other three stack on the right. DOM order does not change.

### `Explainer` (`hm-panel`, `hm-steps`)

- **Maps to family**: anchor panel, with a numbered list.
- **Variants observed**: one full-width "Click & Collect" panel. Steps stack below 768px and sit in three columns from 768px.
- **States observed**: default.
- **Anatomy**: heading → ordered steps (number disc, title, sentence). Address and hours are not in this panel; they stay in the footer.
- **Tier 3 tokens implied**: `--tnt-panel-bg`, `--tnt-panel-border`, `--tnt-panel-edge`, `--tnt-color-accent-subtle`, `--tnt-color-accent-text`, `--tnt-radius-full`.
- **Notes**: numbers come from a CSS counter, not from extra markup.

### `EmptyState` (`sf-empty`) and `Skeleton` (`sf-shimmer`)

- **Maps to family**: both are the search-results anchor, reused here for arrivals.
- **Variants observed**: invitation to search when there are no arrivals; skeleton tiles with the same boxes as a real arrival tile, including a badge-row skeleton (`sk-badge`).
- **States observed**: static empty; skeleton with `aria-busy="true"` and a visually hidden status. Shimmer stops under `prefers-reduced-motion`.
- **Anatomy**: empty = round icon → title → text → action. Skeleton = the arrival tile with `.sk` bars in place of text.
- **Tier 3 tokens implied**: `--tnt-sf-skeleton-base`, `--tnt-sf-skeleton-shine`, `--tnt-sf-skeleton-duration` (anchor).

## 2. Responsive behavior

| Component family | Base (mobile) | At breakpoint(s) |
|---|---|---|
| Header | Menu, logo, Compte, Panier. "Arrivages" hidden. | 768px: menu hidden, "Arrivages" shown. 1024px: Compte and Panier labels. |
| HomeHero | Full-width bar, icon-only submit, no `/` cap. | 768px: "Rechercher" label, more vertical padding. 1024px: `/` key cap. Width capped at 44rem at every size. |
| SuggestionList | Rows without the Entrée cap. Page underneath dimmed. | 768px: Entrée cap on the highlighted row. |
| ArrivalTile | 2 columns, tiles 7–12 hidden. | 768px: 3 columns, all 12 shown. 1024px: 4 columns. 1280px: 6 columns, name back to 1rem. Below 368px the name is 0.875rem. |
| Spotlight | Horizontal rows; lead image 8.75rem, others 6.5rem. | Below 368px: 6.5rem / 5.25rem. 1024px: lead spans the left column (image up to 14rem), three rows on the right. |
| Explainer | Steps stacked, panel padding 1rem. | 768px: three columns, panel padding 1.25rem. |
| EmptyState | Actions stacked, full width. | 768px: actions in a row, more padding. |
| Skeleton | Same grid rules as ArrivalTile. | Same breakpoints. Shimmer off when reduced motion is requested. |

## 3. Class composition notes

Not applicable as a utility-class port. The mockup is plain CSS under `sf-root` / `hm-*`, with semantic tokens only. `src/design-system` uses `cn` for future components; these class names are a visual reference, not the production class list.

## 4. Open questions / gaps

- Arrivals error ("Réessayer", search still usable) is not frozen.
- Autocomplete with zero matches is not frozen.
- The open header menu is not frozen (closed button only).
- Hover and focus are in the CSS but not captured as their own variants.
- The header here has no search row, so it does not share the keyboard-order gap accepted on the card page and search results. Keep that difference when the shared header is built.
