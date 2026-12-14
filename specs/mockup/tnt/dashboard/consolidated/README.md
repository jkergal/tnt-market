consolidated_on: 2026-12-10

> Winning direction: `v1/` (the only version), snapshotted in commit `716ee35` before the `v1/` folder was deleted. The sections below are the former v1 README, kept as the record of what this screen freezes and why.

Artifacts: the nine variants, `index.html` (showcase, regenerated from `.claude/skills/ui-mockup/templates/showcase.html`, not a variant), one desktop (`<variant>.png`, 1280×800 viewport) and one mobile (`<variant>.mobile.png`, 390×844) full-page screenshot per variant, `design-tokens.md`, `design-tokens.json` and `design-components.md` (proposals, never applied to the real design system). Screenshots show the frozen state only (no hover, except the tooltip frozen open in `revenue-day.html`). In `trends-top20.html` the modal is fixed, so the full-page capture shows it over the top of the stretched page.

# Back-office dashboard mockup (`tnt/dashboard`), consolidated

responsive: desktop+mobile, real responsive with one layout per range (< 768px, 768–1023px, ≥ 1024px, ≥ 1280px). Breakpoints are the Tailwind defaults (`md`, `lg`, `xl`) written in rem, as in the anchors: the project defines no custom breakpoint. Checked at 320, 390, 768, 1024, 1280, 1366×650 and 1440px.

design system: the one of `tnt/stock-entry/consolidated` ("Garnet Refined", read-only anchor). The `:root` block, base rules, atoms (set code, language, finish badges, count, key cap), card image, panel, buttons and back-office top bar are copied without change through `tnt/stock-management/consolidated/table.html` (the up-to-date frame, with its fixed "Rechercher ou agir…" field). The segmented control (`se-segmented`) is copied from `stock-entry/consolidated/mixed-batch.html`. The price trend (`op-trend`, five levels), its legend (`op-legend`), the card zoom (`op-zoom`), the "Email non vérifié" badge (`op-unverified`) and the cancel button (`op-cancel`) are copied from `tnt/order-preparation/consolidated/trend-legend.html`. No new benchmark.

Screen: the home page of the back-office (`/admin`), where staff land after signing in and where the logo leads. It does not exist in `.project/ux.md` (see "Deviations from ux.md"). Source of truth: `.scratch/plan/maquette-dashboard.plan.md`. TNT only; the Ludo Trotter version will be a recolouring.

Disposable visual-iteration artifact, outside the spec-driven gates: no story needed, not a production reference. Downstream spec or design skills consume the consolidated output.

## Variants

Static, self-contained HTML (inline `<style>`, images in `assets/`). Visible copy is French. Tabs, "Voir le top 20" and the modal close buttons are links between the variant files. The only script is cosmetic (Escape closes the card zoom, then the top 20 modal); hover tooltips on the chart are pure CSS. `index.html` is the showcase page (tooling, not a variant).

