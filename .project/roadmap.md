# Roadmap

Global product view. Spec Kit has no cross-feature view, so this file lists the large MVP features in delivery order (target 8 to 12). Each entry becomes one `/speckit-specify` cycle.

Feature numbers follow the delivery order and become the spec prefix (`001-...`).

## Ordering rules

- The catalogue comes first: every other feature depends on its Prisma models (cards, printings) and on the nightly sync job.
- The design system comes before any feature with UI: `better-tailwindcss/no-unknown-classes` rejects token classes until `theme.css` exists.
- Search comes before stock entry: stock entry relies on name autocomplete and on set code + collector number lookup. Stock status is joined into search at query time once the stock table exists (feature 6).
- A customer account is mandatory to reserve (decision of 2 December 2026), so authentication comes before the cart.
- The back-office dashboard comes last: it aggregates stock (006), entry sessions (007), orders (010, 011) and price snapshots (001).
- Buylist ("buy and sell") is out of the MVP.
- Screens covered by a consolidated mockup (`specs/mockup/tnt/<screen>/consolidated/`) follow it: the mockup is the visual source of truth, `.project/ux.md` the reference for the rules.

## MVP features

### 001. Catalogue and data synchronisation

- Goal: a local, always up-to-date catalogue of Magic cards and printings (Scryfall, localized names fr/de/it/es) with the Cardmarket price guide, refreshed nightly.
- Depends on: nothing.
- Notes: generic product model (`game` field). Rebuilds the search table. Free and official data sources only, no scraping: Scryfall bulk data for the catalogue, the public Cardmarket price guide for prices. Join key: Scryfall `cardmarket_id` = Cardmarket `idProduct`. Sources, job design and decisions already taken: follow-up `2026-12-01-NOKEY-card-data-sync-implementation.md`.
- Price snapshots: the sync records one snapshot of the Cardmarket trend price per day, per printing (`cardmarket_id`) and per finish (`trend`, `trend_foil`), without language or condition, kept for at least 8 days so that a 7-day trend can be computed (rules in `.project/ux.md` 4.12). Consumers: 007 ("Évolution du prix"), 011 (trend per pick line), 012 (ranking and sparklines). No screen ever calls Cardmarket directly.
- Open before specify:
  - `all_cards` vs MTGJSON `foreignData` for localized names (to settle in `/speckit-clarify`);
  - job scheduler (cron container, queue worker);
  - how long price snapshots are kept beyond 8 days;
  - whether to prefill the snapshots with the MTGJSON price history, so trends are available from the first days;
  - how Cardmarket exposes etched printings (separate product or not).

### 002. Design system

- Goal: tokens (`tokens.css`, `theme.css`), base Radix + CVA components, storefront and back-office densities, deferred design-system tests.
- Depends on: nothing (can run in parallel with 001).
- Notes: must exist before any feature with UI. Input: `.standards/ui/design-system.md`, design system guidelines supplied by the product owner at specify time, the consolidated mockups of `specs/mockup/tnt/*/consolidated/` (their `design-tokens.md`, `design-tokens.json` and `design-components.md` are proposals of tokens and components, never applied as is), follow-up `2026-12-02-NOKEY-design-system-deferred-tests.md`, follow-up `2026-12-10-NOKEY-mockup-known-defects.md`. ADRs for the architecture are written here. The spec includes the interactive components required by `.project/ux.md` 4.10 (combobox, command palette, data table with cells editable in place, selection grid, capped stepper, segmented control, drawer and side panel, popover and bottom sheet, modal, toast with action, skeleton, horizontal rail) and the FR / EN language switch.
- Open before specify: none.

### 003. Accounts and authentication

