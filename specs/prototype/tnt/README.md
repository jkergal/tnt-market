consolidated_on: 2026-12-14

# TNT Market — prototype site

Disposable interaction-validation artifact, outside the spec-driven gates. Never promoted as-is: downstream spec or design skills consume the validated decisions.

## How to open

```powershell
pnpm dlx serve specs/prototype/tnt -l 4173
```

Then open `http://localhost:4173/` (site map). Never open the files directly: the pages share `localStorage` and use root-relative URLs. `?reset` on any page, or « Réinitialiser les données » in the « Proto » panel (right edge of every page), returns to the seed data. The panel closes with its « Fermer » button, Escape or a click outside.

## Pages

| Path | Frame | Source mockup | responsive | Status | States covered |
| --- | --- | --- | --- | --- | --- |
| `/admin/stock-entry/` | backoffice | `specs/mockup/tnt/stock-entry/consolidated/` (all six states) | desktop+mobile (768px, 1024px, 1280px) | built | resume screen, empty field, search with suggestions, versions + stage, set lock (number and name), not found + set aside, locked / partly locked / unlocked (preselected or "à préciser"), tile popover, multi-add, manual price, line edit, failed add + retry, undo (footer, line, `Ctrl+Z`), "À résoudre" filter, end of session summary, tablet modal / mobile full-screen stage, session drawer; motion batches A (add loop) and B (search, versions, stage, images, popovers, locks, price and trend); slow images simulation |
| `/home/` | storefront | `home` | — | planned | — |
| `/search/` | storefront | `search-results` | — | planned | — |
| `/card/` | storefront | `card-page` | — | planned | — |
| `/cart/` | storefront | `cart` | — | planned | — |
| `/admin/` | backoffice | `dashboard` | — | planned | — |
| `/admin/stock/` | backoffice | `specs/mockup/tnt/stock-management/consolidated/` (`table`, `filters-panel`, `bulk-selection`, `stock-sheet`, `line-history`) | desktop+mobile (768px, 1024px, 1280px) | built | table from the world (search, four quick filters, « Tous les filtres » panel / bottom sheet, chips, sort, pager, URL state), price and available quantity edited in place, stock sheet (version, état, langue, finition, quantity, price, back to the rule, remove), line history, selection (row, Shift+click range, page, all results) and bulk price / quantity / remove, undo toast + `Ctrl+Z`, field focus on the border, light motion (`sm-fx.js`), sheet draft kept across the line history, empty, loading skeleton and error + retry states |
| `/admin/stock/journal/` | backoffice | `specs/mockup/tnt/stock-management/consolidated/journal.html` | desktop+mobile (768px, 1024px, 1280px) | built | every stock line change newest first, grouped by day; search, member, date and type filters, chips, line filter (`?line=`), pager, empty state, live updates |
| `/admin/orders/` | backoffice | `order-preparation` (+ orders list, no mockup) | — | planned | — |

"Règles de prix" (back-office nav) is outside the prototype scope; its link leads to the site map entry `#p-out`. The Journal lives at `/admin/stock/journal/` (it shares the stock-management mockup and CSS). Links to planned pages resolve to their site map entry (`PAGES` registry in `shared/frame.js`: flip `built` when a page is added).

## Frames

| Frame | Markup and CSS copied from | CSS file |
| --- | --- | --- |
| backoffice | `specs/mockup/tnt/dashboard/consolidated/default.html` (top bar = the one of `stock-management/consolidated/` with its fixed "Rechercher ou agir…" field, plus "Accueil" first and the 768–1279px fit) | `shared/frames/backoffice.css` |
| storefront | not built yet (to copy from `search-results/consolidated/`, `.project/ux.md` section 3) | — |

The sprite of `shared/frame.js` also carries the icons of the stock-management mockup (pencil, history, sliders, filter, sort, sort-desc, tag, stack, trash) plus `i-sort-asc` (no anchor: the mockup only freezes a descending sort).