| File | Frozen state |
| --- | --- |
| `default.html` | Admin (Léa Martin). "À faire" with its 4 actions, "Hausses" tab with the top 5, revenue on the "Semaine" tab (486,00 €, +18 %), 3 orders to follow up, the 6 shortcut cards. |
| `revenue-day.html` | Same, revenue on the "Jour" tab: hourly points from 10 h, current curve stopped at 15 h, compared with Tuesday 8 Dec (last open day, Wednesday is closed): 206,00 € vs 112,00 € at 15 h → +84 %. Tooltip open on the 13 h – 14 h column. |
| `revenue-month.html` | Same, revenue on the "Mois" tab: one point per day from 1 December, current curve stopped on Thursday 10 at 15 h, compared with November at the same day and hour: 1 266,00 € vs 940,00 € (10 Nov. at 15 h) → +35 %. Only today's dot is drawn (31 columns); the others show on hover. |
| `trends-top20.html` | "Voir le top 20" applied: the dashboard (top 5) under a scrim, with the "Top 20 des hausses du stock · 7 jours" modal open (`role="dialog"`, `aria-modal`, page behind `inert`). Same table as the page (header row, sparklines, actions, card zoom on the thumbnails); the list scrolls inside the modal, head and foot stay fixed. Close with the cross, the backdrop, "Fermer" (foot) or Escape, all back to `default.html#hausses`. Full-screen sheet below 768px. Lines 11 to 20 use labelled 63:88 placeholders. |
| `trends-falls.html` | "Baisses" tab: 3 lines, "3 baisses cette semaine", no "Voir le top 20" (never padded to 5). |
| `trend-legend.html` | Same as `default.html` with the "Tendances" legend open (identical to order preparation). |
| `staff.html` | Staff role (Hugo Petit): no "Règles de prix" in the top bar nor as a shortcut card (5 cards). Revenue stays visible. |
| `loading.html` | Skeletons with the final footprint of every block (4 action cards, 5 ranking rows on the same grid, chart area, 3 KPIs, 3 order rows, shortcut cards). Static titles render at once; `aria-busy` on each block and a polite status. |
| `first-days.html` | New shop: "Tendances disponibles dans 4 jours" (4 daily price snapshots out of the 8 needed, with a meter), revenue at 0,00 € with an empty chart and its message, "Aucune commande à relancer", smaller stock and order counts (1 order to prepare). |

## Changes in this iteration

- Trend ranking: top 5 on the page instead of 10 (every variant with the full list, and 5 skeleton rows in `loading.html`). The foot reads "5 hausses sur 20" and its button "Voir le top 20" (`aria-haspopup="dialog"`, renamed from "Voir plus" since it no longer expands in place) opens a modal with the top 20.
- `trends-expanded.html` replaced by `trends-top20.html` (modal open, see Variants); showcase updated.
- "Tendances" legend toggle: question-mark icon (`i-help`) instead of the rising arrow, which read as a trend level.
- "Nouvelle saisie" shortcut card button: `N` key cap removed (see Decisions).
- Consequence to keep in mind: with a top 5 sorted by Δ €, the fifth strong rise (Thoughtseize, rank 6) only shows in the modal, while "À faire" still counts 5 strong rises.

## Screen content (DOM order = visual order at every width)

1. **Header**: "Bonjour, Léa", the date (jeudi 10 décembre 2026) and "Derniers prix enregistrés : aujourd'hui à 06:00".
2. **À faire**: 4 links with counters, each to its filtered view: orders to prepare (oldest 2 days ago → order preparation), orders to follow up (→ section 5), cards in strong rise (→ section 3), entry session in progress (→ "Reprendre").
3. **Plus fortes hausses du stock · 7 jours** (flagship): tabs Hausses / Baisses, "Tendances" legend, ranked list (`<ol>`). A line: rank, thumbnail (opens the card zoom), name, set + number, language, finish written, level chip (colour + icon + word), Δ € and %, smooth sparkline of the daily snapshots, "P7 → P0", "N en stock", reservations ("1 réservé · 4F7K"), actions "Voir la commande" (only when reserved), "Voir les lignes de stock", "Cardmarket" (new tab, filtered on language and finish). Top 5 on the page; "Voir le top 20" opens a modal with the 20 first lines (one modal per tab: a "Baisses" list with more than 5 lines gets its own "Top 20 des baisses").
4. **Chiffre d'affaires**: one card, one chart. Tabs Jour / Semaine / Mois (the anchor segmented control). Main figure = collected (orders marked picked up), compared at the same time of the previous period. Two smooth cumulative curves: current period solid, stopped at now, the rest of the axis empty; previous period dashed over the whole axis. Three secondary figures outside the chart: "Réservé sur la période", "En attente de retrait" (with a link to the orders), "Panier moyen encaissé". A visually hidden table carries the chart values for screen readers.
5. **Commandes à relancer**: orders "Prête à retirer" for 7 days or more, oldest first. From 14 days the line becomes "À annuler" (danger colour + alert icon + word, tinted background); 7–13 days is "À relancer" (warning colour + clock icon + word). Actions: "Copier l'email", "Ouvrir la commande", "Annuler la commande" (releases the copies, 10 s "Annuler" toast, ux.md 4.6). A note says the follow-up is manual.
6. **Accès rapides**: Saisie (session in progress, "Reprendre la session", "Nouvelle saisie", no key cap), Stock (1 842 lignes · 6 317 cartes · 143 réservées, ready-made filters "Prix manuels", "Réservées", "Ajoutées aujourd'hui"), Commandes (Reçues, Prêtes, Retirées sur 7 jours), Règles de prix (admin only: last change and author), Journal (5 last changes: who, what, when), Palette ("Rechercher ou agir…", Ctrl K). No separate KPI row: figures live in their sections.

