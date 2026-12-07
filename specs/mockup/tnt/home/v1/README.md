# Home mockup (storefront), v1

responsive: mobile-first (768px, 1024px, 1280px). Breakpoints are the Tailwind defaults (`md`, `lg`, `xl`) written in rem, as in `tnt/stock-entry/consolidated`, `tnt/search-results/consolidated` and `tnt/card-page/consolidated`: the project still defines no custom breakpoint. Checked at 320, 390, 768, 1024 and 1440px.

design system: the one of `tnt/stock-entry/consolidated` ("Garnet Refined", read-only anchor), plus the storefront frame, density, `sf-tile`, skeleton, empty state and `--tnt-sf-*` tokens of `tnt/search-results/consolidated` (second read-only anchor). The `:root` blocks, base rules, atoms, header, footer and tile rules are copied from `card-page/consolidated/in-stock.html` (which itself copies `search-results`); the skeleton and empty-state rules come from `search-results/consolidated/refining.html`. No new benchmark was run.

Screen: "Accueil", ux.md 8.1 (search and autocomplete: 4.1, decisions D9 and D10).

Visible copy says **version**, never "impression" (no occurrence on this screen).

## Variants

Static, self-contained HTML (inline `<style>`, images in `assets/`). Visible copy is French. `index.html` is the showcase page, not a variant. No script.

| File | Frozen state |
| --- | --- |
| `default.html` | Centred search bar with "Essayez" shortcuts, 12 latest arrivals (6 shown below 768px) with "Voir tous les arrivages", the reservation explainer, shop address and hours, recently arrived sets and the condition guide. |
| `autocomplete-open.html` | Suggestions open for « eclair » (ARIA combobox, first option highlighted): `Éclair · Lightning Bolt` with thumbnail, stock as text and lowest price, a second card, an out-of-stock one (no price), and "Voir tous les résultats". A dashed note block below shows the direct suggestion for « 2X2 117 » (exact version first). The page under the list is dimmed and `inert`. |
| `arrivals-loading.html` | Skeleton tiles with the exact footprint of the real tiles (same classes and boxes, `sf-shimmer`, off under `prefers-reduced-motion`). Section has `aria-busy="true"` and a visually hidden status. |
| `no-arrivals.html` | The arrivals block is replaced by an invitation to search (`sf-empty`). |

## Layout

DOM order equals visual order at every width inside `main` (no `order`, no grid placement that moves content): 1. h1, intro and search (centre of the first screen), "Essayez" shortcuts, 2. latest arrivals and "Voir tous les arrivages", 3. reservation explainer, then shop details, 4. recently arrived sets, then condition guide.

Header: the search bar is no longer in the header (it is the centre of the first screen, ux.md section 3). The header is a single row. Its DOM is written in the visual order at every width: menu button, logo, "Arrivages" (hidden below 768px), Compte, Panier. So this screen does not need the accepted keyboard-order gap of the other storefront headers (there is no search row to reorder).

| Width | Behaviour |
| --- | --- |
| < 768px | One-row header (menu, logo, Compte, Panier). Search bar full width with an icon-only submit. Arrivals in 2 columns, only the first 6 shown (3 rows) so the reservation explainer stays within reach. Info panels and entry points stack. |
| 768px – 1023px | Header with "Arrivages" next to the logo. Search with the "Rechercher" label. 12 arrivals in 3 columns (4 rows). Explainer and shop side by side; sets (2 columns) next to the guide. |
| 1024px – 1279px | Labels of Compte and Panier, `/` key cap in the search bar. Arrivals in 4 columns (3 rows). Explainer 3/5, shop 2/5. Footer in 4 columns. |
| ≥ 1280px | Arrivals in 6 columns (2 rows). |

## Arrival tile

`sf-tile` as in `search-results`: name on 2 reserved lines, type, set, price, stock. Differences, because an arrival is one precise stock line:

- a row of condition, language and finish badges (finish always written: Normal, Foil, Etched) under the name, at storefront size (24px high, 13px text), with a visually hidden full condition name;
- the price label reads "Arrivé aujourd'hui" or "Arrivé hier" instead of "À partir de";
- no "+ N autres versions" line, no version selector, no quick add. The whole tile opens the card page on that version (link stretched over the name).

## Behaviour notes

- **Autocomplete** (ux 4.1, D9, D10): the input has `role="combobox"`, `aria-expanded`, `aria-controls` and `aria-activedescendant`; the list is a `role="listbox"` of `role="option"`. The highlighted option is marked by a left bar and a raised background, not by colour alone. "Entrée" hint key cap is hidden below 768px (anchor rule for key caps). Choosing a suggestion opens the card page; Enter alone opens the results.
- **Second field in `autocomplete-open`**: the « 2X2 117 » block is a second frozen combobox that illustrates the pattern. It is mockup annotation, not part of the real page (ids end in `-2` / `p-`).
- **Not frozen**: the arrivals error ("Réessayer", search keeps working), the open menu, hover and focus states, the empty-result state of the autocomplete.

## Tokens added (third `:root` block, none in the anchors)

`--tnt-sf-hero-width` (44rem, width of the central search), `--tnt-sf-hero-search-height` (3.5rem), `--tnt-sf-thumb-width` (2.5rem, suggestion thumbnail) and `--tnt-sf-suggest-shadow`. The three skeleton tokens (`--tnt-sf-skeleton-*`) are copied from `search-results/consolidated/refining.html`. No new colour, no new primitive.

## Components introduced here

`hm-hero`, `hm-combo` + `hm-search` (centred search), `hm-hint` (shortcut chip), `hm-suggest` + `hm-opt` (autocomplete list, with `hm-opt-thumb`, `hm-opt-name`, `hm-match`, `hm-opt-meta`, `hm-opt-print`, `hm-opt--all`), `hm-attrs` (badge row of an arrival tile, `hm-attrs--sk` and `sk-badge` for its skeleton), `hm-panel`, `hm-steps`, `hm-shop`, `hm-set` (recent set link), `hm-guide`, `hm-link`, `hm-note`.

## Simplified or faked

- Prices, quantities, set names, set counts, dates, address and hours are sample data. Card names stay English; French names in suggestions (`Éclair en chaîne`, `Éclair de feu`) and card types are illustrative only. Arrivals mix several sets on purpose, and some finish/state/set combinations are not real printings.
- Only illustrations available in the anchors are used (`dragons-rage-channeler`, `grief` and `endurance` were not copied: they show other cards). The two suggestion thumbnails without art are labelled placeholders (`CL`, `FB`).
- Mana symbols are not used here.

Disposable visual-iteration artifact, outside the spec-driven gates: no story needed, not a production reference. Downstream spec or design skills consume the consolidated output.