- Goal: Better Auth with customer, staff and admin roles, one central server-side guard, protected `/admin`. No 2FA and no login rate limiting in the MVP (constitution IV).
- Depends on: 002 (login and account screens).
- Notes: customer account mandatory to reserve; customers sign in with email and password only (decision D19 of `.project/ux.md`). Roles: `customer` (storefront), `staff` (back-office) and `admin` (back-office plus business rule configuration such as pricing rules); staff and admin accounts are created by a server command. Transactional emails (email verification, password reset) are sent through an injected interface. Also delivers the back-office frame (top bar with "Accueil" as its first section, "Raccourcis" panel) that the `/admin` screens plug into. After sign-in, staff land on "Saisie" until feature 012 delivers the dashboard, then on the dashboard. The customer sign-in and sign-up block is prototyped inline in the cart (`specs/prototype/tnt/cart/`, `.project/ux.md` 8.14, D89): tabs "Se connecter" / "Créer un compte", "Prénom et nom" with "Affiché au comptoir lors du retrait.", the password rule "8 caractères minimum." shown before typing, field errors one at a time under their field, one generic "Email ou mot de passe incorrect" banner, "Un compte existe déjà avec cet email" with "Se connecter", a spinner and a busy label in the button with the fields kept. 003 delivers that block on its "Se connecter" page; its inline version in the reservation flow and the cart merge at sign-in come with 010 (D90). The "Se connecter" page, password reset, e-mail verification, "Mon compte" and sign-out are not prototyped.
- Open before specify: none blocking. To confirm in clarify: one "Prénom et nom" field or two, and the sign-in proposals that the cart mockup does not freeze (sign-up tab, error wordings, busy labels; `.project/ux.md` 8.14, 10.2).

### 004. Search

- Goal: instant storefront search on PostgreSQL only: autocomplete, partial multi-field matching, filters, sorting, URL-reflected state, `searchCards` module.
- Depends on: 001, 002.
- Notes: top priority of the storefront. Delivers the storefront frame (header with the search bar, footer; `.project/ux.md` 3, D66), the home page with its central search bar and the "Click & Collect" explainer (009 adds the arrivals preview) and the results page; the "En vitrine" spotlight of the home mockup is not part of it (Later). The HTML/CSS/JS prototype of the results page and the storefront frame is done (`specs/prototype/tnt/search/`) and `.project/ux.md` 8.2 follows it (D66 to D72, D78): names in French, facets that apply to the card, its printings or its copies (D69), filters applied at once from 1024 px and pending in a drawer below (D70), sort with its natural order and in-stock first (D71), everything in the URL with one history entry per change, 12 tiles per page, skeleton while refining, empty state with "Retirer « … »" per filter and an error state (D72). Result tiles have no printing picker and no finish badges ("+ N autres versions", `.project/ux.md` 8.2); clearing the header field on the results page removes the query (D85). The prototype of the home page and of the storefront suggestions is done too (`specs/prototype/tnt/home/`, `shared/autocomplete.js`) and `.project/ux.md` 4.1 and 8.1 follow it (D79 to D84): one suggestion component for the home central field and the header field of every other storefront page (D82); at most 5 rows then "Voir tous les résultats pour « … »", name rows that open the card page on the printing a tile would show, "Cette version" rows for a set code and a number (numbers by their start), no row for a bare number (D79); no row highlighted until an arrow key or a mouse hover, Enter alone submits the search (D80); the list floats over a dimmed, inert page and keeps its previous rows while loading (D81); the home page has a one-row header without search, the central search bar, the "Click & Collect" explainer, and the latest arrivals block with its skeleton, empty and error states (D83, D84). One color glow rule for the whole site (D86: one color → its glow, several → gold, colorless → silver), used by the search color filter halo and by the result and arrival tiles, which light up in their card's color under a mouse or keyboard focus. Delivered later: every part that reads the stock (006, see `.project/ux.md` 8 "Screens and shared elements by roadmap feature"); the cart badge (010). Performance targets: autocomplete p95 < 50 ms on the server and < 150 ms perceived (keystroke to suggestions); filtered results p95 < 200 ms on the server. Benchmarked on the real catalogue during plan.
- Open before specify:
  - where a chosen suggestion leads before the card page of feature 008 exists;
  - the storefront suggestion points not frozen by the mockups (no-match line, list floating over the page) and the prefetch of the highlighted suggestion, not simulated by the prototype (`.project/ux.md` 4.1, 4.9, 10.2);
  - bare numbers in the suggestions (the prototype gives no row; the results apply them, D69);
  - focus after a page change, facet counts, and how results follow stock changes made elsewhere (`.project/ux.md` 8.2, 10.2).

### 005. Pricing rules

