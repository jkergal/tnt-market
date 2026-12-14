# TNT Market — UX

Status: v1.6, aligned with the consolidated mockups of `specs/mockup/tnt/` (the mockups are the source of truth for the screens they cover), with the interaction prototype of `specs/prototype/tnt/` (the source of truth for the interaction behaviour of the screens it covers: stock entry, stock management and "Journal" so far), with the roadmap (`.project/roadmap.md`) and with the constitution v2.1.0 (mouse-first back-office; no two-factor authentication and no login rate limiting in the MVP; `customer`, `staff` and `admin` roles, pricing rules reserved to admins; audit log scoped to stock lines and their price). v1.4 realigns the screens on the eight consolidated mockups and adds the back-office dashboard (8.18), the price trend (4.12) and the card zoom (4.13). v1.5 realigns stock entry (8.9 and the patterns it uses) with the behaviour validated in the prototype (D37 to D53). v1.6 realigns stock management and the "Journal" (8.10 and the patterns they use) with the prototype (D54 to D65). The document was first written before any mockup; it will still be completed with the answers of the shop interview (section 10.3).

The key words MUST, MUST NOT, SHOULD, SHOULD NOT and MAY are used as described in RFC 2119.

## 1. Purpose and scope

TNT Market (also called Troll Market) is the web shop of one physical shop that sells single Magic: The Gathering cards. One application, two areas: a public **storefront** (find cards, check price and stock, reserve, pick up and pay in the shop) and a protected **back-office** under `/admin` (enter and manage stock, set prices, prepare orders).

The product exists to fix two problems of the shop's current website:

1. **It is slow.** Every search and page load is painfully slow.
2. **Stock entry takes too long.** Staff enter cards one by one after an already long sorting step.

This document describes the experience and the expected behaviors: principles, interaction patterns, and the content, layout priorities and behavior of each key screen. It is the input for screen mockups and the UX reference for every feature spec. It does not define visual values (colors, fonts, spacing), design tokens or component code: those belong to the design system standard, `.standards/ui/design-system.md`, which every UI implementation of these screens follows.

How to read it:

- The body (sections 2 to 8) states requirements. They come from the product requirements or from decisions taken during the UX phase (listed in section 9.1).
- Anything the body relies on without confirmation is an assumption, tagged inline as `(A1)`, `(A2)`… and listed in section 10.
- Ideas not decided yet are in section 9.2 and MUST NOT be built until decided.
- Each screen covered by a mockup has a "Mockup" line that names its folder under `specs/mockup/tnt/<screen>/consolidated/`. The consolidated mockup is the source of truth for that screen: in case of visual doubt (content, order, labels, states, responsive behavior), open it. This document keeps the experience and the rules; visual values stay in the design system.

### Glossary

| Term               | Meaning                                                                                                                                                                      |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Card               | A Magic card identified by its name and rules, whatever the printing (Scryfall "oracle card").                                                                               |
| Printing           | One edition of a card: set, collector number, illustration, frame and treatment (borderless, showcase, extended art, retro frame, promo…). A card has one or many printings. The UI always says « version », never « impression »; this document keeps the English word _printing_. |
| Finish             | Non-foil (labelled "Normal" in the UI), foil or etched. A finish is a property of a copy, not of the card.                                                                   |
| Condition          | Physical state of a copy on the Cardmarket scale: MT, NM, EX, GD, LP, PL, PO.                                                                                                |
| Language           | Printed language of a copy (FR, EN, DE, IT, ES, JA…). Different from the language a name was searched in.                                                                    |
| Stock line         | Printing + condition + language + finish, with a quantity, a price and a date added.                                                                                         |
| Available quantity | Quantity in stock minus copies held by pending orders. Every "in stock" figure shown to customers is the available quantity.                                                 |
| Entry session      | A run of stock entry by one staff member: the list of what was added, with its running totals.                                                                               |
| Set lock           | In stock entry, restricting the search to one set or a small group of sets, so that typing a collector number is enough.                                                     |
| Sticky values      | In stock entry, the condition and the language that staff lock so they are kept from one entry to the next ("Valeurs verrouillées" in the UI). The finish is never sticky: it is chosen at each add (D25). |
| Order number       | The short code given to a reservation, used by the customer and the staff to refer to it.                                                                                    |
| Price snapshot     | The Cardmarket trend price recorded once a day for one printing (one Cardmarket product) and one finish. No language and no condition: the Cardmarket price guide does not distinguish them. |
| Price trend        | The change of the trend price over 7 days, computed from two price snapshots and shown as one of five levels (4.12).                                                         |
| Dashboard          | The back-office home page ("Accueil", 8.18), where staff land after signing in.                                                                                              |
| Journal            | The back-office list of every change of a stock line and of its price, with who, when, before and after (the audit log of constitution IV, 8.10). The line history shows the part of it that concerns one line. |

## 2. UX principles

1. **Speed is a feature.** Every interaction MUST feel instant. Nothing blocks the screen while the server works: navigation shows the new page's layout immediately (skeletons), actions update the screen optimistically, likely next steps are preloaded. Targets: suggestions within 150 ms of a keystroke, a validated stock entry ready for the next card within 100 ms.
2. **The card is the interface.** Card illustrations are the main visual anchor in both areas. People recognise a printing by its art faster than by its set code, so pickers show images, and actions sit on or next to the image.
3. **Foil is always explicit.** Every price of a copy, stock line, cart line, order line, session line and pick list line MUST say its finish in text (Normal, Foil, Etched). Non-foil and foil copies of the same printing MUST never look alike. A visual foil treatment MAY reinforce the label, never replace it (the stock entry "Foil +1" button uses one); the card page uses no foil effect on the image. Any foil animation animates only `transform` and `opacity`, takes its durations from motion tokens, and is turned off under `prefers-reduced-motion`. Summary prices that cover several copies ("À partir de" on a result tile or on the "Autres versions en stock" rail) carry no finish; the card page then lists each copy with its finish.
4. **Stock is visible early.** The customer sees availability in the suggestions, on every result tile and on the card page, before any click. In-stock cards come first; out-of-stock cards stay visible and clearly labelled ("Épuisé").
5. **Mouse-first back-office, keyboard as accelerator.** Most staff work with the mouse. Every action MUST have a visible control reachable in one click, with a large target where the eye already is. No feature MAY exist only as a shortcut. The keyboard is a first-class accelerator, never the only path: shortcuts and the command palette are displayed next to the controls they trigger so they can be learned.
6. **Undo over confirm.** In the back-office, actions apply immediately and can be undone. Confirmation dialogs are reserved for the rare actions that cannot be undone cleanly (section 4.6).
7. **Never lose work, never lose your place.** Entry sessions survive reloads and interruptions; filters, sort and pagination live in the URL; focus returns where the user expects it.
8. **Language-independent search.** Cards are found by their French, English, German, Italian or Spanish name whatever the interface language.
9. **Real content, honest hierarchy.** Screens are designed with real card names (long ones included), prices with cents and French text. Layout follows information priority, not uniform grids.

## 3. The two areas

|                    | Storefront                                                        | Back-office (`/admin`)                                                                                            |
| ------------------ | ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Users              | Magic players, visitors and customers                             | Shop staff                                                                                                        |
| Intent             | Find a card fast, see price, finish, condition and stock, reserve | Enter stock in large batches, keep stock and prices right, prepare orders                                         |
| Density            | Spacious and visual                                               | Compact and information-dense, with large targets for the main entry actions                                      |
| Devices            | Mobile and desktop, mobile-first                                  | The shop's desktop computer: one reasonably sized screen, keyboard and mouse; no second screen, tablet or scanner |
| Reference viewport | 320 px to 1440 px wide                                            | 1366×768 to 1920×1080 screens (A1); the stock entry loop MUST fit in a 1366×650 browser viewport                  |
| Theme              | Dark by default; a light theme comes later                        | Same                                                                                                              |
| Language           | French by default, English available                              | Same                                                                                                              |

The two areas share the same visual language (card images, stock, condition and finish badges, prices) so staff and customers see the same concepts the same way.

### Page frames

Mockups: the storefront frame is defined by `specs/mockup/tnt/search-results/consolidated/` and reused by the other storefront mockups; the back-office frame by `specs/mockup/tnt/stock-management/consolidated/` (top bar) and `specs/mockup/tnt/dashboard/consolidated/` ("Accueil" section).

- **Storefront header:**
  - Below 768 px: row 1 holds the menu button, the logo ("TNT"), "Compte" and "Panier"; row 2 holds the search bar at full width. "Arrivages" lives in the menu.
  - From 768 px: one row with the logo, the search bar (centred), "Arrivages", "Compte" and "Panier". The text labels of "Compte" and "Panier", the `/` key cap and the "Rechercher" label of the submit button appear from 1024 px (icons only before).
  - The cart badge counts lines, not cards.
  - On the home page the header is one row without the search bar: the search is the centre of the first screen (8.1).
- **Storefront footer:** the shop address (with a route link, "Itinéraire"), opening hours, contact, the condition guide (the seven condition badges and the link "Comprendre les états des cartes", 8.8) and the language switch (FR / EN).
- **Back-office top bar:** slim, no side navigation (the stock entry screen needs the full width).
  - The logo leads to the dashboard. Sections, in order: "Accueil" (8.18), "Saisie", "Stock", "Commandes" (with the count of orders waiting for preparation), "Règles de prix" (shown to admins only), "Journal". The current section is marked in text (and with "· <section>" next to the logo), not only by color. "Journal" lives under stock management (`/admin/stock/journal/`, 8.10) but keeps its own section in the bar.
  - Then the "Rechercher ou agir…" field that opens the command palette (with its `Ctrl K` key cap), help (a keyboard icon, "Raccourcis" and its `?` key cap) and the user menu (name and role, sign out).
  - Below 768 px: `[menu] [logo] [« Rechercher ou agir… » field taking the remaining width] [avatar]`; the sections are in the menu.
  - Between 768 and 1279 px the bar keeps every section with shorter chrome: the search field truncates its placeholder instead of collapsing to an icon, and secondary labels ("Back-office" tag, the "TNT" word and the `Ctrl K` key cap below 1024 px) are hidden. The labels come back from 1280 px.

## 4. Cross-cutting interaction patterns

### 4.1 Search and autocomplete

Applies to the storefront search bar, the stock entry field, the stock management search and the command palette. Mockup of the storefront suggestions: `specs/mockup/tnt/home/consolidated/` (`autocomplete-open`, `autocomplete-set-code`).

- Matching: every typed word matches the start of a word in the card name (in any of the five languages), the set name or code, or the type line, in any order. Case, accents and punctuation are ignored (`eclair` finds `Éclair`, curly apostrophes and extra spaces from pasted names are normalised). There is no typo tolerance and no search in non-Latin scripts; the UI MUST NOT pretend otherwise (no "did you mean").
- Patterns recognised: a name or part of it (`foudre`, `light bolt`), a set plus a name (`MH3 ragavan`), a set code plus a collector number (`MH3 123`). Collector numbers MAY carry suffixes (`123a`, `★`).
- Suggestions MUST appear as the user types, without pressing Enter, and MUST be ordered: exact name, then name prefix, then other fields; in-stock before out-of-stock at equal relevance.
- A `set code + number` query MUST propose the exact printing as its first suggestion.
- Each suggestion shows the name in the language that matched, then the name in the interface language when it differs (`Foudre · Lightning Bolt`). A card with no name in the interface language shows its English name.
- Storefront suggestions say where they lead:
  - a name suggestion shows a thumbnail, the names, the number of printings ("47 versions"), the stock ("En stock · 9", "Épuisé") and the lowest price ("dès 1,90 €"); it opens the card page;
  - a `set code + number` suggestion shows the set code and collector number, the set name, the names and "Cette version", with stock and price; it opens the card page on that printing;
  - the last row, "Voir tous les résultats pour « … »", opens the results page, as does the "Rechercher" button.
- Highlight and Enter (amends D10):
  - No row is highlighted until the user presses an arrow key or hovers a row with the mouse.
  - Enter with no highlighted row opens the results page. Enter on a highlighted row opens that row's destination (card page, card page on the printing for "Cette version", results page for "Voir tous les résultats").
  - The `autocomplete-open` mockup freezes the first row highlighted: read it as the state after one Down arrow.
  - From 768 px the highlighted row shows the "Entrée" key cap. The highlight is marked by shape and background, not by color alone.
- Arrow keys move the highlight; Escape closes the list without clearing the text. Mouse: click opens. The list follows the ARIA combobox pattern. While the list is open, the page under it is dimmed and inert.
- While new suggestions load, the previous ones stay visible (no flicker, no empty list between keystrokes).
- The stock entry field uses the same matching and order with its own choice rules (8.9, D38, D39): the list opens as soon as one card matches; choosing a row loads the card on the screen instead of opening a page, and Enter with no highlighted row chooses the first row; the screen under the list is not dimmed, since the stage and "Versions" already preview the best card; a `set code + number` or a bare number is not an autocomplete, collector numbers also match by their start (`MH2 13`), and a bare number without a set lock searches every set (D51).
- The stock management and "Journal" searches (8.10) filter their table as the user types, without a suggestion list: every word matches the start of a word of the name, set or number, a `set code + number` matches that set and the numbers that start with the typed digits, and a bare number matches the numbers that start with it in every set.

### 4.2 Printing picker (stock entry only)

The visual printing picker exists only in stock entry: the "Versions" panel of 8.9. Search result tiles have no picker (8.2, D11) and the card page replaces the gallery with the "Autres versions en stock" rail (8.3, D27).

- Each printing tile shows the illustration, the set code and collector number, a reserved line for a short treatment label when relevant ("Borderless", "Showcase", "Timeshifts", "Retro frame", "Promo prerelease", "Serialized"…), and the add buttons of 8.9.
- Order: the most likely printing first (8.9), then by release date, newest first. With a set lock, the printings of the locked sets come first. For a collector number search: the exact number first (most recent set first), then the numbers that start with the typed digits in numeric order; when these belong to several cards, each tile shows the card name on its label line (8.9).
- The picker is a grid, MUST be operable with arrow keys (hint "↑↓←→ naviguer" in its header) and MUST expose the preselected printing to assistive technology ("version présélectionnée").

### 4.3 Badges and prices

- Stock, text always present, color as a secondary signal:
  - search result tiles describe the displayed printing without a count: "Version en stock", "Plus que 1", "Épuisé" (8.2);
  - suggestions, arrival tiles and the "Autres versions en stock" rail: "En stock · 12", "Plus que 1", "Épuisé";
  - stock lines of the card page and cart lines: "3 disponibles", "Plus que 1".
- Condition: the code (NM, EX…) with its full name available on hover, focus or tap (section 8.8), or written next to it on cart and pick list lines ("NM (Near Mint)").
- Finish: "Normal", "Foil" or "Etched" as text, on every line that carries a price or a quantity of a copy (principle 2.3).
- Language of a copy: its code (FR, EN, JA…).
- Prices in euros with cents (`12,50 €`), tabular figures so columns align.
- The Cardmarket reference price appears in the storefront only on sold-out result tiles, muted and labelled ("Réf. Cardmarket 11,40 €"), never confused with the shop price. The card page does not show it. In the back-office, Cardmarket prices appear through the price trend (4.12) and the pricing rules (8.13).

### 4.4 Command palette (back-office)

Mockup: `specs/mockup/tnt/stock-management/consolidated/command-palette.html` (empty query).

- Opened by `Ctrl+K` and by the visible "Rechercher ou agir…" field of the back-office top bar. The page behind is inert while it is open.
- Finds four kinds of results, grouped under headings: orders ("Commandes à préparer": number, customer, status, age, cards, total; `4F7K` opens the order), cards ("Cartes · ouvre leurs lignes de stock"), screens ("Accueil", "Commandes", "Règles de prix" for admins, "Journal"…) and actions ("Nouvelle session de saisie", "Verrouiller le set…", "Annuler la dernière action", "Afficher les raccourcis clavier").
- The empty query lists one result of each kind and a hint: "Tapez un numéro de commande (4F7K), un nom de carte, un écran ou une action."
- Each entry shows its shortcut when it has one; only shortcuts already defined in this document are shown (`Ctrl+K`, `Ctrl+Z`, `?`, Enter, Escape). The footer recalls "↑↓ naviguer · ↵ ouvrir · Échap fermer". Escape closes it and returns focus to where it was.
- "Annuler la dernière action" runs the undo of the current screen (4.6): it is the same step as `Ctrl+Z` there.
- Not covered by the prototype: its trigger and `Ctrl+K` only show a notice. The behaviour above, frozen by the mockup, is the reference; where a card result leads (the stock table searched on that card, `/admin/stock/?q=…`, is the natural target since the search lives in the URL) and the entries of each screen are decided when feature 006 is specified (10.2).

### 4.5 Sticky values

Mockup: `specs/mockup/tnt/stock-entry/consolidated/` (`mixed-batch`, `unlocked`, `unlocked-center`).

- In stock entry, only the condition and the language can be locked ("Valeurs verrouillées"): a locked value is kept from one card to the next. The finish is never sticky: it is chosen at each add ("+1" adds Normal, "Foil +1" adds Foil, D25).
- The lock bar sits above the "Versions" panel: "État" and "Langue", each with its value as a removable badge and a chevron to change it, or "Non verrouillé" when not locked (D52). Changing a lock is one click or one shortcut (8.9).
  - Each half is one dropdown (D42): hovering anywhere on it (badge or chevron) highlights the whole control, and a click anywhere on it opens the list of values. The badge only displays the value; its cross is the only part that clears the lock. When a value is locked, the list also offers "Déverrouiller".
  - Choosing or clearing a value closes the list and returns focus to the entry field; Escape closes it and returns focus to the control.