Frame additions (no anchor): the « Raccourcis » button shows a keyboard icon instead of the mockup's circled « ? » (the `?` key cap already says it), mobile section menu open state, focus rings on nav links, logo link 44px tall below 768px (known defect #6). The command palette, shortcuts panel and user menu are not built: their triggers show a toast (`Ctrl+K` too); `?` and « Raccourcis » list the stock entry shortcuts on that page.

`shared/base.css` also holds the motion tokens (prototype addition, see "Motion") and the rules that turn every transition and animation off under `prefers-reduced-motion` or `:root[data-motion="off"]`. `shared/base.css` holds the first `:root` block (identical in all eight consolidated mockups), the base rules, the atoms (badges, key caps, count, card image), a labelled 63:88 card placeholder and the prototype chrome (toast, « Proto » panel, site map). Fonts come from Google Fonts (`@import`, as in the mockups).

## Data model

`STORE_VERSION`: 2 (`shared/store.js`, key `tnt-site-v2`; 2 = structured audit log and the seed stock edits behind the Journal). Seed: `shared/data.js`. Read helpers shared by every page: `shared/domain.js` (`SITE.world`): search (4.1), sale price (8.13 rules), price trend (4.12, five levels), held and available quantities, French formatting. The fake "today" is `world.today` = 2026-12-10. New stamps (`W.nowIso()`) are that day at the real time of day, kept monotonic: a time not after the latest stamp of the world becomes that stamp + 1 ms (the fake day never changes, so an add made on an earlier real day at a later hour would otherwise sort first), with milliseconds to separate adds within the same second.