- Goal: sale price computed from the Cardmarket `trend` with configurable rules (coefficient, floor, discounts by condition and language).
- Depends on: 001, 003 (configuration reserved to the `admin` role).
- Notes: each saved version of the rules keeps its author and date. The manual price per stock line belongs to 006.
- Open before specify:
  - exact rule precedence and rounding (clarify);
  - sale price of a printing with no Cardmarket reference price.

### 006. Stock management and audit log

- Goal: stock lines (printing, condition, language, finish, quantity, price, date added), manual price per stock line, search and bulk edits, audit log limited to changes of stock lines (quantity, attributes, removal) and of their price; stock status wired into search and autocomplete.
- Depends on: 001, 003, 004, 005.
- Notes: available quantity = stock minus copies held by pending orders; the table shows "réservée / disponible" and only the available quantity is editable. A stock sheet per line edits every attribute, including the printing (a pre-filled "Version" list); a save onto the attributes of another line merges the two lines. Filters: four inline plus a "Tous les filtres" panel with all eight. Bulk edits of price (percentage, fixed value, back to the rule) and quantity (set, add or remove) open inline under the selection bar; every change applies at once with an undo toast and `Ctrl+Z`, and each undo is logged. The "Journal" (`/admin/stock/journal/`) and the line history show the audit entries with the touched fields before and after (available copies, price with its source). The HTML/CSS/JS prototype of both screens is done (`specs/prototype/tnt/admin/stock/`) and `.project/ux.md` 8.10 follows it (D54 to D65). Delivers the back-office command palette (`.project/ux.md` 4.4); every later back-office feature adds its own entries. Delivered later: reserved copies and the order lines moved by a merge once orders exist (010); "Ajout" entries from entry sessions (007). Stock in the storefront search (`.project/ux.md` 8.2, D68, D69, validated in the prototype): the displayed printing of a tile (the cheapest in stock after the copy filters, else the most recent), "À partir de", the stock line, "Réf. Cardmarket" on sold-out tiles, in-stock first in every sort, "En stock seulement", the finish, language and condition filters on the available copies (they imply in stock), the price filter on "À partir de" and the sort "Ajouté au stock"; every storefront figure is the available quantity, so a printing whose copies are all held by orders reads "Épuisé".
- Open before specify:
  - migration of the existing stock from the current website (ask the shop; non-blocking for 001 to 005);
  - the command palette, not covered by the prototype: where a card result leads and the entries of each screen (`.project/ux.md` 4.4, 10.2);
  - undo scope (per user or per screen, how long) and what an undo does when someone else changed the line since;
  - the open points of `.project/ux.md` 8.10 and 10.2 for stock management (line merge and its price, date range filter, one filter pattern for the stock table and the "Journal", journal entries of a stock entry line edit, a line left at 0 copies, motion durations);
  - the search price filter on "À partir de" only, and how the storefront follows stock changes (`.project/ux.md` 10.2).

### 007. Stock entry

- Goal: the fastest possible entry of cards into stock, visual, mouse-first with keyboard accelerators, with two modes: mixed batch and new set mode.
- Depends on: 004, 006.
- Notes: locked condition and language (the finish is chosen at each add: "+1" Normal, "Foil +1" Foil), running session view, optimistic updates, undo instead of confirmation. Every stock change of a session writes the audit entries of 006 ("Ajout" with the session, "Annulation", "Attributs" or "Quantité" for a line edit, "Prix"; `.project/ux.md` 8.9 "Stock effect"). The "Évolution du prix" card reads the price snapshots of 001. Parked: CSV import from scanning apps, camera recognition.
- Open before specify:
  - the shop's real entry workflow (volumes, sorting order, hardware). Starting from the assumptions of `.project/ux.md` (section 10.1): bursty sessions of hundreds to thousands of cards, one desktop computer with a single reasonably sized screen, keyboard and mouse, no scanner; the UX phase and the HTML/CSS/JS prototype (`specs/prototype/tnt/admin/stock-entry/`) are done, and `.project/ux.md` 8.9 follows the prototype;
  - sale price of a card with no Cardmarket reference price (frequent in new set mode, same question as 005);
  - etched copies: the prototype applies the proposed default ("Etched +1" when a printing has Etched but no Foil, other finishes through multi-add), to confirm with the shop (`.project/ux.md` 10.2);
  - the open points of `.project/ux.md` 8.9 and 10.2 for stock entry (collector number prefix matching scope, line edit undo and manual price before save, removal of a failed line, motion durations).