- The set lock lives in the search bar (8.9, `Alt+S`).
- The "Pour cet ajout" choices of the stage (the seven conditions and twelve languages) set the values of the current add:
  - when a value is locked, a change overrides the lock for the printing shown on the stage only (D53): the changed value stays for every add of that printing in a row (Enter in the field, the stage add buttons, "Ajouter ×N"), and the lock values come back as soon as another version or card is shown on the stage, including when the first printing is shown again later;
  - the stage says how this works: "Modifiable à la volée : le changement reste pour les ajouts suivants de cette version. Le verrou (NM · FR) revient à la version ou carte suivante."; while a value differs from the lock, "Différent du verrou (NM · FR) : gardé pour les ajouts suivants de cette version. Le verrou revient dès que vous changez de version ou de carte.";
  - when only one value is locked, the stage also says which value is chosen at each add ("Modifiable à la volée : le changement reste pour les ajouts suivants de cette version, puis le verrou (NM) revient ; la langue se choisit à chaque ajout.");
  - when it is not locked, they are where it is chosen, preselected from the last add ("valeurs reprises du dernier ajout (NM · FR), à confirmer à chaque ajout"); a value chosen for one add stays chosen for the next ones until it is changed;
  - when nothing is locked and nothing was chosen yet, the add buttons stay disabled and say "à préciser", with a prompt that names what is missing ("Choisissez un état et une langue pour ajouter.", "Choisissez une langue pour ajouter.").
- Another printing added from its tile ("+1", Enter on the tile) uses the lock values. Values chosen in a tile's "Ajouter" popover stay for that printing's next adds, like a change on the stage. Changing a lock in the lock bar applies at once to the current add.
- Unlocking a value hands it to the "Pour cet ajout" choices: it takes the value of the last add, or stays "à préciser" when the session has no add yet (`unlocked-center`).
- Changing a value never changes lines already added. Locks and the set lock are restored when a session is resumed.

### 4.6 Undo and confirmations

- Back-office actions (add, edit, remove, bulk edits, status changes, cancelling an order) apply at once and offer "Annuler" for at least 10 seconds through a toast that names what changed and shows the `Ctrl Z` key cap (order preparation, stock management, dashboard), or inline on the affected line (stock entry uses its "Dernier ajout" footer and session lines instead of toasts, section 8.9). `Ctrl+Z` undoes the last action when focus is not in a text field (stock entry also accepts it in its entry field when the field is empty, 8.9).
- The toast names what changed with its before and after ("Ragavan, Nimble Pilferer, MH2 #138 · prix 45,76 € → 44,90 €, marqué (manuel).", "24 lignes modifiées · prix −5 %, marqué (manuel)."). A new action replaces the toast. "Annuler" and `Ctrl+Z` undo the last action, then the one before, step by step. Once undone, a short toast says so ("Modification annulée · …") without an undo of its own; with nothing left to undo, `Ctrl+Z` says "Rien à annuler sur cette page."
- Removing stock ("Retirer du stock", on one line or a selection) applies at once without confirmation, like every other stock change: it only takes available copies and the undo brings them back (8.10, D56).
- Confirmation steps are allowed only where the user needs to see the consequences before acting, for example the impact preview of a pricing rules change (section 8.13). Storefront actions that commit the customer (confirming a reservation) use an explicit summary step instead of a dialog.
- Undo MUST restore exactly the previous state and append an audit entry recording the undo. In stock management, it restores every line the action touched, merged or removed lines and the order lines that moved with them included, and logs one "Annulation" entry per line that names what it undid ("Annule « Prix 45,76 € (règle) → 44,90 € (manuel) » de 11 h 42", "Annule la modification en bloc de 11 h 42"; 8.10). Stock entry logs its undos the same way (8.9).
- How far back undo reaches and what it does when someone else changed the line since are open (10.2): the prototype keeps the steps per browser tab and screen, loses them on reload, and restores its snapshot over a later change.

### 4.7 Feedback