Top bar: "Accueil" is the first section, current section marked in text (`aria-current`, weight, underline; "· Accueil" next to the logo below 768px). The logo leads to the dashboard.

## Business rules

### Price trend (section 3)

Exactly the rules of `order-preparation/consolidated` ("Cardmarket price trend"), unchanged:

- Data: `P0` = last price snapshot stored in the database, `P7` = the snapshot 7 days earlier, same product and finish. **The dashboard never calls Cardmarket**: everything comes from the daily snapshots already stored. The Cardmarket link only opens the product page.
- `Δ = P0 − P7` (€), `r = Δ / P7`. Thresholds on unrounded values; display Δ with 2 decimals and an explicit sign, r rounded to the unit.
- Levels (both thresholds required, top to bottom): Forte hausse `r ≥ +20 %` and `Δ ≥ +3,00 €`; Hausse `r ≥ +5 %` and `Δ ≥ +0,50 €`; Forte baisse `r ≤ −20 %` and `Δ ≤ −3,00 €`; Baisse `r ≤ −5 %` and `Δ ≤ −0,50 €`; Stable otherwise.
- Scope: cards in stock only (available or reserved quantity above 0). "Stable" cards are left out; a card without `P7` does not appear.
- Sort: by Δ € descending (absolute value for falls). Two levels can sit side by side (e.g. Urza's Saga, Hausse, ranks above Thoughtseize, Forte hausse); the chip gives the exact level.
- Sparkline: one point per daily snapshot, from J−7 (= `P7`) to today (= `P0`), joined by a smooth monotone curve (cubic, same as d3 `curveMonotoneX`): it passes through every snapshot and never overshoots between two of them, so the curve never shows a price that was not between two recorded ones. Its accessible name gives the range, minimum and maximum.

### Revenue (section 4)

- Collected = total of orders marked picked up over the period. Comparison always at the same point of the previous period (never a partial period against a whole one): week 486,00 € vs 412,00 € last week on Thursday at 15 h → +18 %.
- Points: Jour = hour (cumulative at the end of each hour, from opening at 10 h, compared with the **last open day** at the same hour), Semaine = day (Monday → today, compared with last week at the same day and hour), Mois = day (1st → today, compared with last month at the same date and hour). Day points sit at the centre of their column, the curve starts at 0 at the start of the period and today's point sits on the "now" line. Points are joined by a smooth monotone curve (never dips, never overshoots): a period without pick-up (shop closed on Wednesdays and Sundays in the sample) stays flat.
- Last open day: the most recent earlier day with opening hours (closed days skipped). On Thursday 10 Dec, Wednesday is closed, so the comparison is Tuesday 8 Dec (two orders: 112,00 € in 13 h – 14 h, 72,00 € in 17 h – 18 h, 184,00 € in all, matching the week sample).
- Month sample: December 1–10 = 116 / 0 / 234 / 170 / 260 / 0 / 96 / 184 / 0 / 206 € (from the two week samples), 1 266,00 € and 15 orders by Thursday 15 h, average basket 84,40 €, reserved 1 584,00 € · 22 orders. November: 3 672,00 € over the month, 1 014,00 € by the 10th, 940,00 € on the 10th at 15 h. When the previous month is shorter (no 31 November), the dashed curve stops at its last day and the tooltip says so.
- Week sample: Monday 96,00 € (1 order), Tuesday 184,00 € (cumulative 280,00 €, 3 orders), Wednesday closed, Thursday 206,00 € by 15 h (cumulative 486,00 €, 6 orders). Last week: 120 / 236 / 236 / 470 (412 at 15 h) / 640 / 900 / 900 €. Average basket 486 / 6 = 81,00 €.
- "Réservé sur la période" = reservations placed over the period minus those cancelled since (638,00 € · 9 orders): the potential revenue generated. "En attente de retrait" = every order "Reçue" or "Prête" right now, whatever its date (the money still to come through the counter).
- Tooltip on a column: "Mardi 8 déc. · 280,00 € encaissés cumulés · 3 commandes", plus the previous period's value.

### Follow-up (section 5)

- Orders "Prête à retirer" for at least 7 days, oldest first; "À annuler" from 14 days. Orders never expire on their own (ux.md 8.6): cancelling stays a staff action.
- Automatic customer notification stays an open question (A6): the mockup only offers "Copier l'email".

### Visibility

Every staff member who reaches the back-office sees the whole dashboard, revenue included. Only the "Règles de prix" card (and top bar link) is admin-only.

## Layout per range

| Width | Layout |
| --- | --- |
| < 768px | One column. "À faire" as a vertical list of rows at least 44px tall (action label visually hidden, arrow shown). A ranking line is a stacked block: rank + thumbnail + identity and level, then sparkline and prices, then stock, then a row of 44px icon actions. Hausses / Baisses tabs full width (44px segments), legend under the toggle across the panel. Chart full width, 12rem tall, every other hour label. Orders to follow up as stacked blocks with 44px buttons. Shortcuts in one column. Header `[menu] [logo] [Rechercher ou agir…] [avatar]`. |
| 768–1023px | "À faire" as a 2×2 grid. A ranking line has two zones: identity on the left; trend + sparkline, then stock + actions on the right. Revenue and orders to follow up each take the full width (one row per order: details, total, actions); the chart is 14rem tall. Shortcuts in 2 columns. Top bar without labels: "Troc'n'Troll" wordmark and the palette label hidden, palette as an icon button (see deviations). |
| ≥ 1024px | "À faire" on one row of 4. Ranking as a dense full-width table with a header row (#, Carte, Tendance 7 j, Prix enregistrés, Stock, Actions) and a sparkline column; icon actions with tooltips. Revenue (2fr) and orders to follow up (1fr) side by side. Shortcuts in 3 columns. |
| ≥ 1280px | Same zones, roomier: the action buttons show their labels ("Commande", "Lignes", "Cardmarket"), the top bar labels come back as in the anchor (tag "Back-office" from 1280px, "Raccourcis" and the user name from 1360px). |

No CSS `order`, no grid placement that changes the reading order (checked: focus order follows the display at every width). At 1366×650, "À faire" and the first four ranking lines are visible without scrolling.

## Tokens

Source: `tnt/stock-entry/consolidated` (`:root` copied verbatim). Second `:root` block for this screen:

| Token | Value | Origin / use |
| --- | --- | --- |
| `--tnt-primitive-emerald-300` | `#3ee08f` | copied from order-preparation (strong rise) |
| `--tnt-color-trend-strong-up` | emerald-300 | copied from order-preparation |
| `--tnt-color-trend-strong-down` | `--tnt-color-status-danger` | copied from order-preparation |
| `--tnt-size-trend-legend` | `26rem` | copied from order-preparation |
| `--tnt-color-scrim`, `--tnt-size-zoom-card` | as in order-preparation | copied with the card zoom block |
| `--tnt-color-chart-current` | `--tnt-color-accent-text` | **new**: current-period curve, dots |
| `--tnt-color-chart-previous` | `--tnt-color-text-muted` | **new**: previous-period dashed curve |
| `--tnt-color-chart-grid` | `--tnt-color-border-subtle` | **new**: chart grid lines |
| `--tnt-size-sparkline` | `6.5rem` | **new**: sparkline width (2rem tall) |
| `--tnt-size-chart` | `12rem`, `14rem` from 768px | **new**: revenue chart height |
| `--tnt-size-mover-thumb` | `2.5rem` | **new**: ranking thumbnail from 768px (3rem below) |
| `--tnt-skeleton-bg` | `--tnt-color-bg-raised` | **new**: skeleton fill |
| `--tnt-tooltip-shadow` | shadow on sunken | **new**: chart tooltip |

`--tnt-color-overdue` was not needed: "À annuler" uses `--tnt-color-status-danger`, "À relancer" `--tnt-color-status-warning`, always with an icon and a word.

## Components introduced here (prefix `db-`)

`db-todo` / `db-todo-item` / `db-todo-link` (action with counter), `db-seg` (anchor segmented control used as links, `aria-current`), `db-movers` / `db-mover` (ranking line with grid areas per range, `db-mover-cols` header), `db-thumb` (thumbnail that opens the zoom; `db-thumb--ph` placeholder), `db-sparkline`, `db-reserved`, `db-act` (icon action, label from 1280px), `db-chart` (smooth cumulative chart: `db-chart-plot`, `db-col`, `db-dot` (`--dx`, `--now`), `db-tip`, `db-now-label`, `db-chart-empty`, `db-chart--dense`, legend swatches), `db-compare-chip`, `db-kpi`, `db-od` (order to follow up, `--cancel`), `db-od-status`, `db-sc-*` (shortcut card), `db-chip`, `db-stat`, `db-log`, `db-empty`, `db-meter`, `db-skel` (skeleton). See `design-components.md`.

## Test identifiers

Dashboard: `dashboard`, `todo-strip`, `todo-item`. Ranking: `trend-movers`, `trend-movers-tab`, `trend-mover` (with `data-trend`), `trend-mover-sparkline`, `trend-mover-reserved`, `trend-movers-more`, `trend-movers-modal`, `trend-movers-modal-close`, `price-trend-link`, `trend-legend`, `trend-legend-toggle`, `card-zoom-open`, `card-zoom`. Revenue: `revenue-card`, `revenue-period-tab`, `revenue-collected`, `revenue-comparison`, `revenue-chart`, `revenue-reserved`, `revenue-pending`, `revenue-average`. Follow-up: `overdue-orders`, `overdue-order`, `overdue-order-copy-email`, `cancel-order`. Shortcuts and frame: `section-shortcut`, `orders-to-prepare-count`, `command-palette-trigger`. `undo-toast` and `toast-undo` are planned for the cancel toast, which no variant freezes (the plan lists no cancelled state); the component is `op-toast` from order preparation.

## Verification done

Chromium (Playwright, throw-away captures in `.scratch/dash/`), the 8 variants at 320, 390, 768, 1024, 1280, 1366×650 and 1440px:

- No horizontal page scroll at any width (one fix: the screen-reader table now sits in a visually hidden wrapper; the legend panel hangs from the panel edge from 768px).
- Static checks on the 8 variants: no orphan class, no duplicate id, no broken in-page anchor or `aria-labelledby`, no hex outside `:root`, no `var(--tnt-primitive-*)` outside `:root`, no `order` property, no inline colour, no external image, no "impression" in the copy.
- Accessibility order: tab order compared with the on-screen position at every width, no backward jump; one `h1`, no skipped heading level. Touch targets below 768px are at least 44px, except the logo link inherited from the anchor frame (30px tall, unchanged).
- Chart: curves are monotone cubic paths (`M`/`C`) generated from the sample data, the current one stops at now (Thursday 15 h; 15 h for the day; Thursday 10 at 15 h for the month), values match the displayed figures (486,00 € vs 412,00 €; 206,00 € vs 112,00 €; 1 266,00 € vs 940,00 €) and the hidden table.
- Ranking: every displayed level, Δ and % recomputed from the displayed `P7 → P0` against the order-preparation thresholds; sparklines start at `P7` and end at `P0`.

## Simplified or faked

- All data is sample data (customers, staff, orders, prices, journal). Card names stay English (ux 4.1). Orders 4F7K (Ragavan MH2 #138 foil, Fable NEO #141 ×2) and 9C2M match the order-preparation and stock-management mockups.
- Illustrations are copied from `stock-entry/consolidated/assets/` (13 cards + logo); lines 11 to 20 have labelled 63:88 placeholders (no zoom). Cardmarket links point to real product pages, nothing is fetched.
- "Copier l'email", "Ouvrir la commande", the palette and the shortcut links are not wired (`#` or links to other mockups).
- Chart tooltips appear on hover only (frozen open in `revenue-day.html`); the values are always available to screen readers in the hidden table. Keyboard access to individual points is left to the implementation.
- Opening hours (10 h – 19 h) and closing days (Wednesday, Sunday) are invented to show flat stretches.

## Decisions taken where the plan was silent or inconsistent

- **5 strong rises, not 4.** The plan's sample ranking has 5 "Forte hausse" lines (Ragavan, The One Ring, Orcish Bowmasters, Atraxa, Thoughtseize: +3,20 €, +23 %). The "À faire" item says 5, computed from the data.
- **"En attente de retrait": 812,50 € · 11 orders, not 236,00 € · 5.** The plan also keeps "Reçues (4), Prêtes (7)" and three overdue "Prêtes" orders; Reçues + Prêtes must equal the pending count.
- **8 snapshots, not 7.** `P7` is the snapshot 7 days earlier, so a 7-day trend needs J−7 to J0. This also makes "Tendances disponibles dans 4 jours" consistent with 4 snapshots stored.
- **"Jour" compared with the last open day** (decided by the user, replaces "yesterday" from the plan): Thursday is compared with Tuesday, since Wednesday is closed.
- **"Mois" compared with the same date and hour of the previous month** (decided by the user, same rule as the week).
- **Last-week Thursday in the week chart** is drawn as the whole day (470 €, daily point); the "same hour" value (412 €) is in the comparison text and the tooltip.
- **No key for "Nouvelle saisie"** (decided by the user): a single-letter shortcut makes no sense on a dashboard made of many cards. The `N` key cap is removed; the button is a plain link.
- **Thumbnail as the zoom trigger** (instead of the separate magnifier button of order preparation): the whole thumbnail is the link, with a small magnifier badge.
- **Language badge** on ranking lines, so the Cardmarket link's language filter is visible. If a product has copies in several languages, the link should filter on finish only (to decide).
- **Top bar between 768 and 1279px**: with one more section, the anchor bar overflowed by about 15px at 1024px and more at 768px. The "Back-office" tag is hidden below 1280px, and between 768 and 1023px the "Troc'n'Troll" wordmark is hidden, nav links are tighter and the Ctrl K key cap is hidden. From 768px the search field takes the free width between the nav and the tools (between 7rem and the anchor's 18.75rem), its placeholder truncating with an ellipsis: about 120px at 768px, 175px at 820px, full width from 900px. It no longer collapses to an icon (the icon-only field looked broken with free space next to it). The anchors are left as they are.

## Deviations from ux.md (to carry over by the user)

- New screen: back-office dashboard (`/admin`), to add to section 8 and the screen index.
- New "Accueil" entry, first in the back-office top bar (section 3, page frames); the logo leads to it.
- After sign-in, staff land on the dashboard instead of "Saisie" (8.17).
- Implied: the command palette (4.4) gets an "Accueil" screen entry.
- Open question A6 (customer notifications) now also covers the follow-up of orders not picked up.