### 008. Card page

- Goal: card page per printing with its stock lines by condition, language and finish (each with a capped stepper and "Ajouter"), the "Autres versions en stock" rail, condition explanations (popover or bottom sheet) and double-faced cards (Recto / Verso).
- Depends on: 004, 006.
- Notes: foil is always explicit. No gallery of all printings, no Cardmarket reference price, no foil effect, no printing picker in search results (`.project/ux.md` D27, D11). The HTML/CSS/JS prototype is done (`specs/prototype/tnt/card/`) and `.project/ux.md` 8.3 and 8.8 follow it (D73 to D78): only stock lines with available copies, sorted by finish, condition, FR first and price; the stepper capped at available minus the copies already in the cart, with "Déjà n dans votre panier · Voir le panier"; a confirmation with "Voir le panier" and the cart badge updated at once; the stock summary ("En stock · n exemplaires", "Plus que 1", "Épuisé pour cette version", "Épuisé"); the rail of other printings in stock, most recent set first, opened without reload (URL, back and forward, focus on the title), or one line when no other printing is in stock; the condition description (one at a time, no focus trap); details with both faces and legalities by format; the back link to the last results page; stock skeleton, stock error with "Réessayer" and an unknown printing; the card color glow (D77, with the site rule of D86: several colors → gold, colorless → silver). The condition guide page itself (`.project/ux.md` 8.8) is not prototyped.
- Open before specify:
  - "Ajouter" needs a cart, which feature 010 delivers: decide whether 008 ships a minimal cart (lines and header badge) or ships without "Ajouter" until 010;
  - what "Ajouter" does when the available quantity changed since the page was shown, whether another printing shows a stock skeleton or is prefetched, and the proposal without a mockup anchor (English name under the title) (`.project/ux.md` 8.3, 10.2).

### 009. Stock arrivals

- Goal: newest-first list of what was added to stock, full history with cursor pagination, filters, home page preview.
- Depends on: 006, 004.
- Notes: an add undone during the entry session disappears from the arrivals. The home page preview is prototyped (`specs/prototype/tnt/home/`) and `.project/ux.md` 8.1 and 8.4 follow it (D84): an arrival is one stock line (its badges, its price after "Arrivé aujourd'hui" / "Arrivé hier", its own available copies) and opens the card page on its printing; the preview lists the lines added today or yesterday that still have available copies, newest first, 12 at most (6 below 768 px), with "Voir tous les arrivages"; a line with no available copy leaves the preview but stays in the history, marked "Épuisé"; the preview follows stock changes at once; loading shows skeleton tiles in the block only, no arrival shows "Rechercher une carte" (focuses the central field), an error replaces only the block with "Réessayer". Until 009 ships, 004 delivers the home page without the preview. The arrivals history page (8.4) is not prototyped.
- Open before specify:
  - the arrivals window of the home preview (today and yesterday only, so it is often empty after a closed day) and whether copies added to an existing stock line count as an arrival (`.project/ux.md` 10.2);
  - how the preview follows stock changes in the application (`.project/ux.md` 5, 10.2).

### 010. Cart and reservation