| Entity | Fields | Read by | Written by |
| --- | --- | --- | --- |
| `world` | `today` | all (via `nowIso`, dates) | — |
| `shop` | `name, address, phone, hours` | — (cart, card page later) | — |
| `session` | `staffId` (back-office user), `customerId` (storefront user, `null` = visitor) | frame, stock entry | « Proto » panel (staff switch) |
| `conditions` / `languages` / `finishes` | `code, name` / `code, name` (12, French names) / `code, label` | stock entry | — |
| `sets` | `code, name, releasedAt` (24 sets) | stock entry (search, order) | — |
| `setLockGroups` | `id, label, codes[], note` (related sets locked together) | stock entry | — |
| `cards` | `id, names{en,fr,de,it,es}, typeLine, manaCost, colors[]` (34 cards) | stock entry | — |
| `printings` | `id ("mh2-138"), cardId, setCode, number, rarity, finishes[], treatment, image` (45; `image: null` → placeholder) | stock entry | — |
| `priceSnapshots` | `printingId, finish, date, trend` — 8 per printing and finish (J-7 … today); `trend: null` = not listed yet (Nadu MH3 #193 foil → "Tendance indisponible") | stock entry (stage chart, sale price) | — |
| `pricingRules` | `coefficient, floor, conditionDiscounts{}, languageDiscounts{}, updatedAt, updatedBy` | stock entry (prices) | — |
| `staff` | `id, name, initials, role ('admin' \| 'staff')` | frame, stock entry, stock (history), journal | — |
| `customers` | `id, firstName, lastName, email, emailVerified, phone, createdAt` (8) | — | — |
| `stockLines` | `id, printingId, condition, language, finish, quantity, price (null = rule), priceMode ('rule' \| 'manual'), addedAt, addedBy, sessionId`. `quantity` includes the copies held by orders; available = quantity − held. A line emptied by « Retirer du stock » leaves the array (its history stays in the audit log). Seed: Ragavan MH2 #138 NM FR Foil (`sl-002`) has 2 copies at 44,90 € (manuel); three lines carry the −5 % bulk price of 9 déc. | stock entry (merge on add, line prices), stock, journal (« Voir la ligne ») | stock entry (add, undo, edit, manual price), stock (edits in place, sheet, bulk, remove, undo) |
| `entrySessions` | `id, staffId, startedAt, lastAddAt, endedAt, setLock (group id), stickyCondition, stickyLanguage, lines[], undo[]`; line: `id, kind ('add' \| 'aside'), printingId, finish, condition, language, quantity, at, status ('ok' \| 'failed'), stockLineId, price` or `text, note` for an aside; undo entry: `kind, lineId, stockLineId, qty, createdLine, createdStock, prevAt, prevPrice` | stock entry | stock entry |
| `cart` | `customerId, lines[{stockLineId, quantity}]` | — | — |
| `orders` | `id, number ("4F7K"), customerId, createdAt, status ('received' \| 'ready' \| 'collected' \| 'cancelled'), history[{status, at, by}]` (one timestamp per status change), `lines[{id, stockLineId, printingId, finish, condition, language, quantity, unitPrice, picked, missing}]` (9 orders) | frame (count of `received`), `domain.held` / `domain.heldBy` (stock: « réservée / dispo. », sheet and history notes) | stock (a sheet save that merges two lines moves the order lines to the kept line) |
| `sales` | `id, orderId, at, total, staffId` (one per collected order) | — | — |
| `auditLog` | Two families. Stock line changes (Journal, line history, constitution IV): `id, at, staffId, type ('stock.' + kind), kind ('add' \| 'qty' \| 'attr' \| 'remove' \| 'price' \| 'undo'), stockLineId, line {printingId, condition, language, finish}, before, after, note` (+ `sessionId`, `bulkId`, `undoOf`, `detail` when relevant). `before` / `after` hold only the touched fields: `qty` (available copies), `price` + `priceMode`, `condition`, `language`, `finish`, `printingId`; `null` = no line (before an add, after a full removal). Built by `W.audit`, shown by `W.auditValue` (`shared/domain.js`). Other events (`session.start`, `session.end`, `order.status`) keep `type` + `detail` only and stay out of the Journal. Seed: one « Ajout » per stock line at its date added, the manual prices of three lines, the `line-history` story of `sl-002` (quantity 2 → 3 by Hugo, its « Annulation », price 45,76 € (règle) → 44,90 € (manuel) by Léa), a bulk −5 % on three lines, an « Attributs » fix, an inventory count and a removed line (Orcish Bowmasters LTR #103 LP FR, `sl-r01`). | stock (line history), journal | stock entry (add, undo, line edit, manual price of a line), stock (every change and its undo) |

Seed of the open session (Léa Martin, started 2 déc. 14:05, last add 18:42): the lines of the `mixed-batch` mockup (11 adds, one failed, three set-aside lines), so the resume screen opens first. KPIs are computed from the lines (17 cards), not the mockup's frozen 412.

## Cross-page effects

- Stock: a price or available quantity edited in place, a stock sheet save, « Retirer du stock », a bulk edit and every undo change the stock line (or remove it) and write one audit entry per line; the Journal and the line history show them at once (also in another open tab), and stock entry sees the new quantities and prices.
- Stock sheet save to the attributes of another existing line → the two lines merge (copies added up, held copies and the order lines that hold them move to the kept line).
- Journal « Voir la ligne » → `/admin/stock/?line=<id>&panel=history` (the line history opens); line history « Voir tout le Journal » → `/admin/stock/journal/?line=<id>` (the Journal filtered on that line, as a removable chip).
- Stock entry add / undo / line edit / manual price → Journal entries (« Ajout » with the session, « Annulation », « Attributs » or « Quantité », « Prix »).

- Stock entry add / multi-add / retry → a stock line is created or its quantity grows (same printing, condition, language and finish), with `addedBy` and `sessionId`; an audit entry is written. Shows in `/admin/stock/` and the Journal; will show in `/search/`, `/card/` and the arrivals of `/home/` when built.
- Stock entry undo (footer, `Ctrl+Z`, line) → the stock quantity goes back; a line created by the session at 0 is removed; audit entry.
- Stock entry line edit → copies move to the stock line of the new attributes; audit entry.
- Stock entry manual price → the stock line gets `priceMode: 'manual'` and the price.
- Stock entry "Terminer la session" / "Nouvelle session" → `endedAt` set; audit entry.
- « Proto » staff switch → the top bar user and the admin-only "Règles de prix" link change on every back-office page; stock entry opens that member's own session.
- Every change is live in other open tabs (`storage` event).

## Faked

- No server: `localStorage` only (`shared/store.js`). Saving the session "on the server" = the persisted state.
- Adds always succeed, except after « Simuler un échec au prochain ajout » (« Proto » panel, stock entry): the line is marked « Échec » with « Réessayer » (`page.js`, `addCopies`).
- Set lock preload (4.9): 700 ms timer showing a thin progress bar under the chip (announced « chargement » to screen readers) while the field stays usable (`page.js`, `lock-set`).
- Resume screen: whether a session was resumed is kept per browser tab (`sessionStorage`), so every new tab or reload in a new tab shows it first, as the spec asks for an unfinished session.
- Prices: Cardmarket trends are invented, snapshots generated deterministically between a J-7 and a today value (`data.js`, `TRENDS`); sale prices come from the invented pricing rules.
- Card images: 21 real images copied from the consolidated mockups; the three wrong samples of `stock-entry/assets` (Dragon's Rage Channeler, Grief, Endurance: known defect #1) are not used, those printings and the others without image show the labelled 63:88 placeholder.
- Command palette, shortcuts panel, user menu: toast only. On the stock page, `?` and « Raccourcis » list the few page keys (Shift+click, `Ctrl+Z`, Entrée, Échap) in the prototype toast.
- Stock and Journal loading: everything is local and instant. « Simuler un chargement lent (bascule) » (« Proto » panel, stock page) shows 8 skeleton rows and « Mise à jour… » for 700 ms after each search, filter, sort or page change; « Simuler une erreur au prochain chargement » makes the next one fail with « Réessayer » (`admin/stock/page.js`, `refresh`).
- Stock undo: the « Annuler » toast and `Ctrl+Z` undo the last action of this tab only (the stack lives in the page, not in the world); the undo restores the exact snapshot of the touched lines, even if another tab changed them since.
- Journal times: new entries are stamped with the fake today (`W.nowIso`), so they all sort as « Aujourd’hui ».

## Stock entry decisions taken in the prototype (to validate)

- Behaviour source: no real page exists; behaviour comes from `.project/ux.md` 4.1, 4.2, 4.5, 4.6, 4.8, 4.12, 8.9 and the mockup README. Additions with no anchor are marked in the page `<style>` ("Prototype additions").
- Known defects fixed: #1 (wrong images not used), #2 and #9 (top bar from `stock-management` / `dashboard`), #4 (below 768px a 44px "Annuler le dernier ajout" icon button sits next to « Session »), #6 (logo link 44px), #10 (trend sentence uses the five levels of 4.12: "Hausse : +2,42 € (+9 %) les 7 derniers jours."; strong levels use the order-preparation colours). #7 (multi-add below the fold at 1366×650) is unchanged, as accepted.
- Suggestions: the entry field is an ARIA combobox. As soon as at least one card matches (a single match included), a list opens under the field (name in the matched language, then the French or English name, number of versions); the stage and the Versions panel preview the best card. A card is loaded only once it is chosen: Enter loads the highlighted row, or the only / first one when none is highlighted, and a click on a row does the same. Choosing never adds: it closes the list and moves focus to the selected version in the Versions grid, so the arrows work at once. Enter in the field after the list was closed with Escape also loads the previewed card. An exact code + number (or a number under a set lock) is not an autocomplete and opens no list: Enter adds at once when one exact number or a single version matches, otherwise it moves focus to the Versions (see collector numbers below).
- Enter / `Maj+Entrée` on a focused version adds +1 / Foil +1 with the "Pour cet ajout" values (the keys shown on the stage targets), so the loop stays on the keyboard: type, Enter, arrows, Enter. Once a card is chosen, Enter in the field also adds the stage version. While a session line is edited, Enter on a version previews it and leaves the line edit, without adding.
- État / Langue lock dropdowns: an unlocked value reads « Non verrouillé » (the mockup's « À chaque ajout » was unclear) and the list's clear button reads « Déverrouiller ». The whole control (badge and chevron) is one dropdown; hovering anywhere highlights it and clicking anywhere opens the list. The badge is display only; only its cross clears the value.
- Set lock list: opens right under its button at every width (it is not a bottom sheet below 1024px).
- Selected card glow: the stage gradient and the card halo take the card colour with the colours and logic of `search-results` (`data-mana-glow`): one colour → its glow (W `#e8d98a`, U `#2e8fe0`, B `#8a4fc8`, R garnet glow, G `#2f9e5a`); several colours or colourless → no glow. Tokens `--tnt-sf-glow-*` in `shared/base.css`. The flying card of an add keeps that glow.
- Stage placeholder (no image): exactly the box of the card image at every width, including the desktop shrink when the stage is short.
- Arrow keys: `↑`/`↓` in the field move the highlighted suggestion, or the preview through the versions when the list is closed; in the grid, all four arrows move between tiles.
- Enter on a printing without a Normal finish adds its only finish; `Maj+Entrée` adds Foil, else Etched. The second add target becomes "Etched +1" when a printing has Etched but no Foil (8.9 open point); Solitude MH2 #32 (Normal, Foil, Etched) reaches Etched through the multi-add segmented control.
- After an add the card stays selected, so the same card can be added several times in a row (overrides 8.9 "the field is cleared"): the query, the chosen card, the added version, the manual price and the open fiche (below 1024px) are kept; quantity and the price field reset. Focus stays on the control used (a version tile, a stage target); when the add came from the field, its text is selected so typing the next card replaces it. A set aside still clears the field ("Carte suivante" hint).
- Collector numbers match by their start (4.1 extension): a bare number (`13`) searches the locked sets under a set lock and every set without one (exact numbers first, most recent set first); a set code + number (`MH2 13`) searches that set. Results list the exact number first, then the numbers starting with the typed digits in numeric order (`#130`, `#138`, `#138s`). When the matches belong to several cards, each tile shows the card name. Entrée adds at once only for one exact number within a set (set lock or set code: the fast loop), a single matching version (even a partial number) or a version already picked; a bare number across every set never guesses the set: Entrée moves focus to the Versions. A note above or under the tiles says which case applies (across every set it suggests locking a set).
- Set lock + a name with no printing in the locked sets: a note "Aucune version dans MH2 + H2R : versions des autres sets." above the tiles.
- Lock override on the stage: changing État or Langue in « Pour cet ajout » overrides the État / Langue lock for the printing on the stage only. The values stay after each add, so that printing can be added several times in a row with them (field Entrée, stage targets, multi-add); the lock values come back as soon as another version or card is shown on the stage. A tile's +1 (or Entrée on a tile) for another printing adds with the lock values; values picked in a tile popover stay for that printing's next adds. While overridden, the stage sub-text says « Différent du verrou (NM · FR) : gardé pour les ajouts suivants de cette version… ». (Before: every add reset the values to the lock.)
- Unlocking a value in a session with no add yet leaves it "à préciser" (the `unlocked-center` state).
- Footer « Annuler » and `Ctrl+Z` undo the last action (add, multi-add, set aside) step by step; the line undo removes the whole line. `Ctrl+Z` also works in the entry field when it is empty.
- Manual price applies to the next adds of the previewed printing and becomes the stock line's price (`(manuel)`, "revenir à la règle").
- Clicking a session line opens it on the stage in edit mode (état, langue, finition, quantité, prix; "Enregistrer la ligne"). A manual price typed during a line edit is applied to the stock line at once, before "Enregistrer la ligne"; saving drops the undo entries of that line, so a line edit cannot be undone (open point in ux.md 10.2).
- "Terminer la session" shows a summary (no mockup) with "Nouvelle session" and "Voir le stock".

## Stock and Journal decisions taken in the prototype (to validate)

- Behaviour source: no real page exists; behaviour comes from `.project/ux.md` 8.10, 4.6, 4.8 and 5 and the mockup README. Styles: `admin/stock/sm.css` = the CSS of `stock-management/consolidated/table.html` copied verbatim (the Journal links the same file), plus a "Prototype additions" block at the end.
- Quantities in the audit log are **available** copies (what staff edit); reserved copies never appear there (they are not changes of the line). An « Ajout » that merges into an existing line shows « Quantité 1 → Quantité 2 »; a new line shows « 2 ex. · 23,10 € (règle) ».
- In-place edit (price, available quantity): the popover of the mockup floats over the cell; Entrée validates, Échap or a click outside cancels; an invalid value keeps the popover open and the hint says what to type. The quantity popover (not frozen) shows the reserved count instead of the rule price.
- « Prix » edited anywhere becomes manual; « Revenir au prix de la règle » (sheet) or the bulk « Prix de la règle » mode clears it.
- Bulk editors (open point of the mockup): « Modifier le prix » opens inline under the selection bar actions with three modes (Pourcentage, Valeur fixe, Prix de la règle), a value and an example on the first selected line; « Modifier la quantité » has « Fixer à » and « Ajouter ou retirer ». Applying keeps the selection. « Retirer du stock » applies at once (no confirmation, 4.6) and only takes available copies.
- Stock sheet: « Version » is a list pre-filled with the line's version (set, number, set name, treatment), ready to change (no « Changer de version » step; disabled when the card has one version); finishes that the version does not have are disabled; unsaved changes are named in the footer status; « Enregistrer » stays disabled without a valid change; « Annuler », ×, Échap or the scrim discard the draft. « Historique de la ligne » from the sheet keeps the draft: the history footer says how many changes wait and « Retour à la fiche stock » brings them back (page memory only, lost on reload). Saving to the attributes of another line merges the two lines (no anchor). Each save logs one entry per kind (« Attributs », « Quantité », « Prix »).
- « Retirer du stock » on a line with reserved copies keeps the line at its reserved quantity with « Quantité 0 » after; an emptied line leaves the table and its history stays reachable from the Journal.
- Selection: kept across pages and sorts; lines that stop matching the search or filters drop out of it. Shift+click selects a range on the page.
- No row keyboard navigation (removed: ↑ ↓ / Entrée / Espace on rows were not reliable and not useful on this screen). Rows are not focusable; Tab reaches the check box, the card name (opens the sheet), the editable cells and the history button of each row.
- Field focus (inputs and selects, both pages): the border turns to the focus colour and thickens by 1px; a composite field (search box, quick filter « Label + select ») shows one ring around the whole field. The global two-ring focus stays on buttons.
- Side panels: opening the sheet or the history moves focus to its title; closing returns it to the control that opened it (card name, history button). The line and the panel type live in the URL (`?line=sl-002&panel=sheet`), so a panel survives a reload and can be linked.
- Journal: the mockup's older filter grid is kept as frozen (design-components open question); the type filter is multi-select (« Tous » clears it); 16 changes per page; « Voir la ligne » in « Détail » while the line exists; `?line=` filters on one line. Session starts, session ends and order status changes are not shown (constitution IV: stock lines and their price only).
- Not built on these pages: the command palette (frame toast), the card image hover preview (as in the mockup), a date range picker (« Période… » left out).

## Motion

No anchor: the consolidated mockups only define `--tnt-duration-fast` (120ms, press scale) and remove all motion under `prefers-reduced-motion`. Everything below is a proposal to validate, then to carry into the design system (feature 002).

- **Tokens** (`shared/base.css`): `--tnt-duration-base` 180ms, `--tnt-duration-slow` 320ms, `--tnt-duration-settle` 1600ms, `--tnt-ease-out`, `--tnt-ease-in`, `--tnt-ease-in-out`. JS reads them with `SITE.tok()`.
- **Rules**: only `transform` and `opacity` move (Web Animations API or CSS keyframes); nothing on the add path waits for an animation (stock, session, cleared field and focus are done first; measured 22–37 ms per add with motion, 13–20 ms without, target 100 ms); animations start only after an action. During a burst of typing (keys less than 160 ms apart) the search-side effects are skipped. Three exceptions to transform/opacity, all paint only (no layout): the trend line draw animates `stroke-dashoffset`, the stage card's loading sheen animates `background-position`, and the focus ring grows in through `box-shadow` (120 ms).
- **Off switch**: system `prefers-reduced-motion`, or « Animations : activées / désactivées » in the « Proto » panel (`shared/frame.js`, stored per browser in `localStorage` key `tnt-proto-motion`, sets `data-motion` on `<html>`). `SITE.motion()` tells pages whether to animate.

### Batch A — the add loop (`/admin/stock-entry/`, built 2026-12-11)

- **Add feedback**: a "✓ +1" (or "✓ ×3", "✓ Foil +1") pill rises from the button used (tile, stage target, popover; the stage target for Enter / Maj+Entrée).
- **Fly to the session**: a copy of the card image flies on a slight arc from the tile or stage card to the thumbnail of its session line, which lands with a small pop (≈380 ms). It aims at the line's final place at the top of the list (layout position with the list scrolled to the top), so a line merged from far down the list, or a scrolled list, does not send the card below the visible list. Below 1024px it flies to the « Session » button, whose count bumps. No fly for a retry or a failed add.
- **Session list** (keyed update: unchanged lines keep their node, so images never reload): a new line slides in at the top while the others slide down (FLIP); a merged line (×2 → ×3) slides up from its old place and its quantity pops; the latest line starts with a stronger success tint that settles to the mockup's 13% in 1.6 s; an undone line slides out to the right while the others close the gap; the list scrolls back to the top after an add.
- **KPIs**: cartes, lignes and € count to the new value (≈450 ms) with a 2px lift.
- **Footer « Dernier ajout »**: the old copy leaves upward and the new one enters from below (reverse for an undo); an add sweeps a success gradient across the footer.

### Batch B — search, versions, stage, locks, price (`/admin/stock-entry/`, built 2026-12-11)

- **Suggestions**: the list opens with a fade and a 4px drop and fades out when it closes; the highlighted row is one indicator (accent border + raised background) that slides between rows and keeps the row in view.
- **Version count**: "5 versions" fades in when it changes.
- **Versions grid** (now a keyed update, like the session list: tiles keep their node, so images do not reload and the scroll position is kept): when the card changes, its tiles come in one after the other (18 ms apart, at most 8 staggered) and the grid scrolls back to the top; selecting another printing of the same card pops the ✓ on its tile and settles the tile; under a mouse from 768px, a tile lifts 2px on hover.
- **Stage**: the card cross-fades to the new printing (the old image fades out above, the new one scales in from 96%), the title block slides up 4px; the first card shown from an empty stage fades in; "Carte suivante" / "Aucune carte pour…" fade in when they replace the card.
- **Price and trend**: the trend line draws itself from J-7 to today, then the area fades in, the last point pops and the sentence slides in; it redraws for a new printing or finish (and when the stage modal opens below 1024px). With the same printing, a new price (finish, état, langue) rolls in; the manual price field scales in.
- **Image loading**: the tiles and the stage card shimmer while their image loads (the sheen is already crossing on the first frame), then the image fades in; the stage keeps its 63:88 card box. Faked: « Simuler des images lentes (bascule) » in the « Proto » panel delays the stage and grid images by 0.5–1.3 s (local images otherwise load at once).
- **Popovers** (set lock list, État / Langue lists, tile « Ajouter »): they grow from their trigger (the tile one from below, the lists from above); below 1024px the bottom sheet slides up; the closed one fades out.
- **Locks and choices**: a new locked value (lock bar) pops in; the set lock chip slides in when it is set or removed; the faked set preload now shows a thin bar filling under the chip (700 ms, kept across re-renders) instead of "chargement…" (still announced to screen readers); chips and segments shrink to 94% on press and the newly checked one pops; when État and Langue are both chosen ("à préciser" → ready) the add targets fade from 40% to full strength.

### Batch C — panels, resume, failures, details (`/admin/stock-entry/`, built 2026-12-11)

- **Stage modal and session drawer** (below 1024px): the stage dialog grows in from 96% (768–1023px) or the full-screen sheet rises 1.5rem (below 768px); the session drawer slides in from the right; the scrim fades in. On close (« Fermer », Escape, scrim) they play the reverse while focus is already back on the trigger; a closing panel keeps its display until its exit ends, inert and hidden from assistive tech. Opening one panel while the other closes keeps the scrim.
- **Mobile section menu** (below 768px, `shared/frame.js`): the list drops in 0.5rem with its links one after the other; on close (button or Escape) it fades up.
- **Resume → entry**: « Reprendre la session » fades the summary card out while the entry blocks come up one after the other (search, locks, stage, versions, session).
- **Failed add and retry**: a failed line shakes once and its « Échec » badge pops in (instead of the success tint). « Réessayer » drops the failed line in the same update as the new add, so the failed line slides out while the new line enters at the top with the success tint.
- **« À résoudre » counter**: grows in when the first line to resolve appears, bumps when its count changes (set aside, undo, removal, other tab).
- **Stepper** (« Plusieurs exemplaires »): the new value rises from below (+) or drops from above (−).
- **Foil sheen**: on « Foil +1 » / « Etched +1 » (stage targets and tile buttons), a light band crosses the foil surface on hover (mouse only), on keyboard focus and on press.
- **Focus ring**: grows in over 120 ms instead of snapping on (every focusable element of the page and the frame).

### Stock and Journal motion (lighter than stock entry)

`admin/stock/sm-fx.js` (`SITE.fx`, loaded by both pages). The pages re-render with `innerHTML`, so each render snapshots the DOM first and animates only what changed (typing in the search never replays an entrance). Opacity, `translate` and `scale` only (individual properties, they compose with the mockup's transforms), except the changed-row tint (background colour). Off under reduced motion or the « Animations » switch.

- **Press feedback** (CSS, `sm.css`): every button, toggle, chip cross, stepper button and check box shrinks slightly while pressed (`scale` 0.96, primary 0.98); hover and state colours ease over 180 ms; row hover eases in.
- **Rows**: arriving rows (first load, search, filter, page, skeleton → rows) slide up 6px one after the other (18 ms apart, 10 at most); a new sort moves them all. A row whose stored values changed (save, in-place edit, bulk edit, undo, another tab) starts success-tinted and fades back over 1.6 s, and its changed numbers (quantity, price) rise into place.
- **Toggles and check boxes**: a box or a toggle (finish, bulk mode, Journal type) taking a new state pops (0.86 → 1.08 → 1).
- **Filters**: a new chip and the « Filtres » count grow in; the result count fades to its new text; « Tous les filtres » drops 6px from its button (rises 2rem as a bottom sheet below 768px); the Journal filter grid drops in below 768px.
- **Selection**: the selection bar slides in with the first selected line, its number rises when it changes; a bulk editor slides in under the actions.
- **In-place edit**: the popover grows in from 94%; an invalid value shakes it.
- **Side panels**: the sheet or the history slides in 1.5rem from the right (scrim fades in below 1024px); sheet ↔ history of the same line crossfades; the history entries come one after the other. In the sheet, a « modifié · avant » note slides in, the quantity value rises or drops with + / −, « Enregistrer » pops when it becomes available, an invalid value shakes the footer message.
- **Undo toast**: rises 0.75rem when it appears, pops when it is replaced, slides down when it times out.
- **Closing** (every layer that opens plays the reverse, a little faster, with an ease-in): « Tous les filtres » lifts back to its button (drops as a bottom sheet below 768px), whether closed by its button, « Afficher », Échap or a click outside; the sheet or the history slides out to the right and the scrim fades (×, « Annuler », Échap, scrim) — from 1024px it is a grid column: its track shrinks to 0 (grows from 0 on opening) so the table widens or narrows with it, the panel keeping its width and being clipped at the edge (`columnFx` in `admin/stock/page.js`; the opening waits for the first painted frame of the render); the bulk editor and the selection bar lift and fade; the in-place edit popover shrinks back to 94% (validated, cancelled or click outside); the Journal filter grid lifts below 768px. The render has already thrown the layer away, so `SITE.fx.leave` replays it as a ghost: the old node pinned where it stood, inert, ids and test ids stripped, removed when the exit ends. The layout under the other layers settles at once.

## Reminder

Disposable interaction-validation artifact, outside the spec-driven gates; never promoted as-is, never committed automatically.