- Every action gets visible feedback within 100 ms: optimistic change on screen, then a quiet reconciliation. A server failure turns the optimistic change into an error state on the affected element with "Réessayer"; it never silently reverts.
- Success messages are short and name the object ("Ajouté : Ragavan, Nimble Pilferer · MH2 #138 · NM · FR · Foil").
- Status changes are announced to screen readers through a polite live region.
- Motion confirms an action, it never delays it (D48): the change (data, list, focus) is complete before any animation starts, and the next action is possible at once. Animations start only after an action, never while the user is typing quickly. Things move by position and opacity, never by reflowing the layout. Under `prefers-reduced-motion` every animation is off and the end state appears at once. The stock entry add loop is the reference (8.9, "Motion").
- Data screens move less (8.10, "Motion", D65): only what changed animates (arriving rows, a changed row's tint and numbers, new chips, a control taking a new state), so typing in a search never replays an entrance; every layer that opens (panel, drawer, popover, bottom sheet, inline editor, toast) leaves the way it came, a little faster, with focus already back on its trigger. One exception to "position and opacity only": from 1024 px the side panel of 8.10 is a column whose width grows or shrinks so the table follows it instead of jumping.

### 4.8 Focus management

- Dialogs and drawers move focus inside on open and back to their trigger on close.
- In stock entry, focus follows the loop so the next action needs no extra click or key (8.9 "Focus", D40): choosing a card moves focus to its selected version in "Versions"; after an add, focus stays on the control used (a version, an add button), or on the entry field with its text selected when the add came from the field; after a set aside, an undo or a line edit, it returns to the entry field.
- After a filter change, focus stays on the filter control; after a page change, focus moves to the top of the results with the result count announced.
- In stock management (8.10, D63): a side panel (stock sheet, line history) moves focus to its title on open and back to the control that opened it on close; removing a filter chip returns focus to the search field; an edit in place, a bulk editor or "Tous les filtres" returns focus to its trigger when it closes.
- A "skip to content" link opens every page; in the storefront, `/` focuses the search bar from anywhere.

### 4.9 Perceived speed

- Navigation MUST render the target layout immediately with skeletons, never a blank page or a full-screen spinner.
- Links and suggestions likely to be opened next SHOULD be prefetched (the highlighted suggestion, cards in view, the next results page).
- Card images have fixed dimensions (ratio 63:88) so nothing shifts when they load; below-the-fold images load lazily. While an image loads, its box shimmers, then the image fades in (no shimmer and no fade under `prefers-reduced-motion`).
- In set-lock entry, the images and data of the locked sets MUST be preloaded so the preview appears without a network round trip. The lock chip shows the preload as a thin progress bar (announced to screen readers) while the field stays usable.

### 4.10 Interactive components

The patterns above need generic interactive components. They are built in `src/design-system` (feature 002), know nothing of cards or stock, and follow `.standards/ui/design-system.md`:

| Component | Used by |
| --- | --- |
| Combobox (ARIA) | Search bar and its suggestions, stock entry field, stock management search (4.1) |
| Command palette | Back-office (4.4) |
| Data table (sortable column headers, sticky header and first columns, row check boxes with Shift+click ranges and a page box, day group rows, pager); rows are not focusable and have no row navigation, Tab reaches the controls of each row (D61) | Stock management and "Journal" (8.10), orders list (8.11), dashboard ranking (8.18) |
| Cells editable in place (floating popover: Enter validates, Escape or a click outside cancels, an invalid value keeps it open with a hint) | Stock management price and quantity (8.10) |
| Selection grid (roving focus) | Stock entry "Versions" panel (4.2) |
| Stepper (capped) | Quantities in card page, cart, stock entry and stock sheet (8.3, 8.5, 8.9, 8.10) |
| Segmented control (single choice) | Stock entry multi-add finish (8.9), stock sheet finish and bulk edit modes (8.10), dashboard tabs (8.18) |
| Toggle group (multi-select with an "all" option) | "Journal" type of change (8.10) |
| Drawer and side panel | Mobile filters (8.2), stock entry session below 1024 px (8.9), stock sheet and line history (8.10: a column from 1024 px that the table follows, a drawer with a scrim below) |
| Popover and bottom sheet | Condition description (8.8), stock entry tile add (8.9), "Tous les filtres" (8.10), "Tendances" legend (4.12) |
| Disclosure | "Journal" filters below 768 px, stock management bulk editors (8.10) |
| Text field and select with the focus on their own border (one ring around a composite field, D62) | Stock management and "Journal" (8.10); to generalise in the design system (feature 002) |
| Modal dialog | Stock entry card sheet below 1024 px (8.9), dashboard top 20 (8.18) |
| Horizontal rail | "Autres versions en stock" (8.3) |
| Sparkline and line chart | "Évolution du prix" (8.9), dashboard ranking and revenue (8.18) |
| Image zoom overlay | Card zoom (4.13) |
| Toast with action | "Annuler" and "Réessayer" (4.6, 4.7) |
| Tabs with counts, chips | Orders list (8.11), active filters (8.2, 8.10, including the "Journal" line filter), sign-in tabs (8.14) |
| Skeleton, live region | Async states (5), announcements (4.7) |

Business variants stay in the features, or in `src/features/shared` when at least two features use them: printing picker, stock, condition, language and finish badges, card image, sticky values bar, set lock chip, pick list, price trend chip and its legend.

### 4.11 Stable test identifiers

Until E2E tests exist as their own feature, key elements MUST carry a stable `data-testid` (constitution, principle V): the search field and its suggestions, result tiles, the stock table rows and "Ajouter" buttons, cart lines and "Confirmer la réservation", the sign-in and sign-up fields and buttons, the stock entry field, add targets, sticky values, set lock and session lines, order rows and pick list lines, the stock management table, filters, stock sheet and line history, and the dashboard blocks (actions, ranking, revenue, orders to follow up). Identifiers name the role, never the text or the layout.

The identifiers already chosen by the consolidated mockups are the naming reference: the "Test identifiers" (or "`data-testid`") section of each mockup README (cart, order preparation, stock management, dashboard), and the `data-testid` attributes of the HTML for the screens whose README has no list (stock entry, search results, card page, home).

### 4.12 Price trend

Mockups: `specs/mockup/tnt/order-preparation/consolidated/` (section "Cardmarket price trend", `trend-legend`), reused as is by `specs/mockup/tnt/dashboard/consolidated/`.

Why: customers often order a card because it is rising on Cardmarket. The trend tells staff, card by card, so they can react (check the price of the remaining copies, prepare the order first).

- **Data:** `P0` = the last price snapshot, `P7` = the snapshot 7 days earlier, for the same printing (Cardmarket product) and the same finish (foil has its own trend price). `Δ = P0 − P7` (euros), `r = Δ / P7`.
- **Levels**, evaluated from top to bottom, both thresholds required:

  | Level        | Rule                            |
  | ------------ | ------------------------------- |
  | Forte hausse | `r ≥ +20 %` and `Δ ≥ +3,00 €`   |
  | Hausse       | `r ≥ +5 %` and `Δ ≥ +0,50 €`    |
  | Forte baisse | `r ≤ −20 %` and `Δ ≤ −3,00 €`   |
  | Baisse       | `r ≤ −5 %` and `Δ ≤ −0,50 €`    |
  | Stable       | every other case                |

  The two thresholds stop noise: the percentage alone flags cheap cards (0,40 € → 0,60 € is +50 % but only +0,20 €: "Stable"), the amount alone flags expensive ones (a 400 € card moving 5 € is about 1 %: "Stable"). A line that meets only the lower level's thresholds gets that level.
- Thresholds apply to unrounded values. Display: `Δ` with 2 decimals and an explicit sign (`+`, `−`), `r` rounded to the unit.
- **Display:** a level chip (color, icon and word, never color alone), the change in euros and percent ("+14,20 € (+24 %) les 7 derniers jours"), and a "Cardmarket ↗" link that opens the product page in a new tab, filtered on the language and finish of the line. A "Tendances" button opens the legend (the five levels, their thresholds, an example and the unavailable case).
- No `P7` (card added or priced less than 7 days ago) or no `P0`: "Tendance indisponible" (the link stays). In the dashboard ranking, such a card does not appear (8.18).
- The trend is the same for every language of a printing (the Cardmarket price guide has one price per product and finish).
- The interface never calls Cardmarket: every figure comes from the price snapshots stored in the database (feature 001). The link only opens the product page.
- Used by: stock entry ("Évolution du prix", 8.9), order preparation (pick lines, 8.12), dashboard (ranking, 8.18).
- The thresholds are a proposal to confirm with the shop (A14).

### 4.13 Card zoom

Mockups: `specs/mockup/tnt/order-preparation/consolidated/card-zoom.html`, `specs/mockup/tnt/dashboard/consolidated/`.

- In back-office lists where the thumbnail is small (pick list, dashboard ranking), a zoom control opens the card image large, centred over the page, with the background darkened and the page scroll locked. Order preparation uses a magnifier button after the card name ("Agrandir l'image : …"); the dashboard makes the whole thumbnail the trigger.
- Closing: the cross, a click outside the card, or Escape. Focus returns to the trigger. Opening the zoom never checks a pick line.

## 5. Async states

Every view that loads data MUST define its three states:

| State   | Rule                                                                                                                                                                                                                                                             |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Loading | Skeletons with the footprint of the final content (same boxes, same grid, same rows), with a shimmer that stops under `prefers-reduced-motion`; static titles render at once. Spinners only inside the control that triggered an action. While search results are refined (filter, sort), the results area is replaced by skeleton tiles and the count says "Mise à jour…", while the header, filters, sort and chips stay usable (8.2). Back-office data tables do the same (8.10): skeleton rows replace the rows, the count says "Mise à jour…", the search and filters stay usable. Between keystrokes, previous suggestions stay visible (4.1). |
| Empty   | A sentence that says why it is empty and what to do next, with the action as a button or link ("Aucune carte ne correspond. Retirer le filtre « En stock seulement »"). Never a blank area.                                                                      |
| Error   | What failed in plain words, a "Réessayer" action, and the rest of the page still usable. An error in one panel MUST NOT take down the whole screen.                                                                                                              |

Each key screen in section 8 lists its specific states.

## 6. Accessibility, keyboard and mouse

- Target: WCAG 2.1 AA in both areas.
- Every interactive element is reachable and operable with the keyboard, in an order that follows the visual order, with a clearly visible focus indicator. Buttons and links show the global focus ring; on the data screens (8.10, D62) text fields and lists show it on their own border, and a composite field (search box, "Label + list" filter) shows one ring around the whole field.
- Data tables are operated with Tab through the controls of each row (check box, name, editable cells, row actions), not with arrow keys between rows (D61). A click on a row is only a mouse shortcut to a control that the row already holds.
- Every icon-only control has an accessible name. Every input has a visible label (placeholders are hints, not labels).
- Color is never the only signal: stock, condition, finish, mana colors and order statuses always carry text or a symbol.
- Contrast: 4.5:1 for text, 3:1 for large text and UI boundaries.
- Motion: every animation (skeleton shimmer, any foil animation, the stock entry add feedback, panels opening and closing) stops under `prefers-reduced-motion` (4.7).
- Targets: at least 44×44 px on touch layouts; at least 24×24 px elsewhere; the main stock entry actions ("+1", "Foil +1", multi-add) are much larger, sized for repeated mouse use.
- Shortcuts MUST NOT override browser-reserved ones (`Ctrl+F`, `Ctrl+L`, `Ctrl+T`, `Ctrl+W`, `Ctrl+digit`, `Alt+D`, `Alt+E`, `Alt+F`, `F5`…). Single-letter shortcuts MUST NOT fire while a text field has focus.
- A back-office "Raccourcis" panel (opened with `?` outside text fields and from a visible help button) lists every shortcut.

## 7. Responsive

- **Breakpoints:** 768, 1024 and 1280 px in both areas (the mockups use these three; the design system names them).
- **Storefront:** mobile-first, checked at 320, 390, 768, 1024 and 1440 px. No horizontal page scroll at any width. On small screens the search bar stays reachable at the top, filters move into a drawer opened by a "Filtres (3)" button, and the main action of a page (add to cart, reserve) sits within thumb reach (sticky bottom bar in the cart).
- **Back-office:** desktop-first. The main effort goes to the shop's desktop screen (A1).
  - Stock entry at 1366×650 and above: the page does not scroll; the "Versions" grid, the stage and the session list scroll inside their own panels. At 1366×650 the "Plusieurs exemplaires" row can sit below the fold of the stage until it is scrolled (known and accepted, 8.9).
  - Data screens (stock management, "Journal") follow an app shell from 768×576: the page never scrolls and only one region scrolls at a time (the table, or the side panel). On phones and short windows the page scrolls and tables keep only their horizontal scroll.
  - From 1024 px the side panel of a data screen is a column next to the table, which narrows to make room; below 1024 px it is a drawer with a scrim (8.10). Below 768 px the "Journal" filters fold into a "Filtres (n)" disclosure and the bulk editors put their buttons at full width.
  - Every back-office screen MUST also define a minimal version, checked at 320 (or 390) and 768 px: panels stack, wide tables scroll inside their own container, and stock entry stays usable, even if slower. Screens used away from the desk (8.11, 8.12, A11) are designed for mobile as well.
- **Below 1024 px** (both areas): a detail pane becomes a modal (centred on tablet, full screen on mobile), a side panel becomes a drawer from the right with a scrim, and a popover becomes a bottom sheet (exceptions: the stock entry set lock list stays under its button at every width, 8.9, D43; "Tous les filtres" of stock management stays anchored under its button down to 768 px and becomes a bottom sheet only below, 8.10). Mobile targets are at least 44 px (section 6).

## 8. Key screens

### Screen index

| # | Screen | Area | Primary user | Responsive level | Mockup |
| --- | --- | --- | --- | --- | --- |
| 8.9 | Stock entry | Back-office | Staff | desktop-first, minimal 320/768 | `specs/mockup/tnt/stock-entry/consolidated/` |
| 8.2 | Search results | Storefront | Customer | mobile-first | `specs/mockup/tnt/search-results/consolidated/` |
| 8.3 | Card page | Storefront | Customer | mobile-first | `specs/mockup/tnt/card-page/consolidated/` |
| 8.1 | Home | Storefront | Visitor | mobile-first | `specs/mockup/tnt/home/consolidated/` |
| 8.5 | Cart and reservation | Storefront | Customer | mobile-first | `specs/mockup/tnt/cart/consolidated/` |
| 8.12 | Order preparation | Back-office | Staff | desktop+mobile | `specs/mockup/tnt/order-preparation/consolidated/` |
| 8.10 | Stock management | Back-office | Staff | desktop-first, minimal 320/768 | `specs/mockup/tnt/stock-management/consolidated/` |
| 8.18 | Back-office dashboard | Back-office | Staff | desktop+mobile | `specs/mockup/tnt/dashboard/consolidated/` |
| 8.4 | Stock arrivals | Storefront | Visitor | mobile-first | — |
| 8.6 | Order confirmation and my orders | Storefront | Customer | mobile-first | Confirmation only: `specs/mockup/tnt/cart/consolidated/confirmation.html` |
| 8.11 | Orders list | Back-office | Staff | desktop+mobile | — |
| 8.13 | Pricing rules | Back-office | Admin | desktop-first, minimal 320/768 | — |
| 8.8 | Condition guide | Storefront | Customer | mobile-first | Condition description only: `specs/mockup/tnt/card-page/consolidated/in-stock.html` |
| 8.14 | Sign in and sign up | Storefront | Customer | mobile-first | Inline sign-in only: `specs/mockup/tnt/cart/consolidated/inline-sign-in.html` |
| 8.16 | My account | Storefront | Customer | mobile-first | — |
| 8.15 | Password reset | Storefront | Customer | mobile-first | — |
| 8.17 | Staff sign-in | Back-office | Staff | desktop-first, minimal 320/768 | — |

Section 8.7 is intentionally unused: "Paste a list" moved out of the MVP (section 9.2). The other screens keep their numbers so that existing references stay valid.

### Screens and shared elements by roadmap feature

Each screen is delivered by one feature of `.project/roadmap.md`. Some parts of a screen depend on a later feature; until then the screen ships without them.

| Screen or element | Delivered by | Parts delivered later |
| --- | --- | --- |
| FR / EN language switch (footer, 3) | 002 Design system |  |
| Back-office frame (top bar, "Raccourcis") | 003 Accounts and auth. | Order count waiting for preparation (011); content of the "Accueil" section (012) |
| 8.1 Home | 004 Search | Latest arrivals preview (009) |
| 8.2 Search results | 004 Search | Stock lines, in-stock first, stock filters (006) |
| 8.3 Card page | 008 Card page |  |
| 8.4 Stock arrivals | 009 Stock arrivals |  |
| 8.5 Cart and reservation | 010 Cart | Inline sign-in relies on 003 |
| 8.6 Order confirmation and my orders | 010 Cart | "Prête à retirer" and "Retirée" statuses set by 011 |
| 8.8 Condition guide | 008 Card page |  |
| 8.9 Stock entry | 007 Stock entry | "Évolution du prix" needs the price snapshots of 001 |
| 8.10 Stock management and "Journal" | 006 Stock management | Reserved copies ("réservée / dispo.", the orders named in the sheet, the history and the selection note) and the moves of order lines on a merge (010); "Ajout" entries from entry sessions and the session in their detail (007) |
| Command palette (4.4) | 006 Stock management | Each later back-office feature adds its entries (007, 011, 012) |
| Price trend (4.12) | 001 (price snapshots) | Displayed by 007, 011 and 012 |
| 8.11 Orders list | 011 Order preparation |  |
| 8.12 Order preparation | 011 Order preparation | Price trend per pick line needs the price snapshots of 001 |
| 8.13 Pricing rules | 005 Pricing rules | Impact preview on stock lines (006) |
| 8.14 Sign in and sign up | 003 Accounts and auth. | Inline version in the reservation flow and cart merge (010) |
| 8.15 Password reset | 003 Accounts and auth. |  |
| 8.16 My account | 003 Accounts and auth. | "Mes commandes" link and the pending-reservation check on deletion (010) |
| 8.17 Staff sign-in | 003 Accounts and auth. | Landing on the dashboard once 012 exists ("Saisie" until then) |
| 8.18 Back-office dashboard | 012 Back-office dashboard |  |

Every screen uses the patterns of sections 4 to 7; the "Applies" line of each screen names the ones that matter most there. Sample data in mockups and tests SHOULD use real cards, for example: Ragavan, Nimble Pilferer (MH2 #138, and its MH3 / SPG reprints), Lightning Bolt / Éclair (dozens of printings), Sheoldred, the Apocalypse (DMU), Atraxa, Grand Unifier, The One Ring (LTR, including serialized), Fable of the Mirror-Breaker // Reflection of Kiki-Jiki (double-faced, long name).

### 8.1 Home (storefront)

- **Mockup:** `specs/mockup/tnt/home/consolidated/` (`default`, `autocomplete-open`, `autocomplete-set-code`, `arrivals-loading`, `no-arrivals`).
- **Goal:** start a search at once; show that the shop is alive (latest arrivals); say how reservation works.
- **Primary user:** a player who knows what they want, or a visitor browsing.
- **Content priority:** 1. search bar with autocomplete (4.1); 2. latest arrivals; 3. the "Click & Collect" explainer. The shop's address and opening hours are only in the footer (section 3).
- **Layout:** a one-row header without search (logo, "Arrivages" from 768 px, "Compte", "Panier"). Then the title "Trouvez votre carte, réservez-la en ligne" and the search bar, the visual centre of the first screen (not a giant hero). Then "Derniers arrivages" ("Ajoutés au stock aujourd'hui et hier"): about 12 arrival tiles (only the first 6 below 768 px; 2, 3, 4 then 6 columns as the width grows) and "Voir tous les arrivages". Then "Click & Collect" in three steps: "Réservez en ligne", "Nous préparons votre commande", "Payez et retirez en boutique" (side by side from 768 px).
- **Not in the MVP:** the mockup `default.html` also shows an "En vitrine" block (cards the shop chooses to feature) between the arrivals and "Click & Collect". It is postponed after the MVP (D36, proposal in 9.2) and MUST NOT be built with this screen.
- **Arrival tile:** one precise stock line: image, name on two reserved lines, condition, language and finish badges (finish always written), type line, set name, price preceded by "Arrivé aujourd'hui" or "Arrivé hier", and stock ("En stock · 8", "Plus que 1"). No "+ N autres versions", no printing picker, no quick add. The whole tile opens the card page on that printing.
- **Mouse / touch:** click a suggestion to open its destination (4.1); click an arrival to open the card page on that printing.
- **Keyboard:** search bar focusable with `/`; Enter follows the rule of 4.1; standard tab order through arrivals.
- **States:** arrivals loading: skeleton tiles with the exact footprint of the real ones (`arrivals-loading`); no arrivals yet: the block is replaced by "Pas encore d'arrivage à afficher" and an invitation to search with "Rechercher une carte" (`no-arrivals`); arrivals error (not mocked): the block shows "Réessayer", the search keeps working.
- **Applies:** 4.1, 4.3, 4.9, 5.

### 8.2 Search results (storefront)

- **Mockup:** `specs/mockup/tnt/search-results/consolidated/` (`results`, `empty`, `refining`, `filters-drawer-mobile`).
- **Goal:** find the right card, with stock and price visible before any click.
- **Primary user:** a player refining a search, on mobile or desktop.
- **Content priority:** 1. results grouped by card, in-stock first; 2. price from and stock of the displayed printing; 3. filters and sort; 4. result count.
- **Layout (desktop, from 1024 px):**

  ```text
  [TNT] [ ragavan                     / Rechercher ]  Arrivages  Compte  Panier 2
  Set            ▾ | 128 cartes                    Tri [Pertinence ▾] [Décroissant ▾]
  Couleurs W U B R G C|                                    Les cartes en stock d'abord
  Valeur de mana   | [ ] En stock seulement   [Rouge ×] [Créature ×]  Tout effacer
  Type, sous-type  | ┌────┐ ┌────┐ ┌────┐ ┌────┐
  Rareté           | │img │ │img │ │img │ │img │   name (2 lines), type, set
  Texte de la carte| └────┘ └────┘ └────┘ └────┘   À partir de 41,90 €
  Format           |                                Version en stock
  Finition, langue,|                                + 7 autres versions
  état, prix       |   ‹ 1 2 3 … 11 ›  Page 1 sur 11
  ```

  There is no visible "Résultats pour « … »" heading; a visually hidden heading carries it for screen readers.
  - Below 1024 px the filters move into a drawer from the right, opened by "Filtres (n)", with "Tout effacer" and "Voir N résultats".
  - Below 768 px: 2 columns of tiles; the count and "Filtres (n)" on one row, then the two sort lists, then the sort note; active filters in a row that scrolls inside itself.
  - From 768 px the grid fills the width (3 columns at 768 px).
- **Result tile:** image of the displayed printing (by default the cheapest in-stock one, else the most recent), name on two reserved lines (interface language), type line, full set name on one line (truncated with an ellipsis), "À partir de 41,90 €" (lowest available price, no finish), the stock line "Version en stock", "Plus que 1" or "Épuisé", then the underlined text "+ 7 autres versions" ("+ 1 autre version" in the singular, nothing when the card has a single printing).
  - There is no printing picker, no quick add and no Normal / Foil / Etched badge on tiles (D11).
  - Rows are aligned from tile to tile.
  - Sold-out tiles dim the image and show the muted Cardmarket reference ("Réf. Cardmarket 11,40 €") in place of the price, or nothing when there is none.
  - The whole tile opens the card page on the displayed printing.
- **Filters:** set, colors (mana symbols without text, plus "Incolore"; each symbol has its own shape and accessible name), mana value, type and subtype, rarity, card text ("Texte de la carte"), format, and the finish, language and condition of copies in stock, price range. "En stock seulement" is a toggle next to the active filter chips. Every filter, the sort and the page live in the URL; the back button restores the exact state. Facets apply as soon as they change (no "Apply" button on desktop; the drawer shows "Voir 128 résultats"). When exactly one color is filtered, a soft halo of that color sits behind the page (decorative only).
- **Sort:** two lists: "Tri" (Pertinence, Nom, Prix, Date de sortie, Ajouté au stock) and the order (Décroissant, Croissant), the order disabled for Pertinence. In-stock first always applies before the chosen sort; the note says so ("Les cartes en stock d'abord").
- **Pagination:** numbered ("‹ 1 2 3 … 11 ›", "Page 1 sur 11"), in the URL.
- **Mouse / touch:** click anywhere on the tile to open the card page.
- **Keyboard:** Tab reaches filters, then tiles; Enter opens.
- **States:**
  - loading: skeleton tiles on first load;
  - refinement (`refining`): the grid and pagination are replaced by skeleton tiles with the same boxes as the real ones, the count says "Mise à jour…", and the header, filters, sort and chips stay usable;
  - empty (`empty`): "Aucune carte ne correspond à « … »", a sentence that names the number of filters, one button per filter to remove it ("Retirer « Langue : JA »"), "Tout effacer", and the supported query forms;
  - error (not mocked): message and "Réessayer", filters stay usable.
- **Open points:** facet counts depend on performance; the header keyboard order differs slightly from the card page's (to unify, see the mockup follow-up).
- **Applies:** 4.1, 4.3, 4.9, 5, 7.

### 8.3 Card page (storefront)

- **Mockup:** `specs/mockup/tnt/card-page/consolidated/` (`in-stock`, `printing-no-stock`, `double-faced`, `sold-out-everywhere`).
- **Goal:** pick the exact copy to reserve (condition, language, finish) of the displayed printing and add it to the cart, or move to another printing in stock.
- **Primary user:** a player who found the card and compares copies.
- **Content priority:** 1. image of the displayed printing; 2. copies in stock for that printing with price, condition, language, finish, availability, quantity and "Ajouter"; 3. other printings in stock; 4. card details.
- **Order (DOM and visual, every width):** 1. back link ("Résultats pour « … »"); 2. card image, with a "Recto" / "Verso" control for double-faced cards; 3. name, printing line (set code, set name, collector number, treatment), type line and rarity, stock summary ("En stock · 13 exemplaires", "Épuisé pour cette version", "Épuisé"); 4. the stock table "Exemplaires en stock (n)", or the no-stock notice; 5. "Autres versions en stock" when there is something to show; 6. "Détails de la carte" (type, mana cost, text, power / toughness, set, number, rarity, legalities by format).
- **Layout:**
  - Below 768 px: one column, image capped and centred; each stock line is a card on three rows (badges and price; availability; stepper and a full-width "Ajouter").
  - From 768 px: the image column (sticky) next to the content; the rail is full width under the top block.
  - From 1280 px: a stock line fits on one row.
- **Stock table:** one line per stock line of the displayed printing: condition badge (a button that opens its description, 8.8), language, finish, price, availability ("3 disponibles", or "Plus que 1" which locks the stepper at 1), quantity stepper capped at the available quantity, and "Ajouter" on every line. Sorted by finish, then condition (best first). Lines are not selectable: nothing on a line changes the image (D27).
- **"Autres versions en stock":** a horizontal rail of the other printings that are in stock (the displayed one is excluded): one card per printing with image, set code and number, treatment, "À partir de" price (no finish) and stock ("En stock · 2", "Plus que 1"); the whole card is a link to that printing. It scrolls sideways at every width. When no other printing is in stock, one line says so ("Cette carte n'a pas d'autre version en stock."); when nothing is in stock at all, there is no rail.
- **Removed by the mockups:** the printing gallery, the Cardmarket reference price, the foil effect on the image and the selection of a stock line (D27).
- **URL:** each printing has its own URL; moving to another printing updates it without a full reload.
- **Mouse / touch:** one click on a rail card opens that printing; "Ajouter" adds and shows a non-blocking confirmation with "Voir le panier" (not mocked); the cart count updates at once.
- **Keyboard:** each stock line's condition badge, stepper and "Ajouter" reachable in order; the rail is a list of links.
- **States:**
  - stock skeleton while stock loads (not mocked; same boxes as the real lines, card details render first);
  - printing with no stock (`printing-no-stock`): "Aucun exemplaire de cette version en stock", a sentence pointing to the other printings in stock, and the rail;
  - nothing in stock (`sold-out-everywhere`): "Épuisé dans toutes les versions", with "Voir les arrivages" and "Chercher une autre carte", no rail;
  - double-faced card (`double-faced`): "Recto" / "Verso" control, details list both faces;
  - error on stock (not mocked): message and "Réessayer", details remain.
- **Applies:** 4.3, 4.7, 5, 8.8.

### 8.4 Stock arrivals (storefront)

- **Goal:** see what the shop added recently, back to the very first entry.
- **Primary user:** regular customers checking for new cards.
- **Content priority:** 1. arrivals grouped by day, newest first, with a count per day ("2 décembre 2026 · 148 cartes"); 2. each arrival with image, name, printing, finish, condition, language, price and current availability; 3. filters.
- **Layout:** the arrival tile of the home page (8.1) and the filter model of search results (8.2), plus a date range filter. Pagination is cursor-based ("Plus anciens" / "Plus récents") and stays in the URL, so deep history stays fast and shareable.
- **Behavior:** an arrival that has since sold out stays in the history, marked "Épuisé".
- **States:** skeleton day groups; empty for a filter: message and filter removal; error: retry.
- **Applies:** 4.3, 4.9, 5, 7.

### 8.5 Cart and reservation (storefront)

- **Mockup:** `specs/mockup/tnt/cart/consolidated/` (`cart`, `inline-sign-in`, `summary`, `stock-conflict`, `empty`, `confirmation`).
- **Goal:** turn a cart into a reservation in as few steps as possible.
- **Primary user:** a customer ready to reserve. A customer account is required to reserve; the cart works without being signed in.
- **Content priority:** 1. cart lines; 2. total and "Réserver"; 3. reminder "Paiement et retrait en boutique, pas de paiement en ligne."
- **Steps:** "Panier (n) › Connexion › Récapitulatif", with the current step marked, above the content.
- **Cart line:** thumbnail, name, printing (set code and number), condition ("NM (Near Mint)"), language, finish, unit price ("61,00 € l'unité"), availability ("Plus que 1", "4 disponibles"), quantity stepper capped at the available quantity ("+" disabled at the maximum, "−" disabled at 1), remove ("Retirer"), line total. Removing replaces the line in place with "Retiré · Annuler" (announced) and takes it out of the count and total.
- **Summary:** "Sous-total (n lignes)", "Retrait : En boutique, sans frais", "Total · n cartes", then "Réserver" (cart) or "Confirmer la réservation" (summary step), always the last focusable element of the page.
  - Below 1024 px the summary is a sticky bottom bar (total on the left, primary action filling the rest, safe areas honoured).
  - From 1024 px it is a sticky panel on the right of the lines.
- **Flow:**
  1. Cart page: lines, reminder, summary with "Réserver".
  2. Not signed in: sign in or create an account inline (8.14, `inline-sign-in`) with a recap of the cart beside it (below on mobile), then return straight to the summary with the cart intact. A cart started before signing in is merged into the account's cart.
  3. Summary ("Récapitulatif"): the merge notice when the merge changed something ("2 cartes de votre panier précédent ont été ajoutées.", "Ragavan, Nimble Pilferer : quantité ramenée à 1."), the lines read-only ("Vos cartes (n)"), the pickup block ("Retrait en boutique": reminder, address, "Réservation au nom de" the customer, opening hours), then the summary with "Confirmer la réservation".
  4. Confirmation (8.6), the last step of this flow (D28).
- **Stock conflicts** (`stock-conflict`): if a quantity is no longer available when the customer confirms, the reservation is not refused as a whole. An alert says "Le stock a changé : N lignes ont été ajustées"; each affected line is flagged in place with an icon, a color and a sentence ("N'est plus disponible · retirée de la réservation", the line dimmed and its total struck; "Plus que 1 disponible · quantité ramenée de 2 à 1"); the total is updated and the customer confirms again.
- **Keyboard:** standard form order; the primary action is the last element of the page.
- **States:** empty cart (`empty`): "Votre panier est vide" with "Rechercher une carte" and "Voir les derniers arrivages", no badge in the header; loading (not mocked): skeleton lines; error on confirmation (not mocked): message, cart intact, "Réessayer".
- **Applies:** 4.3, 4.7, 5, 7, 8.14.

### 8.6 Order confirmation and my orders (storefront)

- **Mockup:** confirmation only, `specs/mockup/tnt/cart/consolidated/confirmation.html`. "Mes commandes" is not mocked.
- **Goal:** give the customer the order number and let them follow the order until pickup.
- **Confirmation** (last step of the cart flow, 8.5): "Réservation confirmée"; "Votre numéro de commande" with the short number in large type ("4F7K", format to decide, A4); "À retirer et payer en boutique"; "Présentez ce numéro au comptoir. Pour annuler, contactez la boutique au <phone>." (the shop's phone number); the links "Mes commandes" and "Continuer mes achats"; the ordered lines read-only with the total; the pickup block (address, opening hours). The cart is empty afterwards, so the header shows no cart badge.
- **My orders:** list with number, date, number of cards, total and status. Order detail: lines (with finish, condition, language), total, and a status timeline: "Reçue", "Prête à retirer", "Retirée" (labels to confirm, A5).
- **Cancellation:** only the shop can cancel an order. The order page says "Pour annuler, contactez la boutique" with the shop's contact details. A cancelled order shows "Annulée" in the timeline.
- **Orders not picked up:** an order has no lifetime and never expires on its own; there is no configurable lifetime. Staff cancel an order that is not picked up by hand from order preparation (8.12), which releases the held copies. The customer sees no pickup deadline.
- **States:** no orders: message and link to search; error: retry.
- **Open points:** notifications (A6).
- **Applies:** 4.3, 5.

### 8.8 Condition guide (storefront)

- **Goal:** let customers understand what each condition means before they reserve.
- **Content:** the seven conditions in order (MT, NM, EX, GD, LP, PL, PO), each with its name, a short description following Cardmarket's grading, and photo examples once the shop provides them (A7).
- **Mockup:** condition description only, `specs/mockup/tnt/card-page/consolidated/in-stock.html` (open on the first stock line). The guide page is not mocked.
- **Entry points:**
  - On the card page, every condition badge is a button that opens its description: the code and full name ("NM Near Mint"), a short description and the link "Comprendre les états des cartes" to this page, with a close button.
  - The description is a popover under the badge from 1024 px and a bottom sheet below. It does not trap focus and leaves the page readable.
  - Elsewhere, the full name is available on hover or focus. In the footer, the seven badges and the same link.

### 8.9 Stock entry (back-office)

The most important screen of the product. It serves both entry cases on **one screen**: a mixed batch (cards from many sets) and new set mode, which is the same screen with a set lock.

- **Mockup:** `specs/mockup/tnt/stock-entry/consolidated/` (`mixed-batch`, `set-lock`, `not-found`, `unlocked`, `unlocked-center`, `resume-session`). Read its README in full before specifying this screen.
- **Prototype:** `specs/prototype/tnt/` (page "Saisie du stock") is the source of truth for the interaction behaviour of this screen; the rules below describe what it validated (D37 to D53). Its simulated failures, simulated slow images and sample data are not part of the behaviour.
- **Goal:** add hundreds to thousands of cards per session, each in a few keystrokes or one or two clicks, without leaving the screen.
- **Primary user:** a staff member at the shop's desktop computer, mostly using the mouse, facing a pile of cards.
- **Content priority:** 1. the search bar (entry field and set lock); 2. the stage: the large card with its title, price, "Pour cet ajout" choices and add controls; 3. the lock bar (condition, language); 4. the "Versions" panel when the query matches several printings; 5. the "Dernier ajout" footer; 6. the session column (totals and lines); 7. the "Évolution du prix" card.
- **Layout (from 1280 px; no page scroll, the "Versions" grid, the stage and the session list scroll inside their panels):**

  ```text
  ┌─────────────────────────────────────────────────────────────────┬────────────────────┐
  │ [Verrouiller un set ▾│ Nom, numéro ou code + numéro… 5 versions]│ Session            │
  ├────────────────────────┬────────────────────────────────────────┤ 412     318   2 140│
  │ État NM × │ Langue FR × │ ┌──────────┐ Ragavan, Nimble Pilferer  │ cartes lignes  €   │
  ├────────────────────────┤ │          │ MH2 · #138 · Mythique     │ À résoudre : 3     │
  │ Versions (5)   ↑↓←→     │ │  carte   │ Prix 33,90 € règle        │ Terminer la session│
  │ [img] [img] [img]       │ │          │ Pour cet ajout            │ ────────────────── │
  │ +1 Foil+1 …             │ └──────────┘ État  MT NM EX GD …       │ Sheoldred DMU #107 │
  │ [img] [img]             │ Évolution    Langue EN FR DE ES …      │ NM FR Foil ×1   ↶  │
  │ +1 Foil+1   Foil +1     │ du prix      [ +1 Entrée ][Foil +1 Maj+Entrée]           │
  │                         │ (7 jours)    Plusieurs exemplaires [Normal|Foil] − 3 +   │
  │                         │              [ Ajouter ×3 · Normal · NM · FR ]           │
  ├─────────────────────────┴────────────────────────────────────────┴────────────────────┤
  │ Dernier ajout : Sheoldred, the Apocalypse · DMU #107 · NM · FR · Foil ×1  [Annuler Ctrl Z] │
  └───────────────────────────────────────────────────────────────────────────────────────┘
  ```

  The session column runs on the right from the top of the page down to the footer. On the left: the search bar, then the lock bar above the "Versions" panel, and the stage. When the query matches a single printing (always the case for a set and number), the "Versions" panel shrinks to that tile and the card grows (`set-lock`).

  - **1024 to 1279 px:** the session column stays on the right (sticky); the left side is stacked (search bar, lock bar, stage, "Versions"); the page scrolls.
  - **Below 1024 px ("versions first"):** one column. The search bar and the lock bar stay put; the "Versions" panel fills the rest of the screen and scrolls inside itself. Each tile has an eye button ("Voir la fiche : …"), and its thumbnail, which open the stage as a modal ("Carte sélectionnée"): centred on tablet, full screen on mobile. A "Session" button with the card count, in the sticky footer, opens the session as a drawer from the right. The tile popover is a bottom sheet; the set lock list still opens under its button (D43).
    - The modal opens with focus on its close button; « Fermer », Escape and the scrim close it and return focus to the trigger. The drawer behaves the same way. Both close by themselves when the window grows to 1024 px or more.
    - The modal stays open after an add made from it (the card stays selected, D37) and closes after a set aside or when a line edit is saved or closed.
    - Clicking a session line in the drawer closes the drawer and opens that line in the modal, in edit mode.
  - **Below 768 px:** the set lock collapses to an icon button; the lock bar halves sit side by side without key caps; "Versions" in 2 columns with 44 px actions; the modal shows the card and title, then "Pour cet ajout", then "+1" / "Foil +1", the multi-add row and the price evolution last. The footer shows the "Session" button and, next to it, a 44 px "Annuler le dernier ajout" icon button, so the last add can be undone on mobile too (D47).

- **Search bar:**
  - One bar: the set lock slot on the left ("Verrouiller un set", `Alt+S`; with a lock, a chip such as "MH2 + H2R" with its × and a chevron to change it), the entry field (accessible name "Carte"), and the number of matching printings ("5 versions").
  - The field accepts a name in any of the five languages, a collector number, or `set code + number` (a number or its start, see "Collector numbers"). When a set is locked it accepts anything: a bare number, or its start, is looked up locally and instantly in the locked sets; a name lists the printings of the locked sets first, then the other printings under the note "Hors set verrouillé (MH2 + H2R)", so a stray card in the pile never requires removing the lock (that case is not frozen in a mockup). When the card has no printing in the locked sets, the note "Aucune version dans MH2 + H2R : versions des autres sets." sits above its tiles.
  - The placeholder suggests the fastest input for the current mode: "Nom, numéro ou code + numéro (ex. MH3 123)" without a lock, "N° de collection (ou nom)…" with a lock.
  - After an add, the field keeps its text and the card stays selected (see "After an add", D37). After a set aside, the field is cleared and keeps focus.
- **Suggestions (card names, D38):** the entry field is a combobox (4.1).
  - As soon as at least one card matches, a single match included, a list opens under the field: one row per card, best first (4.1), with the name in the matched language, then the French name (or the English name when the French one matched), the number of versions ("5 versions") and "affichée" on the card the stage currently shows. Its header says what Enter does: "1 carte correspond · Entrée pour la choisir", or "3 cartes correspondent · ↓ pour parcourir, Entrée pour choisir".
  - While the list is open, the stage and the "Versions" panel already preview the best card; the screen stays usable and is not dimmed.
  - Choosing a card loads it and never adds it: Enter loads the highlighted row, or the first row when none is highlighted; a click on a row does the same. The list closes and focus moves to the selected version in the "Versions" grid, so the arrow keys work at once.
  - `↑` / `↓` move the highlight; the highlighted row shows the "Entrée" key cap. Escape closes the list and keeps the text; Enter then loads the card the stage previews. A click outside also closes it.
  - Once a card is chosen, Enter in the field adds the stage version (see "Adding"); with the list closed, `↑` / `↓` in the field move the preview through the versions without leaving the field.
  - A `set code + number` or a bare number is not an autocomplete: no list opens, the matching versions show at once and Enter can add (see "Collector numbers", D39).
- **Collector numbers (D39):**
  - A number matches exactly or by its start. A bare number (`13`) searches the locked sets under a set lock, and every set without one (D51); `MH2 13` searches that set only.
  - The exact number comes first (most recent set first), then the numbers that start with the typed digits, in numeric order: without a lock, `13` lists STA #13, MH2 #130, MH2 #138, PMH2 #138s. When the matches belong to several cards, each tile shows the card name on its label line.
  - Enter adds at once only when it cannot pick the wrong card: a single matching printing, a single printing with the exact number within one set (set lock or set code: the fast set-lock loop), or a version already picked with the arrow keys. A bare number across every set never guesses the set. Otherwise Enter moves focus to the "Versions" grid to pick one.
  - A note says which case applies. Under the tiles: "Seule version n° 138 dans MH2 + H2R. Entrée l'ajoute directement.", "Une seule version correspond. Entrée l'ajoute directement." or "Le n° 13 exact est en premier : Entrée l'ajoute. Les autres numéros commençant par 13 suivent." Above them: "Aucun n° 13 exact : numéros commençant par 13. Choisissez la version (Entrée puis flèches)." or "Plusieurs versions n° 13 : choisissez la bonne (Entrée puis flèches)."; across every set, "Tous les sets : n° 13 exact en premier, puis les numéros commençant par 13. Choisissez la version (Entrée puis flèches) ou verrouillez un set (Alt+S)." (or "Tous les sets : numéros commençant par 13. …" when no number is exact)
- **Set lock:** set from the search bar slot (`Alt+S`) or from the command palette ("Verrouiller le set…"). It accepts one or several sets, and SHOULD propose the related sets of a release (main set, bonus sheets such as Special Guests, commander products) so a booster opening can be entered without unlocking. One click on × removes it.
  - The list ("Sets d'une même sortie, verrouillés ensemble": each group with its label and a short note) opens right under its button at every width; it is not a bottom sheet below 1024 px (D43). With a lock, it marks the current group, the chevron next to the chip reopens it, and it offers "Retirer le verrou".
  - Choosing or removing a lock closes the list, resets the preview to the preselected version and returns focus to the entry field. Escape closes the list and returns focus to its button.
- **Lock bar and "Pour cet ajout":** condition and language only, as defined in 4.5. Condition defaults to NM for a new session, language to French (A8). Shortcuts are shown next to them: `Alt+1…7` for the condition (MT…PO), `Alt+L` for the language. `Alt+1…7` locks that condition at once (announced); `Alt+L` opens the language list and `Alt+S` the set lock list, with focus on the current value.
- **Printing selection:** never automatic. The preselected printing is the most likely one: a printing of the locked sets, else the printing last chosen for that name in the session, else the most recent regular printing; for a collector number, the first one in the order above. Clicking a tile previews it on the stage. With a name, the first Enter chooses the card (see "Suggestions"); with a collector number, Enter follows "Collector numbers".
- **"Versions" panel:** "Versions (n)" with the hint "↑↓←→ naviguer · clic : aperçu" (or "œil : fiche" below 1024 px), then a grid of printing tiles (4.2), 3 columns on desktop. When the card changes, the grid scrolls back to its top.
  - When both the condition and the language are locked, each tile carries two add buttons: "+1" (Normal) and "Foil +1" (Foil), with the condition and language of the current add.
  - A finish that does not exist for the printing shows no button: only the existing one, at full width, with no disabled button and no explanatory text (D26; for example PMH2 #138s shows only "Foil +1").
  - Otherwise (nothing locked, or only one of the two values locked), a tile shows a single "Ajouter" button that opens a popover with the condition and language choices, preset with the values of the current add, and the "+1" / "Foil +1" buttons, disabled until both values are chosen, since a tile cannot see the stage's choices (`unlocked`, D45). The values used in the popover become the values of the current add and stay for that printing's next adds, like a change on the stage (4.5, D53). Escape closes the popover and returns focus to its "Ajouter" button; after an add from it, focus goes to the tile's version.
  - One click both selects the printing and adds it.
  - Keyboard: all four arrow keys move between tiles and the stage follows. Enter on a focused version adds "+1" and `Maj+Entrée` adds "Foil +1", with the "Pour cet ajout" values (the keys shown on the stage buttons; another version than the stage one adds with the lock values, 4.5); focus stays on the tile (D40). While a session line is edited, Enter on a tile previews that version and leaves the line edit, without adding.
- **Stage:**
  - The large card; the title, the printing line (set code, set name, number, rarity, treatment) and the price.
  - Behind the card, a glow in the card's colour, with the colours and the rule of the colour glow of the search results mockup: a single-colour card gets the glow of its colour; a multicolour or colourless card gets none (D44).
  - The "Pour cet ajout" choices: seven conditions, twelve languages (EN, FR, DE, ES, IT, PT, JA, KO, RU, ZHS, ZHT, PH) with the full language name on hover.
  - The two add buttons side by side, each with its caption and key: "+1" ("Normal · NM · FR", Entrée) and "Foil +1" ("Foil · NM · FR", Maj+Entrée).
  - Under them, "Plusieurs exemplaires": a segmented control with every finish of the printing (Normal, Foil, Etched), a stepper (1 to 99) and "Ajouter ×N" ("Normal · NM · FR").
  - The "Évolution du prix" card ("7 derniers jours", with the finish): a line chart of the daily price snapshots from J−7 to today, the two end prices, and a sentence with the trend level and the change, for example "Hausse : +2,42 € (+9 %) les 7 derniers jours." (4.12). Without a J−7 snapshot: "Tendance indisponible : prix foil relevé depuis moins de 7 jours." A nearly flat price is drawn nearly flat, not stretched to the chart height.
  - The price and the trend follow the finish chosen in "Plusieurs exemplaires" (Normal by default) and the condition and language of the current add.
  - When nothing is locked and nothing is chosen yet, the add buttons are disabled and say "à préciser" (`unlocked-center`, 4.5).
  - With an empty field, the stage shows "Carte suivante" and how to enter the next card: "Tapez quelques lettres du nom (dans l'une des 5 langues), un numéro de collection ou un code de set et un numéro, puis cliquez « +1 » sur la bonne version ou appuyez sur Entrée.", or with a set lock "Set verrouillé : MH2 + H2R. Tapez le numéro de collection (ou un nom), puis Entrée." The "Versions (0)" panel lists the recognised query forms (see "Card not found").
- **Adding:**
  - The finish is chosen at each add (D25): "+1" adds a Normal copy, "Foil +1" a Foil copy, both with the condition and language of the current add. There is no finish selector and no finish shortcut.
  - Keyboard (D40): once the card is chosen, or for a collector number (see "Collector numbers"), Enter adds the stage version as Normal and `Maj+Entrée` as Foil, from the field or from a focused version tile; arrow keys move in the "Versions" grid. The loop stays on the keyboard: type, Enter, arrows, Enter.
  - A printing without a Normal finish gets its only finish on Enter; `Maj+Entrée` adds Foil, else Etched, and does nothing (announced) when the printing has neither. Enter while the condition or the language is still "à préciser" adds nothing and says "Choisissez un état et une langue pour ajouter."
  - Entering the same printing with the same attributes again increments the existing session line ("×3") instead of creating a new one.
  - Etched: when a printing has Etched but no Foil, the second add button is "Etched +1"; a printing with Normal, Foil and Etched reaches Etched through the multi-add finish control. This is the proposed default of the open point below, applied in the prototype (10.2).
- **After an add (D37):** the card stays selected, so the same card can be added several times in a row.
  - Kept: the query, the chosen card, the added version (it becomes the previewed one), a manual price and the open fiche (below 1024 px).
  - Reset: the "Plusieurs exemplaires" quantity goes back to 1 and an open price field closes.
  - Focus stays on the control used (a version tile, a stage add button). When the add came from the field, focus stays in the field with its text selected, so typing the next card replaces it.
  - A set aside still clears the field and returns focus to it ("Carte suivante").
  - This replaces the earlier rule "after every add, the field is cleared and keeps focus".
- **Focus (D40):** choosing a card → the selected version in "Versions"; an add → see "After an add"; a set aside, an undo (footer, `Ctrl+Z`, line) or saving or closing a line edit → the entry field; choosing or removing a lock or a set lock → the entry field; Escape in a popover or list → its trigger; closing the modal or the drawer → its trigger; Enter or Escape in the price field → the entry field; Escape in the entry field → closes the suggestions and stays in the field.
- **Price:** each card shows the sale price computed by the pricing rules for the finish, condition and language of the current add, marked "règle". Clicking "règle" turns the price into a field: Enter or leaving the field applies the amount, Escape cancels, an empty or invalid amount is ignored. The price is then marked "(manuel)", with "revenir à la règle".
  - A manual price applies to the next adds of the previewed version (it survives an add, D37) until another version or finish is chosen or a new search starts. It becomes the price of the stock line the copies land on (D49).
  - In a line edit, the price field changes the price of that line's stock line.
  - Price checking is not a mandatory step of the loop (A9).
- **Card not found** (`not-found`):
  - The stage is replaced by a "Mettre de côté" block: "Aucune carte pour « ragvan »", a sentence ("Mettez la carte de côté pour continuer la pile. Elle n'entre pas dans le stock et rejoint les lignes « À résoudre » de la session."), an optional note, and the "Mettre de côté" button that recalls the typed text (`Ctrl+Entrée`, from the field or the note).
  - The "Versions (0)" panel lists the recognised query forms (a name or its start in one of the five languages, a set followed by a name, a set code and a number or the start of the number, a collector number or its start in every set) and says that typos are not corrected.
  - The set-aside line joins the session as "À résoudre", outside the stock. The counter "À résoudre : 3" stays visible and opens these lines for later resolution.
- **Stock effect:** each added card enters the stock at once and becomes visible to customers. The session remains an editable view: a line can be corrected (attributes, quantity, price) or undone at any time during the session.
  - Each stock change of the session is logged in the "Journal" and the line history (8.10, D54): an add as "Ajout" (a new line with its copies and price, or the available quantity before and after when it merges into an existing line, with "Session de saisie du 2 déc." in the detail), an undo (footer, `Ctrl+Z`, line control) as "Annulation", a saved line edit as "Attributs" when the condition, language or finish changed, else "Quantité", and a manual price set on a line as "Prix". Starting or ending a session and setting a line aside log nothing there.
- **Feedback and undo:**
  - The "Dernier ajout" footer, full width, shows the last added copy in full (name, set code, number, condition, language, finish, quantity) so it can be checked against the physical card at a glance, with "Annuler" (`Ctrl Z`). Before the first add it says "Aucun ajout dans cette session"; "Annuler" is disabled when there is nothing to undo.
  - Undo (D41): the footer "Annuler" and `Ctrl+Z` undo the last action step by step: an add, a multi-add or a set aside. Undoing an add that was merged into a line brings the line back to its previous quantity and place. `Ctrl+Z` works outside text fields and in the entry field when it is empty.
  - Each session line has its own control ("Annuler l'ajout : …") that removes the whole line, all its copies, from the session and the stock; on a set-aside line it removes the line ("Retirer la ligne à résoudre : …").
  - No toast per add: each add, failure and undo is announced in the polite live region ("Ajouté : …", "Ajout annulé : …").
  - A failed add stays in the session list marked "Échec" (no price) with "Réessayer"; it counts as a line to resolve and the loop is not blocked. "Réessayer" sends the same add again; the new line replaces the failed one.
- **Motion (D48, 4.7):** the add confirms itself where the eye already is, and nothing waits for it.
  - A short "✓ +1" ("✓ ×3", "✓ Foil +1") rises from the control used (the stage button for Enter and `Maj+Entrée`).
  - A copy of the card image flies to its session line, aimed at the place where the line lands at the top of the list (the list scrolls back to the top), or to the "Session" button below 1024 px, whose count bumps. No flight for a retry or a failed add.
  - The new line slides in at the top while the others move down; a merged line slides up from its old place to the top and its quantity pops; the latest line starts with a stronger highlight that settles to the normal "latest" tint; an undone line slides out and the others close the gap. The totals count to their new value; the footer swaps the old last add for the new one (in reverse for an undo).
  - A failed line shakes once and its "Échec" badge appears; "Réessayer" makes the failed line leave while the new line enters.
  - Around the loop: the suggestions open and close softly, the versions of a new card come in one after the other, the stage card cross-fades to the new version, the price trend draws itself, popovers and panels grow from their trigger, a new lock value and the set lock chip appear in place, and the add buttons brighten when "à préciser" becomes ready.
  - The stock, the session, the field and the focus are ready before any animation starts (target: ready for the next card within 100 ms, principle 2.1). While the user types quickly, the search side does not animate. Under `prefers-reduced-motion` all of it is off.
- **Session column:**
  - Three figures at the top ("cartes", "lignes", "estimés", from the successful adds), the "À résoudre : n" counter and "Terminer la session".
  - The "À résoudre : n" counter appears with the first line to resolve (set aside or failed). Clicking it filters the list to these lines and turns into "Toutes les lignes", which brings the full list back; an empty filter says "Aucune ligne à résoudre." (D46).
  - Then the lines, newest first, the latest highlighted. An add merged into an existing line updates its time, so that line always moves to the top. Each line: name, price, set code and number, condition, language, finish, quantity, undo. A set-aside line shows the typed text and its note ("Note : …" or "Sans note"), with a remove control. Before the first add: "Aucune carte ajoutée pour l'instant. Les ajouts apparaissent ici, le plus récent en premier."
  - Clicking a line (except a failed one) opens it on the stage in edit mode ("Ligne de la session"): condition, language, finish (segmented control), quantity (stepper) and price, with "Enregistrer la ligne" and "Fermer sans modifier"; the line is marked in the list while it is edited. Saving moves the copies to the stock line that matches the new attributes, a manual price following them. Typing in the entry field leaves the edit. Focus returns to the field afterwards.
- **Session persistence:**
  - The session is saved on the server with every add. It survives a reload, a closed browser or the next day.
  - Opening the screen with an unfinished session shows the resume screen (`resume-session`): "Une session de saisie est en cours", when it started and when the last add happened, its cards, lines, estimated value, lines to resolve, set lock, locked values and last add, then "Reprendre la session du 2 déc. (412 cartes)" (Entrée, focused on open) and "Nouvelle session", with the note "Une nouvelle session termine celle du 2 déc. Les cartes déjà ajoutées restent en stock et ses lignes à résoudre restent consultables." The search bar and lock bar are inert; there is no session column and no footer.
  - The set lock and locked values are restored on resume; focus goes to the entry field.
  - "Terminer la session" shows a summary, "Session terminée" (D50; no mockup): when it started and ended, a sentence saying the cards are already in stock and visible to customers, cards, lines, estimated value and lines left to resolve, then "Nouvelle session" (Entrée) and "Voir le stock". Focus goes to the summary title.
  - A new session starts with NM and FR locked (A8) and no set lock. Each session belongs to the staff member who started it (A10).
- **Mouse path (mixed batch), typical card:** type a few letters of the name → click "+1" (or "Foil +1") on the right tile. Two actions, no other click when the locked values match the card. Another copy of the same card: one more click (D37).
- **Keyboard path (mixed batch), typical card:** type a few letters → Enter (chooses the card, focus on its preselected version) → arrow keys if needed → Enter ("+1") or `Maj+Entrée` ("Foil +1"). Another copy: Enter again.
- **Keyboard path (new set mode), typical card:** type `138` → Enter. Foil: `138` → `Shift+Enter`. The next number replaces the selected text.
- **Accessibility:** the entry field is an ARIA combobox (4.1); each add, failure and undo is announced in a polite live region ("Ajouté : …"); the "Versions" grid exposes its preselected printing; all controls have visible labels or accessible names.
- **States:** loading a locked set: a thin progress bar on the lock chip (announced to screen readers), the field already usable (results arrive when ready); no match: the "Mettre de côté" block above; image not loaded yet: the tile and the stage card shimmer, then the image fades in; without an image, the labelled 63:88 placeholder (name, set code and number in text) takes exactly the box of the card image at every width, so nothing moves and entry can continue; server unreachable: banner "Connexion perdue, les ajouts sont en attente" and pending lines marked as such (see 9.2 for offline queuing).
- **Open points:**
  - Etched: not covered by the mockup. Proposed default, applied in the prototype: when a printing has Etched but no Foil, the second button becomes "Etched +1"; the multi-add control offers every finish (10.2).
  - Exact shortcut mapping (`Alt+1…7`, `Alt+L`, `Alt+S` shown in the mockup; to validate with staff).
  - Desktop keyboard order: lock bar, stage, then "Versions", while "Versions" sits visually left of the stage; believed acceptable since arrow keys drive the grid and choosing a card moves focus to "Versions", to confirm.
  - At 1366×650 the "Plusieurs exemplaires" row is below the fold of the stage until it is scrolled (accepted for now).
  - The mockup's price sentence ("En nette hausse : +2,70 € (+8,7 %)") predates the five levels of 4.12; 4.12 applies (that example is "Hausse").
  - Related-set grouping rules (the prototype offers a fixed list of release groups, with no way to pick a single set or search a set); how many printings the grid shows before scrolling inside its panel.
  - Line edit undo, failed lines and the price of a stock line (10.2).
- **Applies:** 2.1, 2.5, 4.1, 4.2, 4.5, 4.6, 4.7, 4.8, 4.9, 4.12, 6, 7.

### 8.10 Stock management (back-office)

- **Mockup:** `specs/mockup/tnt/stock-management/consolidated/` (`table`, `filters-panel`, `bulk-selection`, `stock-sheet`, `line-history`, `journal`, `command-palette`).
- **Prototype:** `specs/prototype/tnt/` (pages "Stock", `/admin/stock/`, and "Journal", `/admin/stock/journal/`) is the source of truth for the interaction behaviour of these two screens; the rules below describe what it validated (D54 to D65). Its simulated slow loading and loading error, its sample data and its per-tab undo stack are not part of the behaviour. The command palette is not built in the prototype (4.4).
- **Goal:** find stock lines and fix them, one by one or in bulk; know who changed what.
- **Primary user:** staff.
- **Content priority:** 1. search and filters; 2. the table of stock lines; 3. the stock sheet of a line; 4. bulk actions; 5. history of a line and "Journal".
- **Header:** "Stock" with the totals of the whole stock ("1 842 lignes · 6 317 cartes · dont 143 réservées").
- **Search and filters (one row):**
  - The search field ("Nom de carte, set, type… (ex. MH3 123)"): every word matches the start of a word of the card name (five languages), the set code or name, the collector number or the type line (4.1); a `set code + number` matches that set and the numbers that start with the typed digits (`MH2 13`), and a bare number matches the numbers that start with it in every set.
  - The four main filters inline as compact "Label + list" fields: "Set" (the sets present in the stock, newest first), "État" ("Tous", "NM, EX", "NM", "EX", "LP et moins"), "Langue" (the languages present in the stock), "Finition" ("Toutes", "Normal", "Foil", "Etched"). Then a "Filtres" button with the count of active filters.
  - The button opens "Tous les filtres" ("n actifs" next to the title), a panel anchored under it with the eight filters: "Set", "État", "Langue", "Finition", "Prix (€)" (min and max), "Quantité" ("Disponibles (1 ou plus)", "Toutes réservées", "Dernier exemplaire"), "Ajoutée" ("Aujourd'hui", "7 derniers jours", "30 derniers jours"; the mockup's "Période…" is left out, 10.2) and "Prix manuel" ("Oui (manuel)", "Non (règle)"); then "Tout effacer" and "Afficher les N résultats". Filters apply as they change; the button only closes the panel. It closes with ×, "Afficher…", Escape or a click outside, and focus returns to "Filtres". It is a bottom sheet below 768 px.
  - When space shrinks, the inline filters drop out one by one (finish first, then language, condition, set); the panel always has all eight.
  - Active filters are chips under the bar (the price range is one chip, "Prix : 10,00 € à 50,00 €"), each with its own ×, then "Tout effacer". Removing a chip returns focus to the search field.
  - Search, filters, sort, page and the open side panel live in the URL (`?q=…&set=MH2&sort=price-desc&page=2&line=…&panel=sheet`).
- **Table:** most recently added first; 25 lines per page.
  - Columns: check box; card (thumbnail always visible, no hover preview; the name is a button that opens the stock sheet); "Set et numéro"; "État"; "Langue"; "Finition"; "Quantité" shown as "réservée / dispo." (`1 / 3`, the available figure last and bold); "Prix" with "(règle)" or "(manuel)" written; "Ajoutée le"; a history button.
  - Every column header except the history one sorts: the first click sorts names, sets and badges A to Z (sets by code then number) and quantity, price and date from the highest; a second click reverses it. The sorted column shows its direction icon.
  - The check box and card columns stay visible when the table scrolls sideways. Above the table, the result count ("184 résultats"); under it, the pager ("Lignes 1 à 25 sur 184", "Précédent", "Page 1 sur 8", "Suivant").
  - A click on a row outside its controls opens its stock sheet (mouse shortcut). Rows are not focusable and have no keyboard navigation (D61): Tab reaches, in each row, the check box, the card name, the quantity and price cells and the history button.
- **Edit in place (D55):** a click on a price cell or on the available quantity opens a small popover floating over the cell, with the value selected, validate and cancel buttons, and a reference under it: "Règle : 14,90 €" for a price, the reserved copies for a quantity ("Réservées : 2, non modifiables", "Aucune réservée"), with the Entrée / Échap hints on desktop.
  - Enter or the validate button applies the value; Escape, the cancel button or a click outside cancels. An invalid value keeps the popover open and the hint says what to type ("Entrez un prix, par exemple 12,50.", "Entrez un nombre entier, 0 ou plus."). Focus returns to the cell.
  - A price edited here becomes manual. A value equal to the current one changes nothing and logs nothing.
  - The row height and column widths never change while editing. Only the available quantity is editable, never the reserved one.
- **Stock sheet** (`stock-sheet`, D29, D57):
  - Opened by the card name or a click on the row. A right column from 1024 px; a drawer with a scrim below. The stock sheet and the line history share this slot: opening one replaces the other.
  - Header: "Fiche stock" and its close button; then the thumbnail, the name, set code and number, condition, language and finish badges, "1 réservée · 3 disponibles" and "Ajoutée le 2 déc.".
  - "Version": a list pre-filled with the line's version, every printing of the card as "MH2 #138 · Modern Horizons 2 · Borderless", ready to change (there is no "Changer de version" step); disabled when the card has a single version. Choosing a version that lacks the current finish switches to its first finish.
  - "État" and "Langue": lists with the code and the full name ("NM · Near Mint", "FR · Français").
  - "Finition": Normal / Foil / Etched; the finishes the chosen version does not have are disabled.
  - "Quantité disponible": a stepper with a text field; a hint says how many copies are reserved and by which orders, and that they are not counted or edited here.
  - "Prix (manuel)" or "Prix (règle)": the field shows the line's price (the rule price for a rule line); typing an amount turns it manual. The hint shows the rule price and, for a manual price, "Revenir au prix de la règle".
  - Each changed field shows "modifié · avant : 3" next to its label.
  - "Retirer du stock": a sentence that says what will happen ("Retire les 3 exemplaires disponibles de la ligne. L'exemplaire réservé (commande 4F7K) reste jusqu'à la préparation de la commande ; la ligne disparaît ensuite.") and the button "Retirer 3 exemplaires" ("Rien à retirer", disabled, when no copy is available). It applies at once, without confirmation (4.6, D56).
  - "Historique de la ligne" opens the line history of the same line and keeps the unsaved changes (D57).
  - A sticky footer names the unsaved changes ("2 modifications non enregistrées (état, prix) · chaque enregistrement est journalisé et annulable.", or "Aucune modification · …"), or the first invalid value ("Quantité invalide : un nombre entier, 0 ou plus.", "Prix invalide : par exemple 12,50."), with "Annuler" and "Enregistrer". "Enregistrer" stays disabled without a valid change; Enter in a text field of the sheet also saves. "Annuler", ×, Escape and the scrim close the sheet and discard the changes.
  - After a save the sheet stays open on the saved line, focus on its title. Each save logs one entry per kind of change ("Attributs", "Quantité", "Prix").
  - Saving the version, condition, language and finish of another existing line merges the two lines (D58): the copies are added up, the reserved copies and the order lines that hold them move to the kept line, and the sheet then shows the kept line; the Journal records an "Attributs" entry on the old line and a "Quantité" entry on the kept one.
  - When the line is removed while its sheet is open (here or by another person), the slot shows its line history instead.
- **Removing copies (D59):** "Retirer du stock" (sheet or bulk) only takes available copies. A line with reserved copies stays at its reserved quantity, logged with "Quantité 0" after; a line left without any copy leaves the table, its history stays reachable from the Journal. Setting the available quantity to 0 in place or in the sheet keeps the line.
- **Selection and bulk actions** (`bulk-selection`, D56, D60):
  - A check box per line, Shift+click for a range of the current page, and a box in the header for the page (mixed when part of the page is selected).
  - The selection is kept across pages and sorts; lines that stop matching the search or the filters drop out of it.
  - With at least one selected line, the selection bar replaces the result count: "N lignes sélectionnées", "Tout sélectionner (184 résultats)" while the results hold more lines, "Tout désélectionner", "Modifier le prix", "Modifier la quantité" and "Retirer du stock".
  - A visible note warns when selected lines hold reserved cards: "2 lignes ont des cartes réservées par des commandes : « Retirer du stock » ne retirera que leurs cartes disponibles, jamais celles qui sont réservées."
  - "Modifier le prix" and "Modifier la quantité" open an editor inline, under the bar's actions (a second click on the same button closes it): the modes as a segmented control, a value, "Annuler" and "Appliquer à N lignes", and an example on the first selected line ("Ragavan, Nimble Pilferer, MH2 #138 : 45,76 € → 43,47 € (manuel) · et 23 autres.").
    - Price modes: "Pourcentage" (a signed variation, `−5`), "Valeur fixe" (an amount) and "Prix de la règle" (no value). A percentage or a fixed value marks the lines manual; "Prix de la règle" clears the manual price.
    - Quantity modes: "Fixer à" (the available quantity) and "Ajouter ou retirer" (`+1`, `−2`, never below 0). Only available copies change.
    - Enter in the value applies; Escape or "Annuler" closes the editor and returns focus to its button. Applying keeps the selection, so another edit can follow. Lines a change leaves as they were are not logged.
  - "Retirer du stock" applies at once to the whole selection (D59).
- **Undo:** every edit in place, sheet save, removal and bulk action applies at once with an "Annuler" toast that names what changed ("Ragavan, Nimble Pilferer, MH2 #138 · prix 45,76 € → 44,90 €, marqué (manuel).", "24 lignes modifiées · prix −5 %, marqué (manuel).", "Fiche enregistrée · … : état, prix (fusionnée avec la ligne existante).") with `Ctrl Z`, for 10 seconds. "Annuler" and `Ctrl+Z` undo the last action, then the one before, and restore the exact previous state of the touched lines, merged lines and order lines included (4.6).
- **Line history** (`line-history`): the side panel slot (drawer below 1024 px).
  - Header: "Historique de la ligne"; the line summary (thumbnail, name, set code and number, badges, "3 disponibles · 1 réservée", the price with "(règle)" or "(manuel)", or "Ligne retirée du stock").
  - A note: "Les réservations (commande 4F7K) n'ajoutent rien ici : seuls les changements de la ligne et de son prix sont journalisés."
  - The entries of the line, newest first, grouped by day ("Aujourd'hui · 10 déc. 2026", "Hier · 9 déc. 2026", "Lundi 7 déc. 2026"): the type badge, who (initials avatar, name, "Admin" tag), when ("11 h 42"), "Avant" and "Après" (D54), and the note when there is one. An undo is its own "Annulation" entry that names what it undid. Without entry: "Aucune modification journalisée pour cette ligne."
  - Footer: "Voir tout le Journal" (the Journal filtered on this line) and "Fiche stock". Opened from a sheet with unsaved changes, it says "La fiche garde vos 2 modifications non enregistrées." and the button reads "Retour à la fiche stock", which brings them back.
- **Side panels and focus (D63):** opening the sheet or the history moves focus to its title; closing it returns focus to the control that opened it (the card name, the history button). The line and the panel type live in the URL, so an open panel survives a reload and can be linked (`/admin/stock/?line=…&panel=history` is the target of the Journal's "Voir la ligne").
- **"Journal"** (`journal`, D64): a top bar section, at `/admin/stock/journal/`.
  - Header: "Journal" and "Modifications des lignes de stock et de leurs prix, de la plus récente à la plus ancienne." Only changes of stock lines and of their price appear, as defined by constitution IV: session starts and ends, order status changes and reservations do not.
  - Filters (the mockup's filter grid): the search ("Rechercher une carte ou un set", "Nom de carte, set… (ex. MH2 138)", same matching as the stock search), "Membre du personnel" ("Tous les membres"), "Date" ("Toutes les dates", "Aujourd'hui", "7 derniers jours", "30 derniers jours") and "Type de changement", a multi-select toggle group: "Tous", "Ajouts", "Quantités", "Attributs", "Retraits", "Prix", "Annulations" ("Tous" clears the others; selecting all six comes back to "Tous"). Active filters are chips with "Tout effacer"; the line filter of `?line=…` is a removable chip ("Ligne : Ragavan, Nimble Pilferer, MH2 #138 NM FR Foil"). Below 768 px, the filter grid is a disclosure opened by "Filtres (n)". Every filter lives in the URL.
  - The count ("312 modifications", "Triées de la plus récente à la plus ancienne"), then the table, 16 changes per page, grouped under day headings as in the line history: "Quand" (`11 h 42`), "Qui" (avatar and name), "Type" (the written type: "Ajout", "Quantité", "Attributs", "Retrait", "Prix", "Annulation"), "Carte" (thumbnail, name, set code and number, condition, language, finish), "Avant", "Après" (bold) and "Détail": the note (entry session, bulk edit, merge, undo) and "Voir la ligne" while the line exists. Rows open nothing. A pager closes the table ("Modifications 1 à 16 sur 312").
  - Changes appear live, including those made in another tab or by another person.
- **What an entry records (D54):** who, when, the type, the line (version, condition, language, finish at that moment), and only the fields the change touched, before and after:
  - quantities are available copies ("Quantité 2 → Quantité 3"); reserved copies never appear;
  - an "Ajout" that creates a line shows "Aucune ligne → 2 ex. · 23,10 € (règle)"; one merged into an existing line shows its available quantity before and after, with "Session de saisie du 2 déc." in the detail;
  - a price shows its source: "45,76 € (règle) → 44,90 € (manuel)";
  - "Attributs" names what changed ("État NM · Langue FR → État EX · Langue EN", "Version MH2 #138 → …");
  - a removal ends with "Ligne retirée" or "Quantité 0" when reserved copies stay ("1 réservée reste pour 4F7K");
  - a bulk edit names itself in the detail ("Modification en bloc · 3 lignes, −5 %"); an undo names what it undid ("Annule « Prix 45,76 € (règle) → 44,90 € (manuel) » de 11 h 42", "Annule la modification en bloc de 11 h 42").
- **Field focus (D62):** on these screens a focused input or list shows the focus on its own border (focus colour, 1 px thicker); a composite field (the search box, a quick filter "Label + list") shows one ring around the whole field. Buttons keep the global focus ring.
- **Motion (D65, 4.7):** lighter than stock entry, and only on what changed: buttons, toggles, chip crosses and check boxes shrink slightly while pressed; arriving rows (load, search, filter, page) slide up one after the other and a new sort moves them all; a row whose values changed (edit, bulk edit, undo, another tab) starts with a success tint that fades and its new numbers rise into place; a box or toggle taking a new state pops; new chips and the "Filtres" count grow in; the selection bar and a bulk editor slide in; the edit popover grows from its cell and shakes on an invalid value; the side panel slides in from the right (from 1024 px, its column grows from the edge and the table narrows with it), the sheet and the history of the same line crossfade, and history entries come one after the other; the undo toast rises. Every layer that opens leaves the way it came, a little faster. Typing in the search never replays an entrance. Off under `prefers-reduced-motion`.
- **Scroll model:** an app shell from 768×576: the page never scrolls; only the table area scrolls (both axes, sticky header, selection bar and pager always visible), and the side panel scrolls on its own. On phones and short windows the page scrolls and the table keeps only its horizontal scroll.
- **States:**
  - Loading (search, filter, sort or page change): 8 skeleton rows with the footprint of the final rows and "Mise à jour…" in place of the count; the header, search and filters stay usable.
  - No result: "Aucune ligne ne correspond à « ragavan » avec ces filtres. Retirez un filtre pour élargir la recherche, ou effacez la recherche.", with "Retirer le filtre « État : NM »" (one filter) or "Retirer les 3 filtres", and "Effacer la recherche"; without filter: "Vérifiez l'orthographe, ou cherchez par set et numéro (ex. MH2 138)."
  - Error: "Le chargement des lignes a échoué. Vérifiez la connexion puis réessayez ; la recherche et les filtres restent utilisables." with "Réessayer".
  - Journal without result: "Aucune modification ne correspond à « … ». Retirez un filtre pour élargir la recherche." with "Tout effacer"; with no change at all: "Les ajouts, corrections, retraits et changements de prix apparaissent ici dès qu'ils sont faits." The Journal's loading and error states follow section 5 (not built in the prototype).
  - A reserved quantity cannot be removed (the edit popover, the sheet and the selection note explain why).
- **Shortcuts:** `Ctrl+Z` (undo, outside text fields), Enter (validate an edit in place, a bulk value or the sheet), Escape (closes, in this order, the edit popover, "Tous les filtres", the bulk editor, then the side panel), Shift+click (range). `?` and "Raccourcis" list them (6).
- **Open points:** the command palette is not prototyped (4.4); with a side panel open, the table scrolls sideways between 1024 and about 1440 px; undo scope and conflicts, line merge, the date range filter, the Journal filter layout, journal entries of a stock entry line edit and a line left at 0 copies (10.2).
- **Applies:** 4.1, 4.3, 4.4, 4.6, 4.7, 4.8, 4.10, 5, 6, 7.

### 8.11 Orders list (back-office)

- **Goal:** see what must be prepared and find an order by its number.
- **Content:** status tabs with counts ("Reçues (4)", "Prêtes (7)", "Retirées", "Annulées"); search by order number or customer name; table with number, customer (with an "Email non vérifié" badge when relevant, 8.14), date, age ("il y a 2 j"), number of cards, total, status. Pending orders sorted oldest first.
- **Interactions:** click a row or type the number in the command palette to open the order. URL keeps tab, search and page.
- **States:** skeleton rows; no pending order: "Aucune commande à préparer"; error: retry.
- **Applies:** 4.4, 5.

### 8.12 Order preparation (back-office)

- **Mockup:** `specs/mockup/tnt/order-preparation/consolidated/` (`partially-picked`, `all-picked`, `missing-line`, `trend-legend`, `card-zoom`, `print`).
- **Goal:** gather the cards of an order and move it through its statuses.
- **Primary user:** staff, at the desk or walking to the storage (A11).
- **Content priority:** 1. pick list; 2. progress and status action; 3. order and customer details.
- **Header:** back link "Commandes", "Commande 4F7K", the status ("Reçue"), and a summary line (customer, age, lines, cards, total).
- **Pick list:**
  - Toolbar: "Liste de picking" with its lines and cards, "Trier par" ("Set puis numéro" by default, A12; "Nom", "État"), "Imprimer" and the "Tendances" legend (4.12).
  - Two groups: "À préparer (n)" and "Préparées (n)".
  - A line: check box (the whole line is the target), thumbnail, set code and number, name, the zoom button (4.13), condition, language and finish badges, the price trend with its "Cardmarket" link (4.12), the quantity ("Quantité ×2"), and "Marquer comme manquante" on lines not yet checked.
  - Checked lines move to "Préparées", their thumbnail dimmed; the check mark and the group carry the state, not color alone. A checked line has no "Marquer comme manquante": uncheck it first.
- **Progress and status action:**
  - "Avancement n / N lignes préparées" with a meter and a hint ("Cochez les 2 lignes restantes, puis marquez la commande prête à retirer.").
  - "Marquer prête à retirer" is always visible and always the primary action, whatever the progress (D30): it never blocks.
  - When every line is checked, a notice says the order is fully prepared.
  - Below 1024 px this panel is a sticky bottom bar; from 1024 px it tops the right column.
- **Missing line** (`missing-line`): "Marquer comme manquante" removes the line from the order and adjusts the stock and totals; the details record the missing line; a toast says "Manquante : … retirée de la commande. Stock ajusté." with "Annuler" (`Ctrl Z`).
- **Details** ("Commande et client"): customer, email with the "Email non vérifié" badge when relevant (8.14), "Reçue le", contents, total, payment ("À régler en boutique, au retrait"), and "Annuler la commande" with the note "Libère les cartes réservées. Vous pourrez annuler l'annulation pendant 10 secondes." Cancelling is also how orders not picked up are closed (8.6, 8.18).
- **At the counter:** "Marquer retirée" completes an order "Prête à retirer" (not mocked).
- **Printable version** (`print`): a compact A4 portrait sheet holding about 40 card lines per page: "Pris" and "Manq." boxes, set and number, name, condition / language / finish, quantity, and the order number next to "Commande". No price trend and no link. Lines never split across pages. On screen: "Retour à la commande" and "Imprimer".
- **Layout:** below 768 px, one column, each line on two rows with a 44 px "Marquer comme manquante"; from 768 px, one row per line; from 1024 px, two columns (the list, then a right column with the progress panel and the details, sticky when the window is tall enough).
- **States:** loading skeleton; error: retry; an order already completed or cancelled is read-only (none of these is mocked).
- **Open points:** customer notification when a line is missing or the order is ready (A6); at 320 px "Marquer comme manquante" overflows the list in the mockup.
- **Applies:** 4.3, 4.6, 4.12, 4.13, 6, 7.

### 8.13 Pricing rules (back-office)

- **Goal:** adjust how sale prices are computed from the Cardmarket reference.
- **Primary user:** an admin. Staff without the `admin` role do not see this screen (constitution IV).
- **Content:** coefficient on the trend price, floor price, discounts by condition, discounts by language; last price update date.
- **Behavior:** a live preview shows the effect on example cards ("Ragavan · NM · FR · trend 41,20 € → 45,32 €") and the impact before saving ("2 314 lignes changent de prix, 18 lignes au prix manuel ne changent pas"). Saving applies at once and can be reverted to the previous rules. Each saved version of the rules keeps its author and date; this version history is what traces rule changes, outside the audit log.
- **States:** loading, error with retry; invalid values explained next to the field.
- **Applies:** 4.3, 4.6.

### 8.14 Sign in and sign up (storefront)

- **Goal:** let a customer get into an account in seconds, without losing the cart, most often in the middle of a reservation (8.5).
- **Primary user:** a customer about to reserve, or a returning customer checking their orders.
- **Method:** email and password only. No social login, no passwordless link, no two-factor authentication and no login rate limiting in the MVP (constitution IV).
- **One block, two places:** the same sign-in block is used on a "Se connecter" page (reached from the header "Compte" link) and inline in the reservation flow (8.5, step 2). It has two tabs, "Se connecter" and "Créer un compte"; the inline version keeps the reservation steps visible above it.

  ```text
  Panier (3) › Connexion › Récapitulatif
  ┌─────────────────────────────────────┐
  │ [ Se connecter ] [ Créer un compte ]│
  │ Email        [                    ] │
  │ Mot de passe [                 ] 👁 │
  │ Mot de passe oublié ?               │
  │ [        Se connecter et réserver ] │
  └─────────────────────────────────────┘
  ```

- **Sign in:** email, password with a show/hide control, "Mot de passe oublié ?" (8.15), primary button. Outside the reservation flow the button reads "Se connecter" and returns to the page the customer came from.
- **Sign up:** name (shown to staff at pickup and in the orders list), email, password. The password rule (minimum length) is shown under the field before typing; no composition rules. No phone number. The account is created and signed in at once.
- **Email verification (not blocking):** after sign-up, a verification link is sent. The customer can reserve straight away. Until the link is used, "Mon compte" shows "Adresse non vérifiée · Renvoyer le lien", and staff see an "Email non vérifié" badge on the customer's orders (8.11, 8.12).
- **Cart merge:** on sign-in, the lines of the anonymous cart join the account's cart. Identical lines are merged, with the quantity capped at the available quantity. A short notice names what changed ("2 cartes de votre panier précédent ont été ajoutées"; "Ragavan, Nimble Pilferer : quantité ramenée à 1").
- **Keyboard:** standard form order; Enter submits; the tabs follow the ARIA tabs pattern.
- **States:** submitting: spinner inside the button, fields kept; wrong credentials: one generic message "Email ou mot de passe incorrect" that never says which field is wrong; email already used at sign-up: "Un compte existe déjà avec cet email" with a link to sign in; server error: message and "Réessayer", the typed email kept.
- **Applies:** 4.7, 4.8, 5, 6, 7.

### 8.15 Password reset (storefront)

- **Goal:** get a customer who forgot their password back into their account.
- **Flow:**
  1. "Mot de passe oublié ?" opens a page with the email field (prefilled with what was typed in 8.14).
  2. After sending, the page always says "Si un compte existe pour cette adresse, un lien vient d'être envoyé", whether or not the account exists, so it never reveals who is a customer.
  3. The link opens a "Nouveau mot de passe" page; saving signs the customer in, closes their other sessions, and returns to where they were going (the reservation summary when they came from the cart).
- **States:** expired or already used link: "Ce lien n'est plus valable" with "Recevoir un nouveau lien"; server error: message and "Réessayer".
- **Applies:** 5, 6.

### 8.16 My account (storefront)

- **Goal:** let the customer see and change their details and reach their orders.
- **Content:** name; email with its verification state ("Adresse non vérifiée · Renvoyer le lien"); "Changer l'email" (asks for the current password, sends a verification link to the new address); "Changer le mot de passe" (current and new password); a link to "Mes commandes" (8.6); "Se déconnecter"; "Supprimer mon compte".
- **Account deletion:** refused while a reservation is pending, with the reason and the shop's contact ("Une réservation est en cours. Contactez la boutique pour l'annuler."). Otherwise it asks for the password, deletes the account, and keeps past orders anonymised for the shop's records.
- **States:** each change saves on its own with inline feedback; wrong current password: message next to the field; server error: message and "Réessayer", other sections still usable.
- **Applies:** 4.7, 5, 6.

### 8.17 Staff sign-in (back-office)

- **Goal:** let staff reach `/admin` quickly on the shop's computer.
- **Page:** a dedicated sign-in page under `/admin`, separate from the storefront one, so customers never download back-office code (constitution II). Email and password with a show/hide control; no two-factor authentication and no rate limiting in the MVP.
- **Behavior:** after sign-in, staff land on the dashboard ("Accueil", 8.18), or on the `/admin` page they asked for before being redirected. Until feature 012 delivers the dashboard, they land on "Saisie" (8.9). A customer account that signs in here gets "Accès réservé au personnel" and stays signed out of the back-office. Signing out is in the user menu of the back-office top bar (section 3).
- **Staff and admin accounts:** created and reset by a server command run by the developer; there is no back-office screen to invite or manage staff in the MVP. Staff never sign up through the storefront.
- **States:** wrong credentials: "Email ou mot de passe incorrect"; server error: message and "Réessayer".
- **Applies:** 5, 6.

### 8.18 Back-office dashboard (back-office)

- **Mockup:** `specs/mockup/tnt/dashboard/consolidated/` (`default`, `revenue-day`, `revenue-month`, `trends-top20`, `trends-falls`, `trend-legend`, `staff`, `loading`, `first-days`). Its README holds the full business rules and sample figures.
- **Goal:** give staff, at a glance, what to do now, which cards in stock move on Cardmarket, how much was collected, and which ready orders wait too long; and a way into every section.
- **Primary user:** every staff member. It is the back-office home page (`/admin`, section "Accueil"), where staff land after signing in (8.17) and where the logo leads (D33).
- **Visibility:** every staff member sees the whole dashboard, revenue included. Only the "Règles de prix" card (like the top bar link) is reserved to admins (`staff` variant).
- **Content, in order (DOM and visual, every width):**
  1. **Header:** "Bonjour, <prénom>", the date, and "Derniers prix enregistrés : aujourd'hui à 06:00" (time of the last price snapshot).
  2. **"À faire":** four links with counters, each to its filtered view: orders to prepare ("4 commandes à préparer", the oldest's age, "Préparer la plus ancienne"), orders to follow up ("3 commandes à relancer", "dont 1 à annuler", "Voir les commandes"), cards in strong rise ("5 cartes en forte hausse dans votre stock", "Voir les hausses"), the entry session in progress ("Reprendre").
  3. **"Plus fortes hausses du stock · 7 jours"** (the flagship block):
     - "Hausses" / "Baisses" tabs with counts, the "Tendances" legend (4.12), and a subtitle ("20 hausses cette semaine · cartes en stock seulement, triées par hausse en euros").
     - A ranked list, top 5 on the page. A line: rank, thumbnail (opens the card zoom, 4.13), name, set and number, language, finish written, level chip, Δ € and %, a sparkline of the daily snapshots, "Il y a 7 jours P7 → aujourd'hui P0", "N en stock", the reservations ("1 réservé · 4F7K"), and actions: "Voir la commande" (only when reserved), "Voir les lignes de stock", "Cardmarket" (new tab, filtered on language and finish).
     - A foot "5 hausses sur 20" with "Voir le top 20", which opens a modal with the 20 first lines (one per tab; full screen below 768 px). A list with 5 lines or fewer has no such button and is never padded.
  4. **"Chiffre d'affaires":**
     - "Jour" / "Semaine" / "Mois" tabs (segmented control).
     - The main figure is the amount collected ("Encaissé cette semaine · commandes marquées retirées"), compared with the same point of the previous period ("+18 % par rapport à la semaine dernière à la même heure (412,00 €)").
     - Two cumulative curves: the current period, solid, stopped at now; the previous period, dashed, over the whole axis. Hovering a column shows its values. A visually hidden table carries the chart values for screen readers.
     - Three figures outside the chart: "Réservé sur la période", "En attente de retrait" (with "Voir les commandes"), "Panier moyen encaissé".
  5. **"Commandes à relancer":**
     - Orders "Prête à retirer" for 7 days or more, oldest first. 7 to 13 days: "À relancer" (warning color, clock icon, word); from 14 days: "À annuler" (danger color, alert icon, word, tinted line).
     - Each line: number, customer, "Prête depuis 16 j · 5 cartes", total, "Copier l'email", "Ouvrir la commande", "Annuler la commande" (releases the copies, "Annuler" toast, 4.6). The follow-up itself is manual.
  6. **"Accès rapides":** cards for "Saisie" (session in progress, "Reprendre la session", "Nouvelle saisie"), "Stock" (totals and ready-made filters "Prix manuels", "Réservées", "Ajoutées aujourd'hui"), "Commandes" ("Reçues", "Prêtes", "Retirées sur 7 jours"), "Règles de prix" (admins only: last change and its author), "Journal" (the five last changes: when, who, what), "Palette" ("Rechercher ou agir…", `Ctrl K`). No separate KPI row: figures live in their sections.
- **Business rules:**
  - Price trend: exactly 4.12, computed from the price snapshots stored in the database; the dashboard never calls Cardmarket. Scope: cards in stock only (available or reserved quantity above 0); "Stable" cards and cards without `P7` are left out. Sort by Δ € descending (absolute value for falls), so two levels can sit side by side; the chip gives the level. The sparkline joins the daily snapshots from J−7 to today with a smooth curve that never overshoots between two snapshots; its accessible name gives the range, minimum and maximum.
  - Collected revenue = total of orders marked picked up over the period, always compared at the same point of the previous period, never a partial period against a whole one (D34):
    - "Jour" has one point per hour from opening, compared with the last open day at the same hour (the most recent earlier day with opening hours; closed days are skipped);
    - "Semaine" has one point per day from Monday, compared with last week at the same day and hour;
    - "Mois" has one point per day from the 1st, compared with last month at the same date and hour (when the previous month is shorter, its curve stops at its last day).
    - A day without pick-up stays flat.
  - Opening hours and closing days are a constant of the application in the MVP (A16); making them configurable is listed under "Later" in the roadmap.
  - "Réservé sur la période" = reservations placed over the period minus those cancelled since. "En attente de retrait" = every order "Reçue" or "Prête à retirer" right now, whatever its date.
  - Orders to follow up: "Prête à retirer" for at least 7 days; "À annuler" from 14 days (D35, A15). Orders never expire on their own (8.6): cancelling stays a staff action. Automatic customer notification stays open (A6).
- **Layout:**
  - Below 768 px: one column; "À faire" as rows of at least 44 px; a ranking line as a stacked block ending with a row of 44 px icon actions; full-width tabs; orders and shortcuts stacked.
  - 768 to 1023 px: "À faire" as a 2×2 grid; ranking lines in two zones; revenue and orders to follow up each at full width; shortcuts in 2 columns.
  - From 1024 px: "À faire" on one row of four; the ranking as a dense table with a header row ("#", "Carte", "Tendance 7 j", "Prix enregistrés", "Stock", "Actions"); revenue (two thirds) and orders to follow up (one third) side by side; shortcuts in 3 columns.
  - From 1280 px: the action buttons show their labels ("Commande", "Lignes", "Cardmarket").
  - At 1366×650, "À faire" and the start of the ranking are visible without scrolling.
- **Keyboard:** standard tab order following the display; tabs are links; the top 20 modal and the card zoom close with Escape and return focus. Keyboard access to individual chart points is left to the implementation (values are in the hidden table).
- **States:**
  - loading (`loading`): skeletons with the final footprint of every block, static titles at once, `aria-busy` on each block and a polite status;
  - first days (`first-days`): "Tendances disponibles dans N jours" with a meter of the snapshots stored out of the 8 needed ("4 relevés de prix sur 8") and why; revenue at 0,00 € with an empty chart and "Aucune commande retirée cette semaine. La courbe apparaîtra au premier retrait."; "Aucune commande à relancer";
  - error per block (not mocked): message and "Réessayer", the other blocks stay usable.
- **Open points:** trend thresholds (A14) and follow-up delays (A15) to confirm with the shop; when a printing has copies in several languages, whether the Cardmarket link filters on finish only; order status timestamps ("prête depuis", "retirée le") are needed from features 010 and 011.
- **Applies:** 4.3, 4.4, 4.6, 4.12, 4.13, 5, 6, 7.

## 9. Decisions and proposals

### 9.1 Decisions taken during the UX phase

| #   | Decision                                                                                                                                                    |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | Both stock entry cases share one screen; new set mode is a set lock on the entry field.                                                                     |
| D2  | With a set lock, the entry field still accepts anything (name, set and number); a bare number is the suggested fastest input.                               |
| D3  | One-click add ("+1" and the other-finish add) on picker thumbnails and on the preview, with undo as the safety net. Amended after mockups: the two targets are "+1" (Normal) and "Foil +1" (Foil) on each "Versions" tile and on the stage (D25). |
| D4  | No automatic choice of printing; the most likely printing is preselected.                                                                                   |
| D5  | An added card enters the stock immediately; the session stays editable and undoable.                                                                        |
| D6  | Unfound cards are set aside as "À résoudre" session lines, outside the stock.                                                                               |
| D7  | A "last added" banner, session totals and merged identical lines keep staff oriented during long sessions. Amended after mockups: the banner is the full-width "Dernier ajout" footer. |
| D8  | Entry sessions are saved on the server and offered for resumption.                                                                                          |
| D9  | Suggestions show the matched name and the interface-language name, a thumbnail, stock as text, the lowest price and a direct suggestion for `set + number`. Amended after mockups: name rows also show the number of printings ("47 versions"); the `set + number` row says "Cette version". |
| D10 | A chosen suggestion opens the card page; Enter alone opens results; `/` focuses search; the highlighted suggestion is prefetched. Amended after mockups: no row is highlighted until an arrow key or a mouse hover; Enter with no highlighted row opens results, Enter on a highlighted row opens that row's destination (4.1). |
| D11 | Result tiles show the lowest price, available finishes and a compact printing picker with in-place preview. Amended after mockups: tiles have no printing picker, no quick add and no finish badges; they show "À partir de", "Version en stock" / "Plus que 1" / "Épuisé" and "+ N autres versions", and the whole tile opens the card page (8.2). |
| D12 | Withdrawn: "Paste a list" is out of the MVP (section 9.2). The number is kept so that later decisions keep theirs.                                          |
| D13 | A customer account is required to reserve; the cart works without one and survives sign-in.                                                                 |
| D14 | Stock conflicts at reservation are adjusted line by line, never as a whole-order failure.                                                                   |
| D15 | Customers cannot cancel an order; only the shop can.                                                                                                        |
| D16 | Condition badges explain themselves; a condition guide page exists.                                                                                         |
| D17 | The pick list is checkable, has a "Manquante" action and a printable version.                                                                               |
| D18 | The command palette opens with `Ctrl+K` and a visible header button, and jumps to an order by its number.                                                   |
| D19 | Customers sign in with email and password only; no social login, no passwordless link.                                                                      |
| D20 | No two-factor authentication and no login rate limiting in the MVP, for customers or staff (constitution IV).                                               |
| D21 | Email verification does not block reservation; unverified customers are flagged to staff.                                                                   |
| D22 | Staff sign in on a dedicated `/admin` page; staff and admin accounts are created by a server command, with no management screen in the MVP.                 |
| D23 | Password reset never reveals whether an account exists.                                                                                                     |
| D24 | The UI says « version » for a printing, never « impression ». |
| D25 | In stock entry the finish is chosen at each add: "+1" adds Normal, "Foil +1" adds Foil, `Shift+Enter` adds Foil. Only condition and language can be locked; there is no finish selector and no finish shortcut. |
| D26 | When a printing does not exist in a finish, only the button of the existing finish is shown, at full width; no disabled button, no explanatory text. |
| D27 | The card page has no printing gallery, no Cardmarket reference price and no foil effect. Its stock lines are not selectable: each has its own stepper and "Ajouter". Other printings in stock are in the "Autres versions en stock" rail. |
| D28 | The order confirmation is the last step of the cart flow and gives the shop's phone number for cancellations. |
| D29 | In stock management, each line has a stock sheet where every attribute (printing included) is editable; it shares the side panel slot with the line history. Quantities read "réservée / disponible"; only the available quantity is editable. |
| D30 | "Marquer prête à retirer" is always the primary action of order preparation, whatever the progress. |
| D31 | The price trend has five levels with a double threshold (percentage and euros), computed only from the price snapshots stored in the database; the interface never calls Cardmarket (4.12). |
| D32 | Price snapshots are taken once a day per printing (Cardmarket product) and per finish, without language or condition; at least 8 snapshots (J−7 to J0) are kept for a 7-day trend. |
| D33 | The dashboard is the back-office home page ("Accueil", first section, logo target, landing page after sign-in). Every staff member sees all of it, revenue included; only "Règles de prix" is admin-only. |
| D34 | Revenue is compared at the same point of the previous period: "Jour" with the last open day, "Semaine" with last week, "Mois" with the same date and hour of last month. Opening hours are a constant in the MVP. |
| D35 | Orders "Prête à retirer" for 7 days or more are listed as "À relancer", and as "À annuler" from 14 days; the follow-up is manual. |
| D36 | The "En vitrine" spotlight of the home mockup is postponed after the MVP (9.2). |
| D37 | Stock entry: after an add the card stays selected (query, chosen card, added version, manual price, open fiche below 1024 px); the quantity resets; when the add came from the field, its text is selected so the next card replaces it; a set aside still clears the field. Reverses "after every add, the field is cleared". Why: piles often hold several copies of the same card in a row. |
| D38 | Stock entry suggestions: the list opens from a single match; choosing a row (Enter or click) loads the card without adding it and moves focus to its version in "Versions"; Enter with no highlighted row chooses the first row; the screen is not dimmed. Differs from the storefront (D10, Enter alone opens results). Why: a name never adds a card by accident, and the arrow keys continue the loop at once. |
| D39 | Stock entry: a `set code + number` (or a number under a set lock) is not an autocomplete; collector numbers also match by their start (`13`, `MH2 13`), exact number first, then numeric order; Enter adds at once only for a single match, a single exact number or a version already picked, otherwise it moves focus to "Versions". Why: the set-lock loop stays one Enter per card while a partial number never adds the wrong card. Amended by D51 (a bare number without a set lock searches every set). |
| D40 | Stock entry keyboard loop: Enter / `Maj+Entrée` on a focused version adds "+1" / "Foil +1"; `↑`/`↓` in the field move the highlight, or the preview when the list is closed; focus stays on the control used after an add and returns to the field after a set aside, an undo or a line edit (8.9 "Focus"). Why: type, Enter, arrows, Enter without touching the mouse, and repeated clicks on the same target. |
| D41 | Stock entry undo: the footer "Annuler" and `Ctrl+Z` undo the last action step by step (add, multi-add, set aside), `Ctrl+Z` also in the empty entry field; a line's own control removes the whole line. Why: the footer undoes mistakes in order, the line control fixes one line seen later. |
| D42 | Stock entry lock bar: each of "État" and "Langue" is one dropdown opened by a click anywhere on it; only the badge's cross clears the value. Why: a larger target, and no accidental unlock when opening the list. |
| D43 | Stock entry set lock list: it opens right under its button at every width, never as a bottom sheet. Why: it is a short list tied to the field it scopes. |
| D44 | Stock entry stage glow: the glow behind the selected card takes the card's colour with the search results rule (one colour → its glow; several colours or colourless → none), replacing the fixed garnet glow of the mockup. Why: the same visual language as the storefront, and the card's colour helps recognise it. |
| D45 | Stock entry tiles: the direct "+1" / "Foil +1" buttons appear only when both condition and language are locked; otherwise the tile's "Ajouter" popover is used, preset with the current values, and its values become the current add values. Why: a tile cannot show which value is still missing. |
| D46 | Stock entry "À résoudre : n" counter filters the session to set-aside and failed lines ("Toutes les lignes" to come back). Why: lines to resolve are found in one click at the end of a long session. |
| D47 | Stock entry below 768 px: the last add keeps an "Annuler le dernier ajout" icon button (44 px) next to "Session". Closes the mockup's open point. Why: undo is the safety net of one-click adds (D3) and must exist at every width. |
| D48 | Motion confirms an action and never delays it: the change and the focus are ready before any animation, nothing animates during fast typing, only position and opacity move, and everything is off under `prefers-reduced-motion` (4.7, 8.9). Why: feedback where the eye is during long sessions without costing the 100 ms target. |
| D49 | Stock entry manual price: it applies to the next adds of the previewed version until another version, finish or search, and becomes the price of the stock line the copies land on ("(manuel)", "revenir à la règle"). Why: several copies of a card priced by hand are entered in a row (D37). |
| D50 | Stock entry "Terminer la session" shows a "Session terminée" summary (cards, lines, value, lines to resolve) with "Nouvelle session" (Entrée) and "Voir le stock". Why: a clear end to the session and a direct path to checking the stock (A9). |
| D51 | Stock entry: a bare collector number without a set lock searches every set (exact numbers first, most recent set first, then the numbers starting with the typed digits); Enter adds at once only when a single printing matches and never guesses the set, and a note suggests locking a set (`Alt+S`). Under a set lock or with a set code nothing changes. Why: a single card from any set is found by the number printed on it, without locking a set, and never lands in the wrong set. |
| D52 | Stock entry lock bar: an unlocked "État" or "Langue" reads "Non verrouillé", and the list's clear action reads "Déverrouiller", replacing the mockup's "À chaque ajout". Why: "À chaque ajout" was unclear, and no longer exact since a change on the stage stays for the next adds of that printing (D53). |
| D53 | Stock entry "Pour cet ajout": a condition or language changed on the stage overrides the lock for the printing shown on the stage only and stays for its next adds; the lock values come back as soon as another version or card is shown; a tile's "+1" for another printing uses the lock values; values chosen in a tile popover stay for that printing's next adds. Replaces "for this add only". Why: several copies of one printing in another condition or language are added in a row without changing the value at each add, while the lock is never lost for the rest of the pile. |
| D54 | Audit entries ("Journal" and line history) record who, when, the type, the line at that moment, and only the fields the change touched, before and after. Quantities are available copies; reserved copies never appear. An "Ajout" shows "Aucune ligne → 2 ex. · 23,10 € (règle)" for a new line and the available quantity before and after for a merge; a price always says "(règle)" or "(manuel)"; a removal ends with "Ligne retirée" (or "Quantité 0" when reserved copies stay). Session starts and ends and order status changes are not shown. Why: staff edit available copies, so that is what they need to read back, and constitution IV limits the log to stock lines and their price. |
| D55 | Stock management edit in place: the popover floats over the cell; Enter validates, Escape or a click outside cancels; an invalid value keeps it open and the hint says what to type; the quantity popover shows the reserved copies instead of the rule price. A price edited anywhere (cell, sheet, bulk) becomes manual; only "Revenir au prix de la règle" (sheet) or the bulk "Prix de la règle" mode clears it. Why: one gesture per fix, with no way to lose a value by a stray click into an unexpected save. |
| D56 | Stock management bulk editors (closes the mockup's open point): "Modifier le prix" and "Modifier la quantité" open inline under the selection bar actions; price modes "Pourcentage", "Valeur fixe", "Prix de la règle"; quantity modes "Fixer à", "Ajouter ou retirer"; a value and an example on the first selected line; applying keeps the selection. "Retirer du stock" applies at once, without confirmation, and only takes available copies. Why: the editor stays next to the selection it acts on, the example shows the effect before applying, and undo is the safety net (4.6). |
| D57 | Stock sheet: "Version" is a list pre-filled with the line's version, with no "Changer de version" step (disabled when the card has a single version); finishes the version lacks are disabled; unsaved changes are named in the footer and "Enregistrer" stays disabled without a valid change; "Annuler", ×, Escape or the scrim discard the draft; going to "Historique de la ligne" keeps the draft and "Retour à la fiche stock" brings it back. Each save logs one entry per kind ("Attributs", "Quantité", "Prix"). Why: one less step for the most common fix, and checking the history before saving no longer costs the changes. |
| D58 | Stock sheet save to the version, condition, language and finish of another existing line merges the two lines: copies added up, reserved copies and their order lines moved to the kept line, which the sheet then shows. Why: two stock lines with the same attributes would split the stock shown to customers. |
| D59 | "Retirer du stock" on a line with reserved copies keeps the line at its reserved quantity ("Quantité 0" in the log); a line left without any copy leaves the table, its history stays reachable from the "Journal". Setting the available quantity to 0 keeps the line. Why: an order still holds those copies, and removing a line must never erase its trace. |
| D60 | Stock management selection is kept across pages and sorts; lines that stop matching the search or filters drop out of it; Shift+click selects a range on the page; "Tout sélectionner (N résultats)" extends it to every result. Why: a bulk edit always acts on lines the user can find in the current results. |
| D61 | Stock management and "Journal" rows have no keyboard navigation (no arrows, Enter or Space on rows; the mockup's hint is removed); rows are not focusable and Tab reaches the check box, the card name, the editable cells and the history button of each row. A click on a row still opens its stock sheet. Replaces the "Keyboard" rule of 8.10. Why: row shortcuts were not reliable next to cells editable in place and were not used on this mouse-first screen (principle 2.5). |
| D62 | On the data screens, a focused text field or list shows the focus on its own border (focus colour, 1 px thicker), and a composite field (search box, "Label + list" quick filter) shows one ring around the whole field; buttons keep the global two-ring focus. Why: the global ring was clipped inside composite fields and doubled their outline. |
| D63 | Stock management side panels: opening the stock sheet or the line history moves focus to its title, closing returns it to the control that opened it; the line and the panel type live in the URL (`?line=…&panel=sheet` or `history`). The "Journal" "Voir la ligne" opens the line history on the stock page; "Voir tout le Journal" opens the "Journal" filtered on that line, as a removable chip. Why: a panel survives a reload, can be linked, and the two screens lead to each other on the same line. |
| D64 | "Journal": at `/admin/stock/journal/` (part of stock management, own section in the top bar); the mockup's filter grid is kept; the type filter is a multi-select toggle group ("Tous" clears it); 16 changes per page under day headings ("Aujourd'hui · 10 déc. 2026"), times as "11 h 42"; "Voir la ligne" in "Détail" while the line exists; `?line=` filters on one line; changes appear live. Why: several types are often read together (a price and its undo), and the day grouping makes a long log readable. |
| D65 | Stock management motion is lighter than stock entry and follows D48: only what changed animates (arriving rows, a changed row's tint and numbers, new chips, toggles, the selection bar, editors, panels, the toast), every layer leaves the way it came, and from 1024 px the side panel column grows from the edge with the table narrowing with it (the one exception to "position and opacity only"). Why: feedback on what an edit changed, without replaying entrances while typing or letting the table jump. |

### 9.2 Proposals under consideration

Not decided. They MUST NOT be built until decided.

- **Short syntax in the entry field.** _Problem:_ keyboard users leave the field to set quantity or finish. _Proposal:_ an optional leading quantity and a trailing finish letter (`3 138 f` adds three foil copies of number 138; `e` for etched), recognised only as a standalone last word. _Cost:_ a small parser, a hint to display, a risk of confusion with card names. _Recommendation:_ adopt a minimal version after the stock entry prototype.
- **Dividers in the session.** _Problem:_ in a session of thousands of cards, staff lose track of which box or binder they are in. _Proposal:_ insert named dividers ("Boîte 3") in the session list. _Cost:_ one more concept. _Recommendation:_ decide after the shop interview.
- **Repeat the last add.** _Problem:_ adding the same card with another condition or language takes a full new search. _Proposal:_ Enter on an empty field, or a "Encore" button on the banner, re-adds the last printing with the current sticky values. _Cost:_ an accidental Enter adds a card (undo covers it). _Recommendation:_ test in the prototype. _Update after the prototype:_ the card now stays selected after an add (D37), so another condition or language of the same card is one chip and one click; what is left is re-adding after the field was cleared (set aside, new search).
- **Audio feedback on add.** _Problem:_ eyes stay on the physical pile; a silent add can go unnoticed. _Proposal:_ an optional short sound on add and a distinct one on failure, as card scanning apps do. _Cost:_ can be annoying in a shared room; off by default. _Recommendation:_ optional setting, later.
- **Offline queuing in stock entry.** _Problem:_ a network drop during a long session. _Proposal:_ keep adding locally and send when the connection returns. _Cost:_ conflict handling. _Recommendation:_ decide after measuring how reliable the shop's connection is.
- **Scryfall-like query syntax** (`t:creature c:r mv<=3`) in the storefront search: a later improvement, not MVP.
- **Paste a list (out of the MVP).** _Problem:_ a player building a deck (20 to 100 lines) checks availability card by card. _Proposal:_ a storefront screen with a text area accepting one card per line, with an optional quantity and an optional set and number (`4 Lightning Bolt`, `4 Éclair`, `1 Ragavan, Nimble Pilferer (MH2) 138`, the common deck-export format), in any of the five search languages; one result row per line with the matched card, the available quantity ("3/4 disponibles"), the chosen copy (changeable) and its price; unmatched lines listed as typed; "Ajouter les disponibles au panier". _Cost:_ a parser, a matching screen, choices to make (cheapest versus best condition, sideboard sections). _Recommendation:_ after the MVP, listed under "Later" in the roadmap as deck list import.
- **Shop spotlight ("En vitrine", out of the MVP).** _Problem:_ the shop wants to feature a few rare or chosen cards on the home page (a centrepiece, a limited print run), which the latest arrivals do not do. _Proposal:_ as frozen in `specs/mockup/tnt/home/consolidated/default.html`: a block "En vitrine" ("Les cartes que la boutique choisit de mettre en avant") between the latest arrivals and "Click & Collect"; one lead piece and three cards; each card with its image, condition, language and finish badges, set and year, a short pitch and a reason tag ("Pièce ancienne", "Bi-land", "Tirage limité"), and its price; below 1024 px each card is a horizontal row (image beside the pitch, the lead image larger); from 1024 px the lead stands tall on the left and the three others stack as rows on the right. _Needs:_ a back-office screen to choose the cards (stock lines), their order, the lead piece, the pitch and the reason; a rule for a featured card that gets reserved or sold (hide it, or show it as "Épuisé"). _Cost:_ one more admin screen and a small data model. _Recommendation:_ after the MVP, listed under "Later" in the roadmap.

## 10. Assumptions, open questions and shop interview

### 10.1 Assumptions

| #   | Assumption                                                                                                                | Affects         |
| --- | ------------------------------------------------------------------------------------------------------------------------- | --------------- |
| A1  | The shop's screen is between 1366×768 and 1920×1080; the browser viewport is at least 1366×650.                           | 3, 7, 8.9       |
| A2  | Piles in a mixed batch are not sorted in an order the screen could exploit; each card is searched independently.          | 8.9             |
| A3  | One staff member enters stock at a time per session; several sessions MAY run in parallel on different accounts.          | 8.9             |
| A4  | The order number is short (about 4 characters), alphanumeric, without ambiguous characters (0/O, 1/I).                    | 8.6, 8.11       |
| A5  | Order statuses are "Reçue", "Prête à retirer", "Retirée", plus "Annulée".                                                 | 8.6, 8.11, 8.12 |
| A6  | Customers are notified by email at confirmation and when the order is ready; no other notification in the MVP. Orders not picked up are followed up by hand from the dashboard ("Copier l'email"), not by an automatic reminder. | 8.6, 8.12, 8.18 |
| A7  | The shop will provide photos illustrating each condition.                                                                 | 8.8             |
| A8  | The default language of a new entry session is French (the stock entry mockups lock FR in their sample sessions).         | 8.9             |
| A9  | Prices are not checked card by card during entry; the rules price is accepted and checked afterwards in stock management. | 8.9, 8.10       |
| A10 | Entry sessions are personal to the staff member who started them.                                                         | 8.9             |
| A11 | Order preparation happens on the desk computer; a phone MAY be used in the storage area.                                  | 8.12            |
| A12 | Stored cards are findable by set and collector number.                                                                    | 8.12            |
| A13 | Transactional email (verification and reset links) is available from feature 003, before the order notifications of 010.  | 8.14, 8.15      |
| A14 | The price trend thresholds of 4.12 (±5 % and ±0,50 €; ±20 % and ±3,00 €) suit the shop. They are a proposal to confirm. | 4.12, 8.9, 8.12, 8.18 |
| A15 | An order "Prête à retirer" is worth a follow-up after 7 days and a cancellation after 14 days.                           | 8.18            |
| A16 | The shop's opening hours and closing days are known to the system as a constant of the application in the MVP.           | 8.18            |
| A17 | One price snapshot per day, per printing and per finish is enough for every trend shown (no language, no condition).     | 4.12, 8.9, 8.12, 8.18 |

### 10.2 Open questions

- Etched copies in stock entry: the mockup covers Normal and Foil only. The prototype applies the proposed default of 8.9: "Etched +1" replaces "Foil +1" when a printing has Etched but no Foil, `Maj+Entrée` adds Foil, else Etched, and a printing with Normal, Foil and Etched reaches Etched only through the multi-add finish control. To confirm with the shop (is the multi-add path enough for the rare three-finish printings?). How Cardmarket exposes etched printings (separate product or not) is checked in feature 001.
- Collector number prefix matching (`MH2 13` finds #13, #130, #138) and bare numbers in every set (`13`): validated for stock entry (D39, D51), and applied by the prototype to the stock management and "Journal" searches (8.10). Should the storefront search (4.1, 8.2) and the command palette match bare numbers and numbers by their start too?
- Command palette (4.4): not built in the prototype, so its behaviour is only the mockup's. To decide when feature 006 is specified: where a card result leads (the stock table searched on that card is proposed), which entries each screen adds, and how "Annuler la dernière action" maps to the undo of the current screen.
- Undo in stock management (4.6, 8.10): the prototype keeps the undo steps per browser tab and per screen, loses them on reload, and restores the exact previous state even when someone else changed the line since (overwriting that change). Decide the scope (per user, per screen, for how long) and what happens on such a conflict (refuse the undo, or undo only the fields still unchanged).
- Line merge on a stock sheet save (D58): no mockup covers it. Confirm with the shop, and decide the price of the kept line (the prototype keeps its own price unless the sheet changed the price) and whether a warning should name the line that will be merged into before saving.
- Date range in the stock management "Ajoutée" filter and the "Journal" "Date" filter: the mockup's "Période…" (a date range picker) is left out of the prototype, which offers "Aujourd'hui", "7 derniers jours" and "30 derniers jours" only.
- "Journal" filter layout: the prototype keeps the mockup's older filter grid (search, member, date, type toggles), unlike the stock table's quick filters and "Tous les filtres" panel (open question of the mockup's `design-components.md`). Decide whether both screens share one filter pattern.
- "Journal" entries of a stock entry line edit: the prototype logs one entry on the line the copies land on ("Attributs" with the attributes before and after), and nothing on the line they leave, while a stock sheet merge logs both lines. Decide whether the line the copies leave also gets a "Quantité" entry.
- A stock line left with 0 available and 0 reserved copies by an edit in place or a bulk "Fixer à 0" stays in the table (only "Retirer du stock" removes a line, D59). Confirm, or remove such a line too.
- Motion of stock management (D65): durations and easings are a proposal for the design system (feature 002), like those of stock entry; the side panel column that grows with the table is an exception to "position and opacity only" to check on the shop's computer.
- Undo of a stock entry line edit: in the prototype, saving a line edit cannot be undone (the footer and `Ctrl+Z` skip it), while 4.6 asks for undo on edits. Also, a manual price typed during a line edit applies at once, before "Enregistrer la ligne", and "Fermer sans modifier" does not revert it. Decide whether a line edit is one undoable step that applies only on save.
- Failed stock entry lines: the prototype offers only "Réessayer"; a failed line cannot be removed. Decide whether it gets a remove control.
- Manual price on a stock entry add: it becomes the price of the whole stock line, so copies already in stock with the same printing, condition, language and finish take that price too (D49). Confirm with the shop, or split the stock line.
- Motion of stock entry: the interaction rules are decided (D48); the durations and easings are a proposal to set in the design system (feature 002), and whether the add feedback (rising "✓ +1", flying card) stays pleasant over sessions of thousands of cards is to check with staff.
- Exact order status labels and number format, to align with the shop's current site.
- Buylist (buying cards from customers): not covered by this document; it would add its own screens.
- Migration of the existing stock from the current website: may require an import screen not described here.

### 10.3 Shop interview questions

To ask the shop staff before the stock entry feature is specified. Plain wording on purpose.

1. When you enter a big batch, how are the cards sorted in front of you (by set, by color, by price, not at all)?
2. How many people enter cards at the same time? Do you take turns on the same computer?
3. How long is a typical entry session, and do you often stop in the middle and come back later?
4. Do you check the price of each card while entering it, or only for the expensive ones, or later?
5. Do you separate foils before entering, or are they mixed in the pile?
6. Are most cards you enter in French, in English, or mixed?
7. Do you decide the condition of each card while entering it, or are the cards already sorted by condition?
8. What happens to the cards once they are entered: where do they go, and how do you find them again when preparing an order?
9. What do you do today with a card you cannot find in the website's search?
10. What is the most annoying part of entering cards on the current site?
11. What size is the computer screen used for entry, and is it shared with the cash register?
12. Do customers sometimes ask to cancel a reservation? How do you handle it today?
13. Could you take photos of cards in each condition (NM, EX, GD…) for the customer guide?
14. Is the shop's internet connection reliable, or does it drop sometimes?
15. When a card's Cardmarket price moves, from how much (in percent and in euros) do you want to be warned?
16. After how many days do you call a customer who has not picked up a ready order, and after how many days do you cancel it?
17. What are the opening hours and the closing days of the shop (for the revenue comparison of the dashboard)?
18. Later: would you like to feature a few chosen cards on the home page ("En vitrine")?