- Goal: a signed-in customer fills a cart and validates it; an order with a short number is created and the copies are held.
- Depends on: 003, 006, 008.
- Notes: no online payment, no delivery; pickup and payment in the shop. The server recomputes prices and totals. The confirmation page is part of the feature (order number, the shop's phone for cancellations). Orders record a timestamp for each status change, needed by 011 and 012 ("prête depuis", "retirée le"). The HTML/CSS/JS prototype of the cart, the inline sign-in and the confirmation is done (`specs/prototype/tnt/cart/`) and `.project/ux.md` 8.5, 8.6 (confirmation) and 8.14 (inline sign-in, cart merge) follow it (D87 to D92): one URL with the steps in place ("Panier (n) › Connexion › Récapitulatif", `?step=sign-in`, `?step=summary`, `?order=<number>`), "Connexion" skipped when signed in (D87); cart lines capped at their available copies, which follow stock changes at once, "Retirer" undone in place with "Retiré · Annuler" (D88); the summary with the merge notice, the read-only lines and the pickup block; a stock conflict adjusted line by line at confirmation (lines removed or reduced, flagged in place, confirm again) and a confirmation error with "Réessayer", the cart intact (D91); confirming creates a "Reçue" order whose lines hold the copies at the unit price of that moment, so every storefront availability drops, stock management shows the reserved copies and the cart is emptied (D92); the confirmation can be reloaded. Also delivers the parts of other screens that need the cart or orders: the cart badge of the storefront frame (`.project/ux.md` 3), "Ajouter" and "Déjà n dans votre panier" of the card page (008), the reserved copies of stock management and the order lines moved by a merge (006), and the inline sign-in block with its cart merge (on top of 003). "Mes commandes" (`.project/ux.md` 8.6) has no mockup and is not prototyped.
- Open before specify (defaults proposed, to confirm in clarify):
  - order number format (short; the prototype uses 4 characters without 0, O, 1 and I, A4);
  - customer cancellation (default: only the shop cancels, decision D15 of `.project/ux.md`);
  - notifications by simple email (confirmation, ready for pickup; the prototype sends none, A6);
  - what happens when a price changed between the cart and the confirmation (the prototype keeps the price of the moment, without notice);
  - how long a visitor's cart and an account's saved cart are kept, whether the cart holds copies for a short time, and no pickup deadline for the customer (`.project/ux.md` 10.2);
  - the cart merge rules (add up or keep the larger quantity, unavailable lines, the cart at sign-out) and the "Prénom et nom" field (`.project/ux.md` 8.14, 10.2);
  - "Mes commandes": list, detail and status timeline without a mockup (`.project/ux.md` 8.6);
  - how the cart follows stock changes made elsewhere in the application (`.project/ux.md` 5, 10.2).

### 011. Order preparation

- Goal: back-office order list (find by number or customer, filter by status), pick list (set, number, condition, language, finish), missing lines, status changes up to the handover at the counter (one sale per collected order), cancellation releasing held stock, completion removing stock for good.
- Depends on: 010.
- Notes: statuses "Reçue", "Prête à retirer", "Retirée", plus "Annulée" (A5, to confirm against the shop's current site). Orders not picked up are cancelled manually by staff, no configurable lifetime. "Marquer prête à retirer" is always available, whatever the progress. Each pick line shows the price trend (reads the price snapshots of 001) and a card zoom; the printable pick sheet is a compact A4 page (about 40 lines). The HTML/CSS/JS prototype of the orders list (no mockup, stock management classes) and of order preparation is done (`specs/prototype/tnt/admin/orders/`) and `.project/ux.md` 8.11 and 8.12 follow it (D93 to D100): status tabs with counts on the pending ones, a search on the number and the customer, pending orders oldest first, 16 per page, live new reservations (D93); one URL for the list, the order and its printable sheet (D94); a click anywhere on a pick line checks it, "Marquer prête à retirer" never blocks and says how many lines were not checked (D95); a missing line leaves the order and its copies leave the stock, the storefront availability unchanged (D96); "Prête à retirer" keeps the copies held and offers "Marquer retirée" at the counter, which records one sale and takes the copies out of the stock, and "Annuler la commande" (from "Reçue" or "Prête à retirer") puts them back on sale (D97); every status change applies at once with an undo toast and `Ctrl+Z`, and is recorded in the order history and the audit log, outside the "Journal" (D98); card zoom, "Tendances" legend, "Tendance indisponible" and the printable sheet in the chosen sort (D99). Also delivers the drop of the back-office "Commandes" count (orders "Reçue", D100) and the stock changes of stock management caused by orders (released, collected and missing copies, `.project/ux.md` 8.10). Not prototyped: customer notifications (A6), opening an order from the command palette (4.4), editing an order's lines.
- Open before specify (defaults proposed, to confirm in clarify):
  - missing line: whole line only, copies out of the stock, stock change outside the "Journal", what the customer is told (the prototype's choices, `.project/ux.md` 10.2);
  - cancellation: no reason recorded, no notification, no reversal of a collected order;
  - orders not picked up: whether the "Prêtes" tab shows "Prête depuis" and flags orders to follow up (D35) or leaves it to the dashboard (012);
  - undo scope of order actions, and whether undoing "Marquer retirée" may delete the recorded sale;
  - how the list and the "Commandes" count get new reservations (`.project/ux.md` 5, 10.2).

### 012. Back-office dashboard

- Goal: the staff landing page: actions to do, strongest rises and falls of the stock over 7 days, collected revenue compared with the previous period, orders to follow up, quick access to every section.
- Depends on: 001, 006, 007, 010, 011.
- Notes: no Cardmarket call, everything comes from the price snapshots of 001; every staff member sees the revenue, only the "Règles de prix" card is admin-only; opening hours are a constant in the MVP (used to compare "Jour" with the last open day). Mockup: `specs/mockup/tnt/dashboard/consolidated/`; screen `.project/ux.md` 8.18. The HTML/CSS/JS prototype of the dashboard is done (`specs/prototype/tnt/admin/`) and `.project/ux.md` 8.18 follows it (D101 to D109): "À faire" with four links that land on the oldest order to prepare, the orders to follow up, the strong rises and the member's entry session, each with a zero wording (D101); a ranking line per printing and finish in stock, its stock lines added up, with "Commande", "Lignes" (stock management filtered on set, number and finish) and "Cardmarket" (language filter only for a single language), the tab in the URL (D102); "Voir le top N" only above 5 lines, a modal driven by its button, the card zoom over it (D103); revenue "Jour" / "Semaine" / "Mois" in the URL, axes from opening hours and calendar periods, comparison at the same point of the previous period with rise, fall, "0 %" or "Pas de comparaison" and why (D104, refines D34); tooltips on hover and tap, a hidden value table, no keyboard stop on chart points (D105); "Copier l'email" and "Annuler la commande" on orders to follow up, with the order preparation cancellation, its toast, undo and `Ctrl+Z` (D106); shortcuts whose figures open the matching filter or tab ("Réservées" counts the lines whose every copy is reserved) and the five last Journal changes (D107); loading skeletons, the first-days state, per-block zero states and the `staff` variant (D108); live updates from every other screen and chart draw motion (D109). Also delivers the "Accueil" section of the back-office frame and the landing after staff sign-in (003, 8.17). Not prototyped: the per-block error state, the command palette entries (4.4), the "Règles de prix" page (005), customer notifications (A6).
- Open before specify (defaults proposed, to confirm in clarify):
  - trend thresholds (A14) and follow-up delays (7 and 14 days, calendar days in the prototype, A15) to confirm with the shop;
  - status timestamps on orders ("prête depuis", "retirée le") and one sale per collected order, delivered by 010 and 011;
  - ranking line per printing and finish (several languages: Cardmarket link on the finish only) and the "Réservées" shortcut counting lines (`.project/ux.md` 10.2);
  - comparison with the whole previous month when today's date does not exist in it, the "Jour" axis of a closed day, the fall chip and the tap tooltips (no mockup anchor);
  - where the first-days state gets the shop's start date (first snapshot, first sale);
  - how the dashboard gets live changes (on navigation, polling or pushed, `.project/ux.md` 5) and the undo scope of a cancellation made from it (shared with 011);
  - the wording of the per-block error state (not mocked, not prototyped).

## Open questions for the shop (non-blocking for 001 to 005)

- Migration of the existing stock from the current website (format, volume).
- Real stock entry workflow (volumes per day, sorting order, hardware). The documented hypotheses are used until then.
- Exact order status labels on the current site.
- Price trend thresholds (`.project/ux.md` 4.12), delays before following up and cancelling an order not picked up (7 and 14 days proposed), opening hours and closing days (non-blocking before 012).

## Later (out of the MVP)

- Buylist, other games, sync with the shop's Cardmarket seller account, online payment, wishlist, stock alerts, paste a list / deck list import (see `.project/ux.md` 9.2), shop spotlight ("En vitrine") on the home page (see `.project/ux.md` 9.2), opening hours configurable by the admin, E2E tests as their own feature, marketplace with several sellers, hosting and deployment.
