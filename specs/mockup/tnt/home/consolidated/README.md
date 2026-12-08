consolidated_on: 2026-12-08

> Winning direction: `v1/` (the only version). Sections below are the former v1 README, kept as the record of what changed. Where they say "variants", they mean the five files of this folder.

Artifacts: the five variants, `index.html` (showcase, not a variant), one desktop (`<variant>.png`, 1280×800) and one mobile (`<variant>.mobile.png`, 390×844) full-page screenshot per variant, `design-tokens.md`, `design-tokens.json` and `design-components.md` (proposals, never applied to the real design system). Screenshots show the frozen state only (no hover, no open menu).

# Home mockup (storefront), consolidated

responsive: mobile-first (768px, 1024px, 1280px). Breakpoints are the Tailwind defaults (`md`, `lg`, `xl`) written in rem, as in `tnt/stock-entry/consolidated`, `tnt/search-results/consolidated` and `tnt/card-page/consolidated`: the project still defines no custom breakpoint. Checked at 320, 390, 768, 1024 and 1440px.

design system: the one of `tnt/stock-entry/consolidated` ("Garnet Refined", read-only anchor), plus the storefront frame, density, `sf-tile`, skeleton, empty state and `--tnt-sf-*` tokens of `tnt/search-results/consolidated` (second read-only anchor). The `:root` blocks, base rules, atoms, header, footer and tile rules are copied from `card-page/consolidated/in-stock.html` (which itself copies `search-results`); the skeleton and empty-state rules come from `search-results/consolidated/refining.html`. No new benchmark was run.

Screen: "Accueil", ux.md 8.1 (search and autocomplete: 4.1, decisions D9 and D10).

This pass removes the shop card ("La boutique") and the "Sets récemment arrivés" block. Address, hours and the route link stay in the footer. Between the arrivals and Click & Collect, a spotlight ("En vitrine") lets the shop feature a few chosen cards. It is not another arrivals grid: below 1024px each pick is a horizontal row (image beside a short pitch, the lead image larger); from 1024px one tall lead sits on the left and three compact rows stack on the right. The two-column split waits until 1024px so the lead name and badges stay on one line. The sample picks are an Arabian Nights Juzám Djinn (1993, the lead; replaces the over-used Black Lotus), two Revised bi-lands (Badlands, Underground Sea) and a Mana Crypt tagged "Tirage limité" (a rarity reason, no clearance wording). Their scans are the real printings (`juzam-djinn-arn-29`, `badlands-3ed-282`, `underground-sea-3ed-290`, `mana-crypt-2xm-270`). With only the explainer left, Click & Collect is one full-width panel and its three steps sit side by side from 768px.

Latest pass: the footer note "Réservation en ligne, paiement et retrait en boutique." was removed from every variant, and French wording was corrected (type lines, suggestions).

Earlier in v1: the "Essayez" chips, the hero lead, the condition-guide card (the footer keeps the guide) and the dashed second search field were removed. The set-code suggestion is its own variant, so each frozen page has one field. The explainer title is "Click & Collect". Autocomplete destinations are written on the rows: "N versions" opens the card page, "Cette version" opens that printing, "Voir tous les résultats" and Rechercher open the search page.

Visible copy says **version**, never "impression" (no occurrence on this screen).

## Variants

Static, self-contained HTML (inline `<style>`, images in `assets/`). Visible copy is French. `index.html` is the showcase page, not a variant. No script.

| File | Frozen state |
| --- | --- |
| `default.html` | Centred search bar, 12 latest arrivals (6 shown below 768px) with "Voir tous les arrivages", the "En vitrine" spotlight (Juzám Djinn, Badlands, Underground Sea, Mana Crypt), then the Click & Collect explainer. Address, hours and the condition guide live only in the footer. Screenshot: `default.png`, `default.mobile.png`. |
| `autocomplete-open.html` | One search field, suggestions open for « foudre » (ARIA combobox, first option highlighted). Each name row shows how many versions the card page lists (`47 versions`), stock and the lowest price. The highlighted row carries the Entrée key cap from 768px up. The last row, "Voir tous les résultats", and the Rechercher button both go to the search page. The page under the list is dimmed and `inert`. Screenshot: `autocomplete-open.png`, `autocomplete-open.mobile.png`. |
| `autocomplete-set-code.html` | Same page, one field, query `2X2 117`. The only card row is the exact printing (set code, collector number, "Cette version"), not a version count. "Voir tous les résultats" is still the way to the search page. Screenshot: `autocomplete-set-code.png`, `autocomplete-set-code.mobile.png`. |
| `arrivals-loading.html` | Skeleton tiles with the exact footprint of the real tiles (same classes and boxes, `sf-shimmer`, off under `prefers-reduced-motion`). Section has `aria-busy="true"` and a visually hidden status. Screenshot: `arrivals-loading.png`, `arrivals-loading.mobile.png`. |
| `no-arrivals.html` | The arrivals block is replaced by an invitation to search (`sf-empty`). Screenshot: `no-arrivals.png`, `no-arrivals.mobile.png`. |

`design-tokens.md`, `design-tokens.json` and `design-components.md` sit next to these files. They are proposals for the real design system, not edits to it.

## Layout

DOM order equals visual order at every width inside `main` (no `order`). The spotlight's lead is the first item and spans the left column from 1024px, so the visual column change does not reorder the cards. 1. h1 and search (centre of the first screen), 2. latest arrivals and "Voir tous les arrivages", 3. spotlight, 4. Click & Collect.

Header: the search bar is no longer in the header (it is the centre of the first screen, ux.md section 3). The header is a single row. Its DOM is written in the visual order at every width: menu button, logo, "Arrivages" (hidden below 768px), Compte, Panier. So this screen does not need the accepted keyboard-order gap of the other storefront headers (there is no search row to reorder).

| Width | Behaviour |
| --- | --- |
| < 768px | One-row header (menu, logo, Compte, Panier). Search bar full width with an icon-only submit. Arrivals in 2 columns, only the first 6 shown (3 rows). Spotlight picks are horizontal rows; the lead image is larger. Click & Collect steps stack. Below 368px the spotlight images shrink so the pitch still fits. |
| 768px – 1023px | Header with "Arrivages" next to the logo. Search with the "Rechercher" label. 12 arrivals in 3 columns (4 rows). Spotlight stays in horizontal rows (a two-column lead would crush the name). Click & Collect steps in 3 columns. |
| 1024px – 1279px | Labels of Compte and Panier, `/` key cap in the search bar. Arrivals in 4 columns (3 rows). Spotlight: lead on the left, three rows on the right. Footer in 4 columns. |
| ≥ 1280px | Arrivals in 6 columns (2 rows). |

## Arrival tile

`sf-tile` as in `search-results`: name on 2 reserved lines, type, set, price, stock. Differences, because an arrival is one precise stock line:

- a row of condition, language and finish badges (finish always written: Normal, Foil, Etched) under the name, at storefront size (24px high, 13px text), with a visually hidden full condition name;
- the price label reads "Arrivé aujourd'hui" or "Arrivé hier" instead of "À partir de";
- no "+ N autres versions" line, no version selector, no quick add. The whole tile opens the card page on that version (link stretched over the name).

## Behaviour notes

- **Autocomplete** (ux 4.1, D9, D10, clarified here): the input has `role="combobox"`, `aria-expanded`, `aria-controls` and `aria-activedescendant`; the list is a `role="listbox"` of `role="option"`. The highlighted option is marked by a left bar and a raised background, not by colour alone. The Entrée key cap sits on the highlighted card row and is hidden below 768px (anchor rule for key caps).
  - A name suggestion opens the card page. The row says "N versions" so that destination is visible before the click.
  - A `set code + number` suggestion opens the card page on that printing. The row says "Cette version" plus the set and collector number, not a version count.
  - The search page is reached by the Rechercher button, or by the last list row "Voir tous les résultats pour « … »". Entrée follows the highlighted row (the card, until the user moves to that last row). It is not wired to two destinations at once.
- **Not frozen**: the arrivals error ("Réessayer", search keeps working), the open menu, hover and focus states, the empty-result state of the autocomplete.

## Tokens added (third `:root` block, none in the anchors)

`--tnt-sf-hero-width` (44rem, width of the central search), `--tnt-sf-hero-search-height` (3.5rem), `--tnt-sf-thumb-width` (2.5rem, suggestion thumbnail) and `--tnt-sf-suggest-shadow`. The three skeleton tokens (`--tnt-sf-skeleton-*`) are copied from `search-results/consolidated/refining.html`. No new colour, no new primitive.

## Components introduced here

`hm-hero`, `hm-combo` + `hm-search` (centred search), `hm-suggest` + `hm-opt` (autocomplete list, with `hm-opt-thumb`, `hm-opt-name`, `hm-match`, `hm-opt-meta`, `hm-opt-count`, `hm-opt-print`, `hm-opt--all`), `hm-attrs` (badge row, `hm-attrs--sk` and `sk-badge` for its skeleton), `hm-panel`, `hm-steps`, `hm-pick` (spotlight row, `hm-pick--lead` for the featured piece, `hm-kicker` / `hm-kicker--move` for the reason).

## Simplified or faked

- Prices, quantities, dates, address and hours are sample data. Spotlight prices are shop-like tags for those exact printings (Arabian Nights Juzám Djinn LP, Revised Badlands NM, Revised Underground Sea EX, Double Masters Mana Crypt NM), not a live quote. Card names stay English; French names in suggestions (`Foudre`, `Foudre du jugement`, `Foudre irradiante`) and card types follow the official French Magic wording (checked on Scryfall: `Rituel`, `Éphémère`, `Terrain-enchantement : Épopée d’Urza`, `Créature : orque et archer`), and the lands are called `Bi-land`, not "terrain dual". Arrivals mix several sets on purpose, and some finish/state/set combinations are not real printings. The four spotlight printings are real.
- Only illustrations available in the anchors are used (`dragons-rage-channeler`, `grief` and `endurance` were not copied: they show other cards). The two suggestion thumbnails without art are labelled placeholders (`CL`, `FB`).
- Mana symbols are not used here.

Disposable visual-iteration artifact, outside the spec-driven gates: no story needed, not a production reference. Downstream spec or design skills consume the consolidated output.
