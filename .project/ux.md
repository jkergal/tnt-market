# TNT Market — UX

Status: v1.8, aligned with the consolidated mockups of `specs/mockup/tnt/` (the mockups are the source of truth for the screens they cover), with the interaction prototype of `specs/prototype/tnt/` (the source of truth for the interaction behaviour of the screens it covers: stock entry, stock management, "Journal", search results, the card page, the home page and the storefront suggestions, the cart and reservation flow so far), with the roadmap (`.project/roadmap.md`) and with the constitution v2.1.0 (mouse-first back-office; no two-factor authentication and no login rate limiting in the MVP; `customer`, `staff` and `admin` roles, pricing rules reserved to admins; audit log scoped to stock lines and their price). v1.4 realigns the screens on the eight consolidated mockups and adds the back-office dashboard (8.18), the price trend (4.12) and the card zoom (4.13). v1.5 realigns stock entry (8.9 and the patterns it uses) with the behaviour validated in the prototype (D37 to D53). v1.6 realigns stock management and the "Journal" (8.10 and the patterns they use) with the prototype (D54 to D65). v1.7 realigns the storefront frame (3), search results (8.2), the card page (8.3) and the condition description (8.8) with the prototype (D66 to D78). v1.8 realigns the storefront suggestions (4.1), the home page (8.1), the home preview of the stock arrivals (8.4) and the header search of the results and card pages (3, 8.2, 8.3) with the prototype (D79 to D85), and sets one color glow rule for the whole site, tile halos included (D86, amending D44 and D77). v1.9 realigns the cart and reservation (8.5), the order confirmation (8.6) and the inline sign-in with its cart merge (8.14) with the prototype (D87 to D92, D90 amending the cart merge of 8.14). The document was first written before any mockup; it will still be completed with the answers of the shop interview (section 10.3).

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

Mockups: the storefront frame is defined by `specs/mockup/tnt/search-results/consolidated/` and reused by the other storefront mockups; the back-office frame by `specs/mockup/tnt/stock-management/consolidated/` (top bar) and `specs/mockup/tnt/dashboard/consolidated/` ("Accueil" section). Prototype: the storefront frame of the search results, card, home and cart pages of `specs/prototype/tnt/` (D66, D82, D83, D85) is the reference for its behaviour; the back-office frame of its stock entry, stock, "Journal" and orders pages is the reference for the "Commandes" count. The command palette, the "Raccourcis" panel and the user menu are not built there (their triggers show a notice, 4.4).

- **Storefront header:**
  - A skip link, "Aller au contenu", opens the page.
  - DOM order (keyboard order): menu button, logo, search bar, "Arrivages", "Compte", "Panier", as in the `search-results` mockup (the `card-page` mockup writes it in the mobile visual order; open point of 8.2).
  - Below 768 px: row 1 holds the menu button, the logo ("TNT"), "Compte" and "Panier"; row 2 holds the search bar at full width. "Arrivages" lives in the menu: the menu button opens it under the search bar at full width; the button, or Escape, closes it.
  - From 768 px: one row with the logo, the search bar (centred), "Arrivages", "Compte" and "Panier". The text labels of "Compte" and "Panier", the `/` key cap and the "Rechercher" label of the submit button appear from 1024 px (icons only before).
  - The current page is marked on its header link (`aria-current`, underlined), not only by color.
  - Search bar: placeholder "Rechercher une carte, un set…", visible-to-assistive-technology label "Rechercher une carte". A clear button ("Effacer la recherche") shows only when the field has text, and it is the only cross (the browser's own clear cross is hidden). `/` focuses the field from anywhere. Submitting opens the results page (`/search/?q=…`); on the results page it refines the results in place, keeping the filters and the sort and going back to page 1 (D66). On the results page the field shows the current query.
  - The field offers the storefront suggestions of 4.1 (D82): the list opens under the field, over the page. Clearing the field closes it.
  - On the results page, clearing the field also removes the query (D85): `q` leaves the URL (one history entry; back brings the query back in the field and in the results), the results refine without it with the filters kept and page 1, and focus stays in the empty field. Submitting an empty field does the same.
  - The cart badge counts lines, not cards. It follows the cart at once on every storefront page (and in other open tabs): an add from the card page, a quantity change, a removal and its undo, the merge at sign-in, a stock conflict adjustment (8.5). It bumps when a line is added or comes back, and disappears when the cart is empty (after a confirmed reservation too).
  - Header and footer keep their state across updates: only the live parts change (cart badge, contact details), so the search field never loses its text or focus.
  - On the home page the header is one row without the search bar at every width (D83): below 768 px the menu button (which holds "Arrivages"), the logo, "Compte" and "Panier"; from 768 px the logo, "Arrivages", "Compte" and "Panier". The logo is marked as the current page. The search is the centre of the first screen (8.1), and `/` focuses that central field.
- **Storefront footer**, in four blocks (one column below 768 px, two from 768 px, four from 1024 px):
  - "Adresse": the shop name and address, with a route link, "Itinéraire" (opens a map in a new tab);
  - "Horaires": the opening hours as a table (days, hours, "Fermé");
  - "Contact": the phone number and the e-mail address (a `mailto:` link);
  - "Guide des états": the seven condition badges, the link "Comprendre les états des cartes" (8.8) and the language switch (FR / EN, a radio group named "Langue du site") next to the link, as in `search-results` (the `card-page` mockup stacks it under the link; a later fix, not carried into the frame);
  - then a note across the whole width: "Réservation en ligne, paiement et retrait en boutique."
- **Back-office top bar:** slim, no side navigation (the stock entry screen needs the full width).
  - The logo leads to the dashboard. Sections, in order: "Accueil" (8.18), "Saisie", "Stock", "Commandes" (with the count of orders to prepare), "Règles de prix" (shown to admins only), "Journal".
  - The "Commandes" count is the number of orders "Reçue" (D100). It follows every change at once on every back-office page (and in other open tabs): it grows with each confirmed reservation (8.5) and drops when an order is marked "Prête à retirer" or cancelled (8.12), and comes back with their undo. It is hidden at 0 and has an accessible name ("4 commandes à préparer"). The section link leads to the orders list (8.11). The current section is marked in text (and with "· <section>" next to the logo), not only by color. "Journal" lives under stock management (`/admin/stock/journal/`, 8.10) but keeps its own section in the bar.
  - Then the "Rechercher ou agir…" field that opens the command palette (with its `Ctrl K` key cap), help (a keyboard icon, "Raccourcis" and its `?` key cap) and the user menu (name and role, sign out).
  - Below 768 px: `[menu] [logo] [« Rechercher ou agir… » field taking the remaining width] [avatar]`; the sections are in the menu.
  - Between 768 and 1279 px the bar keeps every section with shorter chrome: the search field truncates its placeholder instead of collapsing to an icon, and secondary labels ("Back-office" tag, the "TNT" word and the `Ctrl K` key cap below 1024 px) are hidden. The labels come back from 1280 px.

## 4. Cross-cutting interaction patterns

### 4.1 Search and autocomplete

Applies to the storefront search bar, the stock entry field, the stock management search and the command palette. Mockup of the storefront suggestions: `specs/mockup/tnt/home/consolidated/` (`autocomplete-open`, `autocomplete-set-code`). Prototype: the storefront suggestions of `specs/prototype/tnt/` (central field of `/home/`, header field of `/search/` and `/card/`) are the source of truth for their behaviour (D79 to D82); their simulated latency is not part of it.

- Matching: every typed word matches the start of a word in the card name (in any of the five languages), the set name or code, or the type line, in any order. Case, accents and punctuation are ignored (`eclair` finds `Éclair`, curly apostrophes and extra spaces from pasted names are normalised). There is no typo tolerance and no search in non-Latin scripts; the UI MUST NOT pretend otherwise (no "did you mean").
- Patterns recognised: a name or part of it (`foudre`, `light bolt`), a set plus a name (`MH3 ragavan`), a set code plus a collector number (`MH3 123`). Collector numbers MAY carry suffixes (`123a`, `★`).
- Suggestions MUST appear as the user types, without pressing Enter, and MUST be ordered: exact name, then name prefix, then other fields; in-stock before out-of-stock at equal relevance.
- A `set code + number` query MUST propose the exact printing as its first suggestion.
- Each suggestion shows the name in the language that matched, then the other of French (the interface language) and English when it differs (`Foudre · Lightning Bolt`, `Blitzschlag · Foudre`; D79). When the French name matches as well as another language, the French name is the matched one (`ragav` shows `Ragavan, chapardeur agile · Ragavan, Nimble Pilferer`). A card with no French name shows its English name.

**Storefront suggestions** (every storefront search field: the central field of the home page and the header field of the other pages, D82). These rules are the storefront's own; the stock entry choice rules (D38, D39) and the stock and "Journal" searches follow theirs (see the end of this section).

- Content (D79):
  - At most 5 suggestion rows, then always a last row, "Voir tous les résultats pour « … »", which opens the results page, as does the "Rechercher" button.
  - A name row shows a thumbnail, the names (the start of each matched word in bold), the number of printings of the card ("47 versions", every printing counted), the stock of all its printings in available copies ("En stock · 9", "Plus que 1", "Épuisé") and the lowest available price ("dès 1,90 €", absent when sold out). It opens the card page on the printing a result tile would show (the cheapest in stock, else the most recent, 8.2). The thumbnail is that printing's image, else another printing's, else a placeholder.
  - A `set code + number` query (`2X2 117`, `MH2 13`) gives "Cette version" rows: the exact printing first, then the printings of that set whose number starts with the typed digits, in numeric order (`MH2 13` lists #130 and #138). Each row shows the set code and collector number, the set name, the names, "Cette version", and the stock and lowest price of that printing; it opens the card page on that printing.
  - A bare number (`138`) is not an autocomplete in the storefront: no suggestion row, only "Voir tous les résultats" (whose results do match bare numbers, D69; open point in 10.2).
  - No match: a muted line "Aucune carte ne correspond à « … »" above "Voir tous les résultats" (not mocked); the results page then shows its empty state (8.2).
- Opening and closing (D81):
  - The list opens as the user types, from the first character, and follows each keystroke. Down or Up arrow, or a click in the field, opens it again on the current text after it was closed.
  - Escape closes it and keeps the text; Tab, a click outside, a submit and an empty field close it too.
  - It floats over the page under the field (the mockup lets it push the page down) and scrolls inside itself when it is taller than the window.
  - While it is open, the page under it (the content and the footer) is dimmed and inert; the header stays usable, and on the home page the title and the search field stay bright, as in the mockup.
- Highlight (D80, amends D10):
  - No row is highlighted when the list opens or changes. The `autocomplete-open` mockup freezes the first row highlighted: read it as the state after one Down arrow.
  - Down from the field highlights the first row, Up the last one ("Voir tous les résultats"); going past either end comes back to the field with nothing highlighted, so Enter opens the results again.
  - Moving the mouse over a row highlights it (a list that opens under a still mouse highlights nothing); leaving the list drops a highlight made by the mouse, not one made with the keyboard. Touch has no hover: a tap opens the row.
  - From 768 px the highlighted row shows the "Entrée" key cap, which moves with the highlight. The highlight is marked by shape (a bar on the left) and background, not by color alone.
- Enter (D80, amends D10): with no highlighted row, the search is submitted (the results page, or the results refined in place on the results page, D66); on a highlighted row, that row's destination (the card page for a name row, the card page on that printing for "Cette version", the results for "Voir tous les résultats"). A click or a tap on a row does the same.
- Speed (D81): suggestions MUST appear within 150 ms of a keystroke (principle 2.1). While new suggestions load, the previous ones stay visible (no flicker, no empty list between keystrokes). Open rows follow stock and price changes made elsewhere in place, without moving the highlight.
- Accessibility (D81): the list follows the ARIA combobox pattern: focus stays in the field, the highlighted row is its active descendant, and a polite status announces "n suggestions, flèches pour parcourir" or "Aucune suggestion" when the query changes.
- Motion (D81, 4.7): the list fades in with a short drop when it opens (not when typing changes its rows) and lifts out when it closes, already inert; the highlight eases from row to row; a row shrinks slightly while pressed; the dimming of the page eases in and out.

**Other fields.**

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
  - the stock summary of the card page: "En stock · 13 exemplaires", "Plus que 1", "Épuisé pour cette version" (other printings in stock) or "Épuisé" (8.3);
  - stock lines of the card page and cart lines: "3 disponibles", "Plus que 1"; a cart line follows its available copies at once, and a stock conflict flags it in place ("Plus que 1 disponible · quantité ramenée de 2 à 1", "N'est plus disponible · retirée de la réservation", 8.5).
  - Every storefront figure is the available quantity (copies held by orders are not counted): a printing whose last copies are all held by orders reads "Épuisé", and its stock lines are not offered on the card page (D73).
  - The text always comes with a shape: a filled dot for in stock (success color) and "Plus que 1" (warning color), a hollow ring for "Épuisé" (muted).
- Condition: the code (NM, EX…) with its full name available on hover, focus or tap (section 8.8), or written next to it on pick list lines ("NM (Near Mint)"). Cart, summary and order lines show the badge, with the full name given to assistive technology only, as in the cart mockup.
- Finish: "Normal", "Foil" or "Etched" as text, on every line that carries a price or a quantity of a copy (principle 2.3).
- Language of a copy: its code (FR, EN, JA…).
- Prices in euros with cents (`12,50 €`), tabular figures so columns align. A cart line shows the current sale price of its stock line ("61,00 € l'unité"); an order line keeps the unit price of the moment it was confirmed (8.5, 8.6).
- "À partir de" (result tiles, rail) is the lowest sale price among the available copies of that printing, after the copy filters of the search (8.2); it carries no finish (principle 2.3).
- The Cardmarket reference price appears in the storefront only on sold-out result tiles, muted and labelled ("Réf. Cardmarket 11,40 €"), never confused with the shop price: it is the latest trend price of the displayed printing, Normal first, else its first finish; without one, the tile shows no price (D68). The card page does not show it. In the back-office, Cardmarket prices appear through the price trend (4.12) and the pricing rules (8.13).

### 4.4 Command palette (back-office)

Mockup: `specs/mockup/tnt/stock-management/consolidated/command-palette.html` (empty query).

- Opened by `Ctrl+K` and by the visible "Rechercher ou agir…" field of the back-office top bar. The page behind is inert while it is open.
- Finds four kinds of results, grouped under headings: orders ("Commandes à préparer": number, customer, status, age, cards, total; `4F7K` opens the order), cards ("Cartes · ouvre leurs lignes de stock"), screens ("Accueil", "Commandes", "Règles de prix" for admins, "Journal"…) and actions ("Nouvelle session de saisie", "Verrouiller le set…", "Annuler la dernière action", "Afficher les raccourcis clavier").
- The empty query lists one result of each kind and a hint: "Tapez un numéro de commande (4F7K), un nom de carte, un écran ou une action."
- Each entry shows its shortcut when it has one; only shortcuts already defined in this document are shown (`Ctrl+K`, `Ctrl+Z`, `?`, Enter, Escape). The footer recalls "↑↓ naviguer · ↵ ouvrir · Échap fermer". Escape closes it and returns focus to where it was.
- "Annuler la dernière action" runs the undo of the current screen (4.6): it is the same step as `Ctrl+Z` there.
- Not covered by the prototype: its trigger and `Ctrl+K` only show a notice; an order is opened from the orders list and its search (8.11). The behaviour above, frozen by the mockup, is the reference; where a card result leads (the stock table searched on that card, `/admin/stock/?q=…`, is the natural target since the search lives in the URL) and the entries of each screen are decided when feature 006 is specified (10.2).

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

- Back-office actions (add, edit, remove, bulk edits, marking a pick line missing, status changes, cancelling an order) apply at once and offer "Annuler" for at least 10 seconds through a toast that names what changed and shows the `Ctrl Z` key cap (order preparation, stock management, dashboard), or inline on the affected line (stock entry uses its "Dernier ajout" footer and session lines instead of toasts, section 8.9). `Ctrl+Z` undoes the last action when focus is not in a text field (stock entry also accepts it in its entry field when the field is empty, 8.9).
- The toast names what changed with its before and after ("Ragavan, Nimble Pilferer, MH2 #138 · prix 45,76 € → 44,90 €, marqué (manuel).", "24 lignes modifiées · prix −5 %, marqué (manuel)."). A new action replaces the toast. "Annuler" and `Ctrl+Z` undo the last action, then the one before, step by step. Once undone, a short toast says so ("Modification annulée · …") without an undo of its own; with nothing left to undo, `Ctrl+Z` says "Rien à annuler sur cette page."
- Removing stock ("Retirer du stock", on one line or a selection) applies at once without confirmation, like every other stock change: it only takes available copies and the undo brings them back (8.10, D56).
- Order preparation (8.12, D98): checking or unchecking a pick line is its own undo (no toast). Marking a line missing, "Marquer prête à retirer", "Marquer retirée" and "Annuler la commande" apply at once without confirmation; the toast names the order and the effect ("Manquante : … retirée de la commande. Stock ajusté.", "Commande 4F7K prête à retirer. 1 ligne n'était pas cochée.", "Commande 4F7K retirée · vente de 84,18 € enregistrée.", "Commande 4F7K annulée · 4 cartes remises en vente."). Undo restores the order (status, history, lines), the stock lines it touched and the sale it created, and logs an order entry that names what it undid ("Commande 4F7K : annule « … »"); order entries stay out of the "Journal" (D54).
- Confirmation steps are allowed only where the user needs to see the consequences before acting, for example the impact preview of a pricing rules change (section 8.13). Storefront actions that commit the customer (confirming a reservation) use an explicit summary step instead of a dialog.
- In the storefront, removing a cart line applies at once without confirmation and is undone in place: the line becomes "Retiré · Annuler" where it was, and "Annuler" puts it back at its place with its quantity (8.5, D88). There is no toast and no `Ctrl+Z` in the storefront.
- Undo MUST restore exactly the previous state and append an audit entry recording the undo. In stock management, it restores every line the action touched, merged or removed lines and the order lines that moved with them included, and logs one "Annulation" entry per line that names what it undid ("Annule « Prix 45,76 € (règle) → 44,90 € (manuel) » de 11 h 42", "Annule la modification en bloc de 11 h 42"; 8.10). Stock entry logs its undos the same way (8.9).
- How far back undo reaches and what it does when someone else changed the line since are open (10.2): the prototype keeps the steps per browser tab and screen (stock management, order preparation), loses them on reload, and restores its snapshot over a later change.

### 4.7 Feedback

- Every action gets visible feedback within 100 ms: optimistic change on screen, then a quiet reconciliation. A server failure turns the optimistic change into an error state on the affected element with "Réessayer"; it never silently reverts.
- Success messages are short and name the object ("Ajouté : Ragavan, Nimble Pilferer · MH2 #138 · NM · FR · Foil").
- Status changes are announced to screen readers through a polite live region.
- Motion confirms an action, it never delays it (D48): the change (data, list, focus) is complete before any animation starts, and the next action is possible at once. Animations start only after an action, never while the user is typing quickly. Things move by position and opacity, never by reflowing the layout. Under `prefers-reduced-motion` every animation is off and the end state appears at once. The stock entry add loop is the reference (8.9, "Motion").
- Data screens move less (8.10, "Motion", D65): only what changed animates (arriving rows, a changed row's tint and numbers, new chips, a control taking a new state), so typing in a search never replays an entrance; every layer that opens (panel, drawer, popover, bottom sheet, inline editor, toast) leaves the way it came, a little faster, with focus already back on its trigger. One exception to "position and opacity only": from 1024 px the side panel of 8.10 is a column whose width grows or shrinks so the table follows it instead of jumping. The orders list and order preparation follow the same rules (8.11, 8.12 "Motion"): a checked pick line arrives in its new group, a missing line slides out, the progress and the totals move to their new value, a new status chip grows in.
- The storefront follows the same rules (8.2 and 8.3 "Motion", D78): controls shrink slightly while pressed; results and stock lines rise one after the other when they replace their skeleton, and only new or changed ones animate afterwards (a live update from another tab tints the changed tile or line and moves its price); the filters drawer, the condition description and the stock notices come in and leave the way they came; an add to cart pops the "Ajouter" button and bumps the cart badge. Pages jump to the top without smooth scrolling. The suggestion list and the home arrivals follow the same rules (4.1, 8.1 "Motion"), and so does the cart (8.5 "Motion"): its steps come in block by block, a removed line leaves "Retiré · Annuler" in place, banners drop in, conflict flags grow in, and the order number grows in on the confirmation.
- A storefront action that waits for the server (signing in, creating an account, confirming a reservation) shows a spinner and a busy label inside its button ("Connexion…", "Création du compte…", "Confirmation…"); the button stays focusable (`aria-disabled`) and ignores clicks, and the fields keep their values. A failure shows what failed where the action was made, with "Réessayer" when it can be retried, and keeps the customer's data (the cart is intact after a failed confirmation, 8.5).
- One shared motion vocabulary covers every screen (press, pop, grow, bump, fade, stagger, tint and settle, shake, enter and leave), with the motion tokens of the design system (feature 002); the prototype's catalogue (`specs/prototype/tnt/README.md`, "Motion") is the proposal.

### 4.8 Focus management

- Dialogs and drawers move focus inside on open and back to their trigger on close.
- In stock entry, focus follows the loop so the next action needs no extra click or key (8.9 "Focus", D40): choosing a card moves focus to its selected version in "Versions"; after an add, focus stays on the control used (a version, an add button), or on the entry field with its text selected when the add came from the field; after a set aside, an undo or a line edit, it returns to the entry field.
- After a filter change, focus stays on the filter control; after a page change, focus moves to the top of the results with the result count announced (the prototype only jumps to the top; open point in 10.2).
- In search results (8.2, D72): removing a chip moves focus to the next chip (else the previous one, else "En stock seulement"); "Tout effacer" moves it to the search field; the filters drawer keeps focus inside while it is open and returns it to "Filtres" when it closes.
- On the card page (8.3, D74, D75): moving to another version moves focus to the card title; after "Ajouter", focus stays on the button; the condition description returns focus to its badge when it closes.
- In the cart and reservation flow (8.5, 8.14, D87 to D91): every step change (cart, sign-in, summary, confirmation) moves focus to the step's title; "Retirer" moves focus to the "Annuler" that replaces the line, and "Annuler" moves it back to the line's "Retirer"; a field error moves focus to its field; the wrong-credentials banner, the stock conflict alert and the confirmation error banner take focus; a busy button keeps it.
- In stock management (8.10, D63): a side panel (stock sheet, line history) moves focus to its title on open and back to the control that opened it on close; removing a filter chip returns focus to the search field; an edit in place, a bulk editor or "Tous les filtres" returns focus to its trigger when it closes.
- In the orders list and order preparation (8.11, 8.12, D94, D98): opening an order moves focus to its title, and going back to the list moves it to that order's number when the row is shown; a status change or a cancellation moves focus to the order title (so a double click cannot chain two statuses); marking a line missing moves focus to the next line's "Marquer comme manquante" (else the previous one, else the title); the card zoom and the "Tendances" legend return focus to their button when they close.
- A "skip to content" link opens every page; in the storefront, `/` focuses the search bar from anywhere.

### 4.9 Perceived speed

- Navigation MUST render the target layout immediately with skeletons, never a blank page or a full-screen spinner.
- Links and suggestions likely to be opened next SHOULD be prefetched (the highlighted suggestion, cards in view, the next results page). The prototype does not simulate the prefetch of the highlighted suggestion (D10): what is prefetched and when is open (10.2).
- Card images have fixed dimensions (ratio 63:88) so nothing shifts when they load; below-the-fold images load lazily. While an image loads, its box shimmers, then the image fades in (no shimmer and no fade under `prefers-reduced-motion`).
- In set-lock entry, the images and data of the locked sets MUST be preloaded so the preview appears without a network round trip. The lock chip shows the preload as a thin progress bar (announced to screen readers) while the field stays usable.

### 4.10 Interactive components

The patterns above need generic interactive components. They are built in `src/design-system` (feature 002), know nothing of cards or stock, and follow `.standards/ui/design-system.md`:

| Component | Used by |
| --- | --- |
| Combobox (ARIA) | Storefront search bars and their suggestions (home central field and header field, D82), stock entry field, stock management search (4.1) |
| Command palette | Back-office (4.4) |
| Data table (sortable column headers, sticky header and first columns, row check boxes with Shift+click ranges and a page box, day group rows, pager); rows are not focusable and have no row navigation, Tab reaches the controls of each row (D61) | Stock management and "Journal" (8.10), orders list (8.11), dashboard ranking (8.18) |
| Cells editable in place (floating popover: Enter validates, Escape or a click outside cancels, an invalid value keeps it open with a hint) | Stock management price and quantity (8.10) |
| Selection grid (roving focus) | Stock entry "Versions" panel (4.2) |
| Stepper (capped, the cap may be 0) | Quantities in card page, cart, stock entry and stock sheet (8.3, 8.5, 8.9, 8.10) |
| Segmented control (single choice) | Stock entry multi-add finish (8.9), stock sheet finish and bulk edit modes (8.10), dashboard tabs (8.18) |
| Toggle group (multi-select with an "all" option) | "Journal" type of change (8.10); without the "all" option: search facets (colors, mana value, rarity, language, condition, 8.2) |
| Collapsible facet (disclosure that opens itself when it holds a value) | Search filters (8.2) |
| Drawer and side panel | Mobile filters (8.2: a modal drawer with pending changes, applied by its footer button), stock entry session below 1024 px (8.9), stock sheet and line history (8.10: a column from 1024 px that the table follows, a drawer with a scrim below) |
| Popover and bottom sheet | Condition description (8.8), stock entry tile add (8.9), "Tous les filtres" (8.10), "Tendances" legend (4.12) |
| Disclosure | "Journal" filters below 768 px, stock management bulk editors (8.10) |
| Text field and select with the focus on their own border (one ring around a composite field, D62) | Stock management and "Journal" (8.10); to generalise in the design system (feature 002) |
| Modal dialog | Stock entry card sheet below 1024 px (8.9), dashboard top 20 (8.18) |
| Horizontal rail (a list of links) | "Autres versions en stock" (8.3) |
| Pagination (numbered, with gaps) | Search results (8.2) |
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

Mockups: `specs/mockup/tnt/order-preparation/consolidated/` (section "Cardmarket price trend", `trend-legend`), reused as is by `specs/mockup/tnt/dashboard/consolidated/`. Prototype: the pick lines and the "Tendances" legend of `/admin/orders/` (8.12, D99) and the "Évolution du prix" of stock entry (8.9) apply these rules; the sample snapshots and the Cardmarket link built from the card and set names are not part of the behaviour.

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
- **Display:** a level chip (color, icon and word, never color alone), the change in euros and percent ("+14,20 € (+24 %) les 7 derniers jours"), and a "Cardmarket ↗" link that opens the product page in a new tab, filtered on the language and finish of the line. A "Tendances" button opens the legend (the five levels, their thresholds, an example and the unavailable case) as a popover under it; the button, Escape or a click outside close it (D99).
- No `P7` (card added or priced less than 7 days ago) or no `P0`: "Tendance indisponible" in neutral text, without level chip (the link stays; not frozen by the mockup). In the dashboard ranking, such a card does not appear (8.18).
- The trend is the same for every language of a printing (the Cardmarket price guide has one price per product and finish).
- The interface never calls Cardmarket: every figure comes from the price snapshots stored in the database (feature 001). The link only opens the product page.
- Used by: stock entry ("Évolution du prix", 8.9), order preparation (pick lines, 8.12), dashboard (ranking, 8.18).
- The thresholds are a proposal to confirm with the shop (A14).

### 4.13 Card zoom

Mockups: `specs/mockup/tnt/order-preparation/consolidated/card-zoom.html`, `specs/mockup/tnt/dashboard/consolidated/`.

- In back-office lists where the thumbnail is small (pick list, dashboard ranking), a zoom control opens the card image large, centred over the page, with the background darkened and the page scroll locked. Order preparation uses a magnifier button after the card name ("Agrandir l'image : …"); the dashboard makes the whole thumbnail the trigger.
- Prototype: the zoom of the pick lines of `/admin/orders/` (8.12, D99) is the reference for its behaviour. The mockup opens it with a URL fragment (`:target`); the zoom is a modal dialog named after the card ("Image de la carte : …").
- Opening moves focus to the cross ("Fermer l'agrandissement"), and Tab stays on it while the zoom is open. Closing: the cross, a click outside the card, or Escape. Focus returns to the trigger. Opening the zoom never checks a pick line.
- A printing without an image has no zoom button (its placeholder thumbnail stays).
- Motion (4.7): the backdrop fades in and the card grows in from slightly smaller; closing plays the reverse, faster, with focus already back on the trigger.
- The storefront has no card zoom: the card page image is already the large view of a printing (capped and centred below 768 px, a sticky column from 768 px), and result tiles and rail cards open the card page. Neither the mockups nor the prototype add one (8.2, 8.3).

## 5. Async states

Every view that loads data MUST define its three states:

| State   | Rule                                                                                                                                                                                                                                                             |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Loading | Skeletons with the footprint of the final content (same boxes, same grid, same rows), with a shimmer that stops under `prefers-reduced-motion`; static titles render at once. Spinners only inside the control that triggered an action. While search results load or are refined (first load, query, filter, sort, page), the results area is replaced by skeleton tiles and the count keeps its last figure followed by "Mise à jour…", while the header, filters, sort and chips stay usable (8.2). On the card page only the stock waits (skeleton lines and summary); the image, title and card details render at once (8.3). On the home page only the arrivals wait (skeleton tiles under their heading); the title and the search field render at once and the search works (8.1). In the cart the lines and the summary figures wait (skeleton rows, busy); the title, the steps and the frame render at once (8.5). Back-office data tables do the same (8.10, and the orders list with its tabs, 8.11): skeleton rows replace the rows, the count says "Mise à jour…", the search and filters stay usable. Order preparation shows skeleton pick lines and panels under the header; the back link and the order number render at once (8.12). Between keystrokes, previous suggestions stay visible (4.1). |
| Empty   | A sentence that says why it is empty and what to do next, with the action as a button or link ("Aucune carte ne correspond. Retirer le filtre « En stock seulement »"). Never a blank area. A search with no result in one tab offers the tabs that have matches ("Voir 2 commandes « Prêtes »", 8.11); an unknown order number says so and leads back to the list (8.12). |
| Error   | What failed in plain words, a "Réessayer" action, and the rest of the page still usable. An error in one panel MUST NOT take down the whole screen. The error replaces only the area that failed, with an alert icon, a title, a sentence that says what is kept ("Vos filtres sont conservés", "Les détails de la carte restent disponibles plus bas.", "La recherche fonctionne toujours", "Votre panier est intact et rien n'a été réservé.") and "Réessayer" (8.1, 8.2, 8.3); an action that failed shows its error as a banner above what it acted on (the confirmation of 8.5). An order that fails to load says that nothing was changed ("La commande n'a pas pu être chargée. Rien n'a été modifié.", 8.12). |

Data changed elsewhere (another tab, another person, the back-office for the storefront) shows up in place, without a skeleton: the stock and prices of search results, of the card page, of the home arrivals, of an open suggestion list and of the cart lines follow every stock change at once, a confirmed reservation included, and only what changed is marked (4.7). The cart is checked against the stock only at confirmation (8.5). In the back-office, a confirmed reservation shows up at once in the "Reçues" tab of an open orders list (tinted, its count bumps) and in the "Commandes" count (3, 8.11); an order cancelled or collected in order preparation changes the stock management figures and every storefront availability that depends on it at once (8.12). The prototype does this across tabs of one browser; how the real application gets these changes (on navigation, by polling or pushed) is decided by features 004, 006, 008, 009, 010 and 011 (10.2).

Each key screen in section 8 lists its specific states.

## 6. Accessibility, keyboard and mouse

- Target: WCAG 2.1 AA in both areas.
- Every interactive element is reachable and operable with the keyboard, in an order that follows the visual order, with a clearly visible focus indicator. Buttons and links show the global focus ring; on the data screens (8.10, D62) text fields and lists show it on their own border, and a composite field (search box, "Label + list" filter) shows one ring around the whole field.
- Data tables are operated with Tab through the controls of each row (check box, name, editable cells, row actions), not with arrow keys between rows (D61). A click on a row is only a mouse shortcut to a control that the row already holds.
- Every icon-only control has an accessible name. Every input has a visible label (placeholders are hints, not labels). The storefront header search is the one exception allowed by the mockups: its label is visually hidden and the magnifier and placeholder stand for it.
- Storefront specifics (4.1, 8.1, 8.2, 8.3, 8.8):
  - the search field is an ARIA combobox: focus stays in the field while the arrows move the highlight, and a polite status announces the number of suggestions (4.1);
  - a result tile or an arrival tile is one link to the card page (the name is the link, its target covers the whole tile; the image is not a second tab stop), so Tab moves from tile to tile;
  - the result count is a polite status, announced when it changes; the results area is `aria-busy` while it loads; a visually hidden heading names the results ("Résultats pour « … »", or "Toutes les cartes");
  - the color filters are mana symbols with an accessible name ("Rouge") and a pressed state; chips are buttons named after what they remove ("Retirer le filtre Langue : DE");
  - the filters drawer is a modal dialog (focus kept inside, Escape closes it); the condition description is a non-modal dialog that does not trap focus;
  - each stock line's stepper is a group named after the copy ("Quantité : NM, FR, Foil") and its "Ajouter" names what it adds ("Ajouter au panier : 2 × NM, FR, Foil, 44,90 €");
  - the cart link says how many lines the cart holds; additions are announced by the polite toast;
  - the reservation steps are an ordered list named "Étapes de la réservation", the current one marked `aria-current="step"`; each cart stepper is a group named after the copy ("Quantité : Ragavan, chapardeur agile, NM, FR, Foil") and its "+" names its maximum; "Retirer" and "Annuler" name the line they act on; "Retiré · Annuler" is a polite status;
  - the sign-in block follows the ARIA tabs pattern; field errors are tied to their field (`aria-invalid`, `aria-describedby`); the wrong-credentials banner, the stock conflict alert and the confirmation error are alerts; a busy button is `aria-disabled` and keeps focus (8.5, 8.14).
- Back-office orders specifics (8.11, 8.12):
  - the status tabs follow the ARIA tabs pattern ("Statut des commandes"), the counts are part of their name; the table has a hidden caption that names the tab and the order of the rows; the order number is a real link and the only stop of a row (a row click is the mouse shortcut, D61);
  - each pick line check box is named after the line and its state ("À préparer : Ragavan, Nimble Pilferer, MH2 #138, état NM, langue FR, Foil, quantité 1"), and the whole line is its target; "Marquer comme manquante" and the zoom button name the card;
  - the progress is a `progressbar` ("Lignes préparées"); checking a line, a missing line and each status change are announced in a polite live region; the "all prepared" notice is a status;
  - the card zoom is a modal dialog (4.13); the "Tendances" legend closes with Escape.
- Color is never the only signal: stock, condition, finish, mana colors and order statuses always carry text or a symbol.
- Contrast: 4.5:1 for text, 3:1 for large text and UI boundaries.
- Motion: every animation (skeleton shimmer, any foil animation, the stock entry add feedback, panels opening and closing) stops under `prefers-reduced-motion` (4.7).
- Targets: at least 44×44 px on touch layouts; at least 24×24 px elsewhere; the main stock entry actions ("+1", "Foil +1", multi-add) are much larger, sized for repeated mouse use.
- Shortcuts MUST NOT override browser-reserved ones (`Ctrl+F`, `Ctrl+L`, `Ctrl+T`, `Ctrl+W`, `Ctrl+digit`, `Alt+D`, `Alt+E`, `Alt+F`, `F5`…). Single-letter shortcuts MUST NOT fire while a text field has focus.
- A back-office "Raccourcis" panel (opened with `?` outside text fields and from a visible help button) lists every shortcut.

## 7. Responsive

- **Breakpoints:** 768, 1024 and 1280 px in both areas (the mockups use these three; the design system names them).
- **Storefront:** mobile-first, checked at 320, 390, 768, 1024 and 1440 px. No horizontal page scroll at any width (the "Autres versions en stock" rail and the row of active filters below 768 px scroll inside themselves). On small screens the search bar stays reachable at the top, filters move into a drawer opened by a "Filtres (3)" button, and the main action of a page (add to cart, reserve) sits within thumb reach (the cart summary is a sticky bottom bar below 1024 px with the total and "Réserver" or "Confirmer la réservation", 8.5). The storefront has more air than the back-office (16 px text, 44 px buttons and links); from 1024 px the filter toggles and chips may be smaller (section 6).
  - Below 768 px: header on two rows (3; one row without search on the home page, 8.1); result and arrival tiles in 2 columns (the home page shows only the first 6 arrivals); the card page in one column with each stock line as a card on three rows and a full-width "Ajouter"; a cart line on two rows (thumbnail and details, then stepper, "Retirer" as a 44 px icon button and line total); the sign-in block above the cart recap.
  - From 768 px: header on one row; the result grid fills the width with as many columns as fit (3 at 768 px); pagination shows pages 1 to 3; the card page puts the image in a sticky column next to the content; a result tile or a rail card lifts slightly under a mouse.
  - From 768 px a cart line fits on one row.
  - From 1024 px: the filters are a sidebar left of the results and apply at once; header labels appear; the condition description is a popover under its badge (a bottom sheet below); the cart is two columns (lines, then the reminder or pickup block, on the left; the summary as a sticky panel on the right), and the sign-in block sits next to the cart recap.
  - From 1280 px: a stock line of the card page fits on one row.
- **Back-office:** desktop-first. The main effort goes to the shop's desktop screen (A1).
  - Stock entry at 1366×650 and above: the page does not scroll; the "Versions" grid, the stage and the session list scroll inside their own panels. At 1366×650 the "Plusieurs exemplaires" row can sit below the fold of the stage until it is scrolled (known and accepted, 8.9).
  - Data screens (stock management, "Journal", orders list) follow an app shell from 768×576: the page never scrolls and only one region scrolls at a time (the table, or the side panel). On phones and short windows the page scrolls and tables keep only their horizontal scroll. Order preparation and its printable sheet scroll the page instead, as their mockup does (sticky bottom bar below 1024 px, sticky right column from 1024 px, 8.12).
  - From 1024 px the side panel of a data screen is a column next to the table, which narrows to make room; below 1024 px it is a drawer with a scrim (8.10). Below 768 px the "Journal" filters fold into a "Filtres (n)" disclosure and the bulk editors put their buttons at full width.
  - Every back-office screen MUST also define a minimal version, checked at 320 (or 390) and 768 px: panels stack, wide tables scroll inside their own container, and stock entry stays usable, even if slower. Screens used away from the desk (8.11, 8.12, A11) are designed for mobile as well: below 768 px the status tabs scroll sideways inside their row and the orders table scrolls inside its container; the pick list is one column with each line on two rows.
- **Below 1024 px** (both areas): a detail pane becomes a modal (centred on tablet, full screen on mobile), a side panel becomes a drawer from the right with a scrim (the search filters too, 8.2), and a popover becomes a bottom sheet (the condition description too, 8.8; exceptions: the stock entry set lock list stays under its button at every width, 8.9, D43; "Tous les filtres" of stock management stays anchored under its button down to 768 px and becomes a bottom sheet only below, 8.10). Mobile targets are at least 44 px (section 6).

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
| 8.11 | Orders list | Back-office | Staff | desktop+mobile | — (stock management classes reused) |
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
| Storefront frame (header, footer, 3) | 004 Search | "Compte" leads to 8.14 / 8.16 once 003 exists; cart badge (010) |
| Back-office frame (top bar, "Raccourcis") | 003 Accounts and auth. | Count of orders to prepare ("Reçue", 010 makes it grow, 011 makes it drop); content of the "Accueil" section (012) |
| 8.1 Home | 004 Search | Latest arrivals preview (009) |
| 8.2 Search results | 004 Search | Everything that reads the stock (006): the displayed printing chosen among the printings in stock, "À partir de", the stock line, "Réf. Cardmarket" on sold-out tiles, in-stock first, "En stock seulement", the finish, language, condition and price filters, the sort "Ajouté au stock" |
| 8.3 Card page | 008 Card page | "Ajouter" writes the cart of 010 (open point of 008 in the roadmap) |
| 8.4 Stock arrivals | 009 Stock arrivals |  |
| 8.5 Cart and reservation | 010 Cart | Inline sign-in relies on 003 |
| 8.6 Order confirmation and my orders | 010 Cart | "Prête à retirer" and "Retirée" statuses set by 011 |
| 8.8 Condition guide | 008 Card page |  |
| 8.9 Stock entry | 007 Stock entry | "Évolution du prix" needs the price snapshots of 001 |
| 8.10 Stock management and "Journal" | 006 Stock management | Reserved copies ("réservée / dispo.", the orders named in the sheet, the history and the selection note) and the moves of order lines on a merge (010); copies released by a cancellation and taken out by a collected order or a missing line (011); "Ajout" entries from entry sessions and the session in their detail (007) |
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
- **Prototype:** `specs/prototype/tnt/` (page `/home/`) is the source of truth for the interaction behaviour of this screen; the rules below describe what it validated (D79 to D84). Its simulated latency, slow loading, loading error and "no arrivals" switch, and its sample arrivals are not part of the behaviour.
- **Goal:** start a search at once; show that the shop is alive (latest arrivals); say how reservation works.
- **Primary user:** a player who knows what they want, or a visitor browsing.
- **Content priority:** 1. search bar with its suggestions (4.1); 2. latest arrivals; 3. the "Click & Collect" explainer. The shop's address and opening hours are only in the footer (section 3).
- **Header (D83):** the storefront header on one row, without the search bar (3): below 768 px the menu button (which holds "Arrivages"), the logo, "Compte" and "Panier"; from 768 px the logo, "Arrivages", "Compte" and "Panier". The logo is marked as the current page.
- **Central search (D83):**
  - The title "Trouvez votre carte, réservez-la en ligne", then the search bar, the visual centre of the first screen (not a giant hero). The bar is taller and wider than the header one (the header's width cap does not apply), with the same placeholder, hidden label, clear button and `/` key cap (3); its submit button shows "Rechercher" from 768 px.
  - `/` focuses it from anywhere on the page. Submitting opens the results page (`/search/?q=…`).
  - Its suggestions follow 4.1 (D79 to D82): while the list is open, the arrivals, "Click & Collect" and the footer are dimmed and inert; the header, the title and the field stay bright.
- **Latest arrivals (D84):**
  - "Derniers arrivages", "Ajoutés au stock aujourd'hui et hier": the stock lines added today or yesterday that still have available copies, newest first, 12 at most (only the first 6 below 768 px; 2 columns, 3 from 768 px, 4 from 1024 px, 6 from 1280 px), then "Voir tous les arrivages" (8.4).
  - A line whose available copies all went (sold, held by an order, removed) leaves the block; the arrivals history keeps it, marked "Épuisé" (8.4).
  - An arrival tile is one stock line: image of its printing; the name in French (D67) on two reserved lines; its condition, language and finish badges (finish always written); the French type line; the set name; the line's price preceded by "Arrivé aujourd'hui" or "Arrivé hier"; the line's stock ("En stock · 8", "Plus que 1", 4.3). No "+ N autres versions", no printing picker, no quick add. The whole tile opens the card page on that printing.
  - Under a mouse, or when its name link has keyboard focus, a tile lights up in its card's color (D86): its background fills with the color glow, inside the tile (no colored edge, no outer halo). Decorative only; touch has no hover.
  - The block follows stock changes made elsewhere at once, without skeleton (5): a new line added today comes first; a changed price or stock is updated in place.
- **"Click & Collect":** three steps (side by side from 768 px): "Réservez en ligne" ("Ajoutez vos cartes au panier et confirmez : les exemplaires sont mis de côté pour vous."), "Nous préparons votre commande" ("Vous êtes prévenu dès qu'elle est prête à retirer."), "Payez et retirez en boutique" ("Le paiement se fait sur place : il n'y a pas de paiement en ligne.").
- **Not in the MVP:** the mockup `default.html` also shows an "En vitrine" block (cards the shop chooses to feature) between the arrivals and "Click & Collect". It is postponed after the MVP (D36, proposal in 9.2) and MUST NOT be built with this screen; the prototype does not build it.
- **Mouse / touch:** click or tap a suggestion to open its destination (4.1); click an arrival to open the card page on that printing.
- **Keyboard:** `/` focuses the central field; arrows, Enter and Escape follow 4.1; Tab goes through the header, the field and its buttons, then one stop per arrival tile (its name link), "Voir tous les arrivages", and the footer.
- **States (D84):**
  - arrivals loading (`arrivals-loading`): the heading stays and 12 skeleton tiles with the exact footprint of the real ones (badges row included) take the grid, announced as loading; the title and the search field render at once and the search works;
  - no arrivals (`no-arrivals`): the block is replaced by a panel, "Pas encore d'arrivage à afficher", "Les nouvelles cartes en stock apparaîtront ici dès leur mise en vente. En attendant, cherchez la carte qu'il vous faut : elle est peut-être déjà disponible.", and "Rechercher une carte", which brings the page back to the top and focuses the central field;
  - arrivals error (not mocked): the block is replaced by the same panel with an alert icon, "Les derniers arrivages n'ont pas pu être chargés", "La recherche fonctionne toujours : trouvez votre carte avec le champ ci-dessus." and "Réessayer"; the search keeps working.
- **Motion (D78, D84, 4.7):** the arrival tiles rise one after the other when they replace the skeleton; a new arrival rises in; a tile whose price or stock changed elsewhere is tinted, then settles, with its price rising or dropping into place and its stock line fading to the new text; the no-arrivals and error panels come in with their button; a tile lifts slightly under a mouse from 768 px, and its color glow fades in, then fades out faster when the mouse or focus leaves (D86). The suggestion list follows 4.1.
- **Open points:** the arrivals window ("today and yesterday" leaves the block empty after two days without an add), copies added to an existing stock line (they keep the line's date added, so they do not show as an arrival), and the prefetch of the highlighted suggestion (10.2).
- **Applies:** 4.1, 4.3, 4.7, 4.9, 5, 6, 7.

### 8.2 Search results (storefront)

- **Mockup:** `specs/mockup/tnt/search-results/consolidated/` (`results`, `empty`, `refining`, `filters-drawer-mobile`).
- **Prototype:** `specs/prototype/tnt/` (page `/search/`) is the source of truth for the interaction behaviour of this screen; the rules below describe what it validated (D66 to D72, D78). Its simulated latency, slow loading and loading error, and its sample data (paraphrased French rules text, legalities) are not part of the behaviour.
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

  There is no visible "Résultats pour « … »" heading; a visually hidden heading carries it for screen readers ("Toutes les cartes" without a query). An empty query lists every card of the catalogue.
  - Below 1024 px the filters move into a drawer from the right, opened by "Filtres" (with the count of applied filters, "Filtres 2"), with "Tout effacer" and "Voir N résultats" (see "Applying filters").
  - Below 768 px: 2 columns of tiles; the count and "Filtres" on one row, then the two sort lists, then the sort note; active filters in a row that scrolls inside itself.
  - From 768 px the grid fills the width (3 columns at 768 px).
- **Query:** the header search bar (3). On this page submitting it refines the results in place: the filters and the sort are kept, the page goes back to 1 (D66).
  - The results use the matching rules of 4.1, plus the collector numbers of stock entry (D69): a `set code + number` matches that set and the numbers that start with the typed digits (`MH2 13`), and a bare number matches the numbers that start with it in every set. The matching cards are listed, each tile restricted to the matching printings. A set code followed by a name (`MH2 ragavan`) restricts the tile to the printings of that set when the card has some.
  - The header field offers the storefront suggestions (4.1, D82). On this page, "Voir tous les résultats" and Enter with no highlighted row refine the results in place, like "Rechercher"; a name or "Cette version" row opens the card page.
  - Clearing the field removes the query (D85): `q` leaves the URL in one history entry, the results refine without it (filters kept, page 1), focus stays in the empty field, and back brings the query back in the field and the results.
- **Result tile (D67, D68):**
  - The displayed printing: the cheapest printing in stock, counting only the copies that pass the finish, language and condition filters; else, when the card is sold out, the most recent printing. A set filter, or a set code in the query (`MH2 ragavan`, `MH2 138`), restricts it to that set's printings.
  - Content: image of the displayed printing; the name in the interface language (French) on two reserved lines; the French type line; the full set name on one line (truncated with an ellipsis); "À partir de 41,90 €" (the lowest available price of the displayed printing, no finish, 4.3); the stock line "Version en stock", "Plus que 1" or "Épuisé" (4.3); then the underlined text "+ 7 autres versions" ("+ 1 autre version" in the singular, nothing when the card has a single printing).
  - Without an image, the labelled 63:88 placeholder (name, set code and number) takes the image box.
  - There is no printing picker, no quick add and no Normal / Foil / Etched badge on tiles (D11).
  - Rows are aligned from tile to tile.
  - Sold-out tiles dim the image and show the muted Cardmarket reference ("Réf. Cardmarket 11,40 €": the latest trend price, Normal first) in place of the price, or nothing when there is none (the price row keeps its height).
  - The whole tile opens the card page on the displayed printing (`/card/?id=…`).
  - Under a mouse, or when its name link has keyboard focus, a tile lights up in its card's color (D86): its background fills with the color glow, inside the tile. Decorative only; touch has no hover.
- **Filters (D69):**
  - Facets, in order: "Set" (a list: "Tous les sets", then every set as "Modern Horizons 2 (MH2)"), "Couleurs" (mana symbols without text, plus "Incolore"; each symbol has its own shape and accessible name), "Valeur de mana" (0 to 6, "7 et +"), "Type" (check boxes: Créature, Éphémère, Rituel, Artefact, Enchantement, Terrain) and "Sous-type" (a text field, "Gobelin, Singe…"), "Rareté" (Commune, Peu commune, Rare, Mythique), "Texte de la carte" (a text field, "Célérité, piocher…"), "Format" ("Tous les formats", Modern, Legacy, Vintage, Commander, Pioneer), "Finition" (check boxes: Normal, Foil, Etched), "Langue" (FR, EN, DE, IT, ES, JA), "État" (MT to PO), "Prix" ("Prix min. (€)", "Prix max. (€)").
  - Each facet is a disclosure. "Couleurs", "Type" and "Finition" are open by default; a facet that holds a value opens itself; the page never closes one.
  - Several values of one facet add up (Rouge + Bleu: red or blue cards); different facets narrow each other.
  - "Type", "Couleurs", "Valeur de mana", "Sous-type", "Texte de la carte" and "Format" apply to the card: the subtype matches the start of a word of the French or English subtypes; the card text matches a part of the French rules text (any face of a double-faced card); the format keeps the cards legal in it.
  - "Set" and "Rareté" apply to the printings: a card stays when one of its printings matches, and its tile shows one of those.
  - "Finition", "Langue" and "État" apply to the copies in stock: a card stays only when it has an available copy that matches, so they imply "in stock", and "À partir de" and the stock line count only those copies.
  - "Prix" applies to "À partir de": sold-out cards drop out.
  - "En stock seulement" is a check box next to the active filter chips. It counts as a filter ("Filtres 3", the empty state) but is not a chip.
  - Active filters are chips in the facet order, each named after its value ("Rouge" with its symbol, "Créature", "Valeur de mana : 3", "Sous-type : Singe", "Rareté : Rare", "Texte : « piocher »", "Set : MH2", "Format : Modern", "Foil", "Langue : DE", "État : NM", "Prix : 10 – 50 €"), then "Tout effacer" (which also clears "En stock seulement").
  - When colors are filtered, a soft halo sits behind the top of the page, with the color glow rule (D86): one color → its glow; several colors → gold; "Incolore" alone → silver; "Incolore" with colors counts only the colors ("Incolore" + "Rouge" → red). Decorative only.
- **Applying filters (D70):**
  - From 1024 px every change applies at once; the text fields ("Sous-type", "Texte de la carte", prices) apply after a short pause in typing.
  - Below 1024 px the drawer keeps its changes pending: its title says the pending state ("Filtres (3)"), the button behind it the applied one ("Filtres 2"); the footer button says what applying would give ("Voir 12 résultats", or "Aucun résultat", disabled, when nothing would match) and applies. ×, Escape and the scrim close the drawer and discard the pending changes; "Tout effacer" in the drawer clears the pending facets (not "En stock seulement"). Focus stays in the drawer while it is open and returns to "Filtres" when it closes. Growing the window to 1024 px closes the drawer and drops what was pending.
  - "En stock seulement", the chips and the sort always apply at once, drawer or not.
- **Sort (D71):** two lists: "Tri" (Pertinence, Nom, Prix, Date de sortie, Ajouté au stock) and the order (Décroissant, Croissant), the order disabled for Pertinence.
  - In-stock first always applies before the chosen sort; the note says so ("Les cartes en stock d'abord").
  - Choosing a sort picks its natural order (Nom and Prix: Croissant; Date de sortie and Ajouté au stock: Décroissant); the order list can then flip it.
  - Pertinence follows 4.1: exact name, name prefix, name words, then other fields. Prix sorts on "À partir de", or on the Cardmarket reference of a sold-out card; "Date de sortie" on the set of the displayed printing; "Ajouté au stock" on the latest stock line of the card. Ties are sorted by name.
- **Pagination:** 12 tiles per page, numbered ("‹ 1 2 3 … 11 ›", "Page 1 sur 11"; page 3 shows only from 768 px, the current page and its neighbours always show). A page change jumps to the top of the page.
- **URL:** the query, every filter, the sort, the order and the page live in the URL (`?q=ragavan&c=r&t=creature&stock=1&sort=price&dir=asc&page=2`); each change adds one history entry and the back button restores the exact state.
- **Mouse / touch:** click anywhere on the tile to open the card page.
- **Keyboard:** Tab reaches the filters, then the count, sort, "En stock seulement" and chips, then the tiles (one stop per tile) and the pagination; Enter opens. Focus rules in 4.8 (D72).
- **States:**
  - loading (first load, a new query, a filter, sort or page change): the grid and pagination are replaced by skeleton tiles with the same boxes as the real ones (`refining`), the count keeps its last figure followed by "Mise à jour…", and the header, filters, sort and chips stay usable;
  - a stock or price change made elsewhere (stock entry, stock management, another tab) updates the shown tiles at once, without skeleton;
  - empty (`empty`, D72): "Aucune carte ne correspond à « ragavan »" ("à ces filtres" without a query); with filters, "Avec ces 5 filtres, rien n'est trouvé. Retirez-en un pour élargir la recherche." ("ce filtre" for one), one button for each of the last three filters (the most specific) to remove it ("Retirer « Langue : DE »", "Retirer « En stock seulement »"), then "Tout effacer"; without filters, "Aucune carte de la boutique ne porte ce nom. Vérifiez l'orthographe ou essayez une autre forme de recherche."; then "Formes de recherche prises en charge" (a name or part of it, `foudre`, `light bolt`; a set and a name, `MH3 ragavan`; a set and a collector number, `MH3 123`; case, accents and punctuation ignored, typos not corrected);
  - error (not mocked): in place of the results, "La recherche n'a pas abouti", "Le serveur n'a pas répondu. Vos filtres sont conservés : réessayez dans un instant." and "Réessayer"; the header, filters, sort and chips stay usable.
- **Motion (D78, 4.7):** tiles rise one after the other when they replace the skeleton (first load, query, filter, sort, page) and when back or forward brings tiles that were not shown; a shown tile whose price or stock changed elsewhere is tinted, then settles, and its price rises or drops into place; the empty and error states come in with their buttons one after the other; the count figure rises or drops and "Mise à jour…" fades in; new chips and "Tout effacer" grow in; a toggle or check box pops when its state changes; "Filtres n" grows in or bumps; in the drawer, its title and "Voir N résultats" fade to their new text; a facet's content drops in when it opens and lifts out before it closes; the drawer slides in from the right with its scrim and every close plays the reverse while the focus, URL and results are already updated; a tile lifts slightly under a mouse from 768 px, and its color glow (D86) fades in under a mouse or keyboard focus, then fades out faster. Typing in a text facet never replays an entrance.
- **Open points:** facet counts depend on performance; the header keyboard order differs slightly from the card page mockup's (to unify, see the mockup follow-up); focus after a page change (4.8, 10.2).
- **Applies:** 4.1, 4.3, 4.7, 4.8, 4.9, 4.10, 5, 6, 7.

### 8.3 Card page (storefront)

- **Mockup:** `specs/mockup/tnt/card-page/consolidated/` (`in-stock`, `printing-no-stock`, `double-faced`, `sold-out-everywhere`).
- **Prototype:** `specs/prototype/tnt/` (page `/card/`) is the source of truth for the interaction behaviour of this screen; the rules below describe what it validated (D73 to D78). Its simulated stock loading, slow loading and loading error and its sample data are not part of the behaviour. "Ajouter" writes the cart of 8.5, and "Voir le panier" opens it.
- **Header search:** the header field offers the storefront suggestions (4.1, D82); a chosen row opens its card page, and "Voir tous les résultats" or Enter with no highlighted row opens the results page.
- **Goal:** pick the exact copy to reserve (condition, language, finish) of the displayed printing and add it to the cart, or move to another printing in stock.
- **Primary user:** a player who found the card and compares copies.
- **Content priority:** 1. image of the displayed printing; 2. copies in stock for that printing with price, condition, language, finish, availability, quantity and "Ajouter"; 3. other printings in stock; 4. card details.
- **URL:** one URL per printing (`/card/?id=mh2-138`); an unknown printing shows "Cette carte n'existe pas" (see "States").
- **Order (DOM and visual, every width):**
  1. Back link (D76): "Résultats pour « ragavan »" returns to the last results page of the tab with its filters, sort and page ("Toutes les cartes" when it had no query); without a previous search, it opens a search on the card name.
  2. Card image, with its caption (set name, set code and number) and a "Recto" / "Verso" control for double-faced cards.
  3. The name in the interface language (French), then the English name under it when it differs (D67); the printing line (set code, set name, collector number, treatment); the French type line and the rarity; the stock summary.
  4. The stock table "Exemplaires en stock (n)", or the no-stock or sold-out notice.
  5. "Autres versions en stock" when there is something to show.
  6. "Détails de la carte".
- **Layout:**
  - Below 768 px: one column, image capped and centred; each stock line is a card on three rows (badges and price; availability; stepper and a full-width "Ajouter").
  - From 768 px: the image column (sticky) next to the content; the rail is full width under the top block.
  - From 1280 px: a stock line fits on one row.
- **Stock summary (D74):** "En stock · 13 exemplaires" (the available copies of this printing), "Plus que 1", "Épuisé pour cette version" when other printings are in stock, else "Épuisé".
- **Stock table (D73):**
  - One line per stock line of the displayed printing that has available copies; copies held by orders are never offered (4.3).
  - Sorted by finish (Normal, Foil, Etched), then condition (best first), then language (FR first, then alphabetical), then price.
  - Each line: the condition badge (a button that opens its description, 8.8), the language, the finish written, the price, the availability ("3 disponibles", "Plus que 1"), a quantity stepper and "Ajouter".
  - The stepper starts at 1 and is capped at the available quantity minus the copies of that line already in the cart ("Plus que 1" locks it at 1). Copies already in the cart are named under the line: "Déjà 2 dans votre panier · Voir le panier". When they are all in the cart, the stepper shows 0, "Ajouter" is disabled and the line says "Tous les exemplaires disponibles sont dans votre panier · Voir le panier".
  - "Ajouter" adds the chosen quantity to the cart line of that stock line (merged when it exists) and shows a non-blocking confirmation that names the copy, "Ajouté au panier : 2 × NM, FR, Foil", with "Voir le panier"; the cart badge updates at once (3). The stepper goes back to 1 and focus stays on "Ajouter". The cart does not hold stock: only an order does (8.5).
  - Lines are not selectable: nothing on a line changes the image (D27).
- **"Autres versions en stock" (D74):**
  - A horizontal rail, "Autres versions en stock (n)", of the other printings with available copies (the displayed one is excluded), the most recent set first: one card per printing with image, set code and number, treatment, "À partir de" price (no finish) and stock ("En stock · 2", "Plus que 1"); the whole card is a link to that printing. It scrolls sideways at every width.
  - When only the displayed printing is in stock, the content column says it in one line under the stock table: "Autres versions en stock", "Cette carte n'a pas d'autre version en stock."
  - When nothing is in stock at all, there is no rail.
  - A click on a rail card shows that printing without a full reload: the URL changes (one history entry), the page jumps to the top and focus moves to the card title; back and forward move between the printings seen. A modified click (new tab) follows the link.
- **"Détails de la carte":** for each face ("Face avant — Fable of the Mirror-Breaker", "Face arrière — Reflection of Kiki-Jiki" on a double-faced card): "Type", "Coût de mana" with the mana value ("{2}{R} (valeur de mana 3)", "Aucun (valeur de mana 0)"), "Texte" and "Force / Endurance" when there is one; then "Extension" ("Modern Horizons 2 (MH2)"), "Numéro" ("138 / 303"), "Rareté" and "Légalités" by format (Modern, Legacy, Vintage, Commander, Pioneer: "Autorisée", "Bannie" or "Non légale").
- **Double-faced card (`double-faced`):** "Recto" / "Verso" switches the image; the face shown stays when the stock updates.
- **Colour glow (D77, D86):** the card's color sets the same soft page halo as the color filter of the search results and a halo around the image, with the color glow rule (one color → its glow; several colors → gold; colorless → silver). Decorative only; the mockup has none.
- **Removed by the mockups:** the printing gallery, the Cardmarket reference price, the foil effect on the image and the selection of a stock line (D27).
- **Mouse / touch:** one click on a rail card opens that printing; "Ajouter" adds as above.
- **Keyboard:** each stock line's condition badge, stepper and "Ajouter" reachable in order; the rail is a list of links. Focus rules in 4.8.
- **States:**
  - stock loading (not mocked): the stock summary and the stock table show skeletons with the same boxes as the real lines (three lines); the image, the title and the card details render at once;
  - printing with no stock (`printing-no-stock`): "Aucun exemplaire de cette version en stock", "PMH2 #138s n'est pas disponible pour le moment. 2 autres versions de <nom> sont en stock, vous pouvez réserver l'une d'elles." ("1 autre version … est en stock, vous pouvez la réserver"), and the rail;
  - nothing in stock (`sold-out-everywhere`): "Épuisé dans toutes les versions", "Aucun exemplaire de <nom> n'est disponible pour le moment, quelle que soit la version. Les arrivages sont ajoutés au fil de la semaine.", with "Voir les arrivages" and "Chercher une autre carte" (which focuses the header search bar), no rail;
  - double-faced card (`double-faced`): "Recto" / "Verso" control, details list both faces;
  - error on stock (not mocked): "Le stock n'a pas pu se charger", "Les exemplaires de cette version n'ont pas pu être récupérés. Les détails de la carte restent disponibles plus bas." and "Réessayer"; the details remain;
  - unknown printing: "Cette carte n'existe pas", "Le lien est peut-être incomplet. Cherchez la carte par son nom ou par son set et son numéro." and "Voir toutes les cartes";
  - a stock or price change made elsewhere (stock entry, stock management, another tab) updates the summary, the lines and the rail at once, without skeleton; a line that loses its last available copy leaves the table.
- **Motion (D78, 4.7):** the stock lines rise one after the other when they replace the skeleton, a new line arrives the same way, and a line whose quantity or price changed elsewhere is tinted, then settles, with its price moving into place; the summary fades to its new text; a notice (no stock, sold out, error) comes in; the stepper value rises (+) or drops (−); "Ajouter" pops on success with the cart badge bump; "Déjà n dans votre panier" slides in, then fades to its new text; moving to another printing brings the image, the content and the sections below in one after the other; the rail cards slide in from the right when the rail appears, a printing newly in stock grows in, and a rail card lifts slightly under a mouse from 768 px; "Recto" / "Verso" turns the face in (half flip). The condition description follows 8.8.
- **Open points:** what "Ajouter" does when the available quantity changed since the page was shown (the prototype always succeeds); whether moving to another printing shows a stock skeleton (the prototype shows its stock at once); the English name under the title is a proposal with no mockup anchor (10.2).
- **Applies:** 4.3, 4.7, 4.8, 4.10, 5, 6, 7, 8.8.

### 8.4 Stock arrivals (storefront)

- **Goal:** see what the shop added recently, back to the very first entry.
- **Primary user:** regular customers checking for new cards.
- **Content priority:** 1. arrivals grouped by day, newest first, with a count per day ("2 décembre 2026 · 148 cartes"); 2. each arrival with image, name, printing, finish, condition, language, price and current availability; 3. filters.
- **Layout:** the arrival tile of the home page (8.1, D84) and the filter model of search results (8.2), plus a date range filter. Pagination is cursor-based ("Plus anciens" / "Plus récents") and stays in the URL, so deep history stays fast and shareable.
- **Arrival (D84, from the home preview):** an arrival is one stock line, dated by its date added: the tile shows that line's condition, language, finish, price and available copies, and opens the card page on its printing. The home page previews the arrivals of today and yesterday that still have available copies, newest first ("Arrivé aujourd'hui", "Arrivé hier"), and links here with "Voir tous les arrivages".
- **Behavior:** an arrival that has since sold out stays in the history, marked "Épuisé" (it leaves only the home preview). An add undone during the entry session disappears from the arrivals. Copies added later to an existing stock line keep the line's date added (open point in 10.2).
- **Prototype:** not built: "Arrivages" and "Voir tous les arrivages" lead to the site map.
- **States:** skeleton day groups; empty for a filter: message and filter removal; error: retry.
- **Applies:** 4.3, 4.9, 5, 7.

### 8.5 Cart and reservation (storefront)

- **Mockup:** `specs/mockup/tnt/cart/consolidated/` (`cart`, `inline-sign-in`, `summary`, `stock-conflict`, `empty`, `confirmation`).
- **Prototype:** `specs/prototype/tnt/` (page `/cart/`) is the source of truth for the interaction behaviour of this screen; the rules below describe what it validated (D87 to D92). Its simulated latency and slow loading, its faked sign-in (any e-mail and password sign in), its stock conflict, confirmation error and wrong-credentials switches, its sample cart and its sign-out (only in the prototype panel) are not part of the behaviour.
- **Goal:** turn a cart into a reservation in as few steps as possible.
- **Primary user:** a customer ready to reserve. A customer account is required to reserve; the cart works without being signed in (D13).
- **Content priority:** 1. cart lines; 2. total and "Réserver"; 3. reminder "Paiement et retrait en boutique, pas de paiement en ligne."
- **Steps and URL (D87):**
  - One URL with the steps in place: `/cart/` (cart), `/cart/?step=sign-in` (sign-in), `/cart/?step=summary` (summary), `/cart/?order=<number>` (confirmation, which can be reloaded). Moving between steps adds one history entry; back and forward work.
  - The steps "Panier (n) › Connexion › Récapitulatif" sit under the title of the cart, sign-in and summary steps (the cart step included, as frozen in `cart.html`; the mockup README said they were absent there), with the current step marked (`aria-current="step"`). A step already passed shows a check mark; "Panier (n)" is then a link back to the cart. A signed-in customer skips "Connexion": "Réserver" leads straight to the summary and "Connexion" shows as done, without a link.
  - A visitor who opens the summary gets the sign-in; a signed-in customer who opens the sign-in gets the summary; the sign-in or summary of an empty cart sends back to the cart; an unknown order number shows the cart.
  - Signing in and confirming replace the current history entry, so back never returns to a step that no longer applies (the sign-in after signing in, the summary of an order already confirmed).
  - Every step change jumps to the top of the page and moves focus to the step's title.
- **Cart step (`cart`, D88):**
  - "Continuer mes achats" (back link to the last results page of the tab, else the home page), the title "Panier (n)", the steps, then "Votre panier (n)": the lines, the reminder, and the summary with "Réserver".
  - A cart line: thumbnail and name (in French, D67), both links to the card page on that printing (the thumbnail is not a second tab stop); the printing (set code and number); the condition, language and finish badges (finish always written, 4.3); the unit price ("61,00 € l'unité"); the availability ("Plus que 1", "4 disponibles", 4.3); a quantity stepper; "Retirer"; the line total.
  - Availability is the line's available copies (stock minus copies held by orders): the cart holds no stock (D73). The stepper is capped at it ("+" disabled at the maximum, named "Ajouter un exemplaire (maximum 3)"; "−" disabled at 1). A change of quantity updates the line total, the count and the total at once.
  - "Retirer" takes the line out of the cart at once (no confirmation) and replaces it in place with "<name> · MH2 #138, NM, FR, Foil — Retiré · Annuler" (announced); focus moves to "Annuler". "Annuler" puts the line back at its place with its quantity and moves focus to its "Retirer". Removed rows stay until the customer leaves the cart step. With only removed rows left, "Réserver" is disabled; with nothing left, the empty cart shows.
  - A stock or price change made elsewhere (stock entry, stock management, another customer's order, another tab) updates the availability, the price and the totals of the lines at once, without skeleton; the stepper follows the new cap. The quantities are checked against the stock only at confirmation (see "Stock conflict").
- **Summary block:** "Récapitulatif", "Sous-total (n lignes)", "Retrait : En boutique, sans frais", "Total · n cartes", then "Réserver" (cart step) or "Confirmer la réservation" (summary step), always the last focusable element of the page.
  - Below 1024 px it is a sticky bottom bar (total on the left, primary action filling the rest, safe areas honoured).
  - From 1024 px it is a sticky panel on the right of the lines.
- **Sign-in step (`inline-sign-in`, 8.14, D89):** "Continuer mes achats", the title "Se connecter pour réserver", the steps, then the sign-in block (8.14) with a recap of the cart beside it (below on mobile): "Votre panier (n)" with "Modifier" (back to the cart), one compact row per line (thumbnail, name, "MH2 #138 · NM · FR · Foil · × 2", line total) and "Total · n cartes". The block says "Votre panier de n lignes est conservé pendant la connexion." Signing in (or creating the account) leads straight to the summary with the cart intact, merged with the account's previous cart (8.14, D90).
- **Summary step (`summary`):** "Retour au panier", the title "Récapitulatif de la réservation", the steps, then:
  - right after the sign-in only, the merge notice when the merge brought or changed something (8.14, D90);
  - the lines read-only, "Vos cartes (n)": the cart line without stepper and "Retirer" ("Quantité 2"), with its availability;
  - the pickup block "Retrait en boutique": the reminder, "Adresse" (shop name and address), "Réservation au nom de" (the customer's first and last name) and "Horaires" (the opening hours table);
  - the summary block with "Confirmer la réservation". While the confirmation runs, the button shows a spinner and "Confirmation…", stays focusable (`aria-disabled`) and ignores clicks.
- **Stock conflict (`stock-conflict`, D91):** the stock is checked line by line when the customer confirms; the reservation is never refused as a whole (D14).
  - A line with no available copy left is removed from the cart and stays on screen dimmed, with quantity 0, its total struck and the flag "N'est plus disponible · retirée de la réservation".
  - A line with fewer copies than asked is reduced to what is left, flagged "Plus que 1 disponible · quantité ramenée de 2 à 1" ("Plus que n disponibles" in the plural).
  - Each flag carries an icon, a color and its sentence. The alert above the lines ("Le stock a changé : 2 lignes ont été ajustées.", "Votre réservation n'est pas encore confirmée. Vérifiez les lignes signalées, puis confirmez à nouveau.") takes focus. The count, the totals and the cart itself (header badge included) follow the adjustment, and the customer confirms again.
  - When no line is left, the alert says "Plus aucune carte de votre panier n'est disponible." and "Confirmer la réservation" is disabled.
- **Confirmation error (not mocked, D91):** a danger banner "La réservation n'a pas abouti.", "Votre panier est intact et rien n'a été réservé. Réessayez dans un instant." with "Réessayer" takes focus; the cart is unchanged and nothing is held.
- **Confirming (D92):** creates an order "Reçue" of the signed-in customer, with its short number (A4), one order line per cart line (the stock line, its printing, condition, language and finish, the quantity, and the unit price at that moment) and the timestamp of its status. The order holds its copies at once:
  - every storefront figure drops (results, card page, home arrivals, suggestions; a printing whose last copy is held reads "Épuisé", a line with no copy left leaves the home arrivals), 4.3;
  - stock management shows the copies as reserved by that order number (row, stock sheet, line history note; 8.10), and the back-office "Commandes" count grows;
  - the cart and the account's saved cart are emptied, so the header badge disappears;
  - the page shows the confirmation (8.6).
- **Keyboard:** standard order; the primary action is the last element of the page; focus rules in 4.8.
- **States:**
  - empty cart (`empty`): "Panier", "Votre panier est vide", "Cherchez une carte ou parcourez les derniers arrivages pour la réserver en ligne et la retirer en boutique.", "Rechercher une carte" (focuses the header search bar; a modified click opens the results page) and "Voir les derniers arrivages" (8.4); no badge in the header;
  - loading (not mocked): the lines show skeleton rows (as many as the cart holds, three at most) and the summary block skeleton figures, announced busy; the title, the steps and the frame render at once;
  - stock conflict and confirmation error: see above.
- **Motion (D78, 4.7):** a step change brings the blocks of the page in one after the other; the lines rise one after the other when they replace the skeleton; a line back from "Annuler" rises in and "Retiré · Annuler" fades in where the line was; the stepper value rises (+) or drops (−) and the line total and the total follow, "Total · n cartes" fades to its new text; a line whose stock or price changed elsewhere is tinted, then settles; the merge, conflict and error banners drop in, the conflict flags grow in and the reduced quantity drops into place; the header badge bumps when a line comes back. The sign-in block follows 8.14.
- **Open points:** how long a cart and an account's saved cart are kept, what a price change between the cart and the confirmation shows, and the merge rules (10.2).
- **Applies:** 4.3, 4.6, 4.7, 4.8, 5, 6, 7, 8.14.

### 8.6 Order confirmation and my orders (storefront)

- **Mockup:** confirmation only, `specs/mockup/tnt/cart/consolidated/confirmation.html`. "Mes commandes" is not mocked.
- **Prototype:** `specs/prototype/tnt/` (page `/cart/?order=<number>`) is the source of truth for the behaviour of the confirmation (D92). "Mes commandes" is not built: its link leads to the site map. The prototype sends no e-mail.
- **Goal:** give the customer the order number and let them follow the order until pickup.
- **Confirmation** (last step of the cart flow, 8.5, D28, D92):
  - At `/cart/?order=<number>`, so a reload shows it again; it replaces the summary in the history, so back does not return to the summary of an order already confirmed. Focus moves to its title.
  - "Réservation confirmée"; a check mark; "Votre numéro de commande" with the short number in large type ("4F7K", format to decide, A4); "À retirer et payer en boutique"; "Présentez ce numéro au comptoir. Pour annuler, contactez la boutique au <phone>." (the shop's phone number); "Mes commandes" (primary) and "Continuer mes achats" (the last results page of the tab, else the home page).
  - "Votre commande (n)": the ordered lines read-only (thumbnail, name, printing, badges, unit price at the time of the order, quantity, line total) with "Total · n cartes"; then the pickup block (address, "Réservation au nom de", opening hours).
  - The cart is empty afterwards, so the header shows no cart badge; the copies are held by the order (8.5).
  - Motion (4.7): the blocks come in one after the other, the check mark pops and the order number grows in.
- **My orders** (not prototyped): list with number, date, number of cards, total and status. Order detail: lines (with finish, condition, language), total, and a status timeline: "Reçue", "Prête à retirer", "Retirée" (labels to confirm, A5). Every status change is recorded with its time, so the timeline can date each step: the back-office shows that history in order preparation (8.12, D97, D98).
- **Statuses** (set by the shop in order preparation, 8.12, D97): "Reçue" from the confirmation; "Prête à retirer" once staff mark the order prepared (the copies stay held); "Retirée" once the customer has picked up and paid at the counter (the copies leave the stock and a sale is recorded); "Annulée" when the shop cancels it (the copies are on sale again). A line that staff cannot find is removed from the order ("Manquante", D96), so the order lines and the total the customer sees can shrink after the confirmation (notification open, A6).
- **Cancellation:** only the shop can cancel an order, while it is "Reçue" or "Prête à retirer". The order page says "Pour annuler, contactez la boutique" with the shop's contact details. A cancelled order shows "Annulée" in the timeline.
- **Orders not picked up:** an order has no lifetime and never expires on its own; there is no configurable lifetime. Staff cancel an order that is not picked up by hand from order preparation (8.12: "Annuler la commande" stays available on an order "Prête à retirer"), which releases the held copies. The customer sees no pickup deadline.
- **States:** no orders: message and link to search; error: retry.
- **Open points:** notifications (A6), including a line removed as missing; what the customer sees of a missing line (10.2).
- **Applies:** 4.3, 5.

### 8.8 Condition guide (storefront)

- **Goal:** let customers understand what each condition means before they reserve.
- **Content:** the seven conditions in order (MT, NM, EX, GD, LP, PL, PO), each with its name, a short description following Cardmarket's grading, and photo examples once the shop provides them (A7).
- **Mockup:** condition description only, `specs/mockup/tnt/card-page/consolidated/in-stock.html` (open on the first stock line). The guide page is not mocked.
- **Prototype:** the condition description of the card page (`/card/`) is the source of truth for its behaviour (D75). The guide page is not built: its links lead to the site map. The prototype's descriptions are sample text.
- **Entry points:**
  - On the card page, every condition badge is a button ("NM, Near Mint : voir la description") that opens its description: the badge and full name ("NM Near Mint"), a short description, the link "Comprendre les états des cartes" to this page, and a close button ("Fermer la description").
  - In the footer (3), the seven badges and the same link.
  - Elsewhere, the full name is available on hover or focus.
- **Condition description on the card page (D75):**
  - The description is a popover under the badge from 1024 px and a bottom sheet below. It is a non-modal dialog: it does not trap focus and leaves the page readable.
  - One description is open at a time: opening another badge's description closes the first one.
  - The badge toggles it; the close button, Escape and a click outside close it, and focus returns to the badge.
  - On opening, the bottom sheet moves focus to its close button; the popover leaves focus on the badge, so Tab continues along the stock line.
  - It closes by itself when its stock line leaves the table (sold elsewhere) or when another printing is shown.
  - Motion (D78): the popover grows from its badge, the bottom sheet rises from the bottom; closing plays the reverse with focus already back on the badge; switching to another badge plays both.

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
  - Behind the card, a glow in the card's colour, with the colours and the rule of the colour glow of the search results mockup: a single-colour card gets the glow of its colour; a multicolour card gets a gold glow and a colourless card a silver one (D44, D86).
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
- **Prototype:** `specs/prototype/tnt/` (pages "Stock", `/admin/stock/`, and "Journal", `/admin/stock/journal/`) is the source of truth for the interaction behaviour of these two screens; the rules below describe what it validated (D54 to D65). Its simulated slow loading and loading error, its sample data and its per-tab undo stack are not part of the behaviour. The command palette is not built in the prototype (4.4). Reserved copies come from the orders: a reservation confirmed in the storefront (8.5) shows at once as copies reserved by its order number. Order preparation changes them at once too (8.12): an order "Prête à retirer" keeps its copies reserved; a cancelled order releases them (fewer reserved, more available); a collected order and a line marked missing take their copies out of the stock line (fewer copies, fewer reserved, the available figure unchanged), and a line left without any copy leaves the table, as with D59. These are order events: they are recorded in the audit log as order entries and do not appear in the "Journal" or the line history (D54; open point in 10.2).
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

- **Mockup:** none, and no mockup anchor. The prototype reuses the stock management classes (search box, table, pager, states, skeleton; `specs/mockup/tnt/stock-management/consolidated/`) and adds only the status tabs, the order number link and the status chips.
- **Prototype:** `specs/prototype/tnt/` (page `/admin/orders/`, list view) is the source of truth for the interaction behaviour of this screen; the rules below describe what it validated (D93, D94). Its simulated slow loading and loading error, its sample orders and its "new customer order" mock are not part of the behaviour. The command palette is not built (4.4): an order cannot be opened from it yet.
- **Goal:** see what must be prepared or handed over, and find an order by its number or its customer.
- **Primary user:** staff, at the desk or on a phone (A11).
- **Header:** "Commandes" and "Réservations du site à préparer, à remettre au comptoir, et leur historique."
- **Status tabs (D93):** "Reçues (n)", "Prêtes (n)", "Retirées", "Annulées"; counts only on the two pending tabs. "Reçues" is the default tab. The counts follow every change at once (a new reservation, a status change in another tab).
- **Search:** "Rechercher une commande", placeholder "Numéro ou client (ex. 4F7K, Camille)". Every typed word matches the start of the order number, the start of a word of the customer's name, or the start of the e-mail; the table filters as the user types, without a suggestion list, inside the current tab.
- **Table:** a result count ("4 commandes") with the order of the rows ("Les plus anciennes d'abord" on the pending tabs, "Les plus récentes d'abord" on the closed ones), then the columns:
  - "Commande" (the number, a link to the order, so a new tab works); "Client" (first and last name, with the "Email non vérifié" badge when relevant, 8.14); "Reçue le" ("6 déc., 17 h 02"); "Âge" ("aujourd'hui", "hier", "il y a 2 j"); "Cartes"; "Total"; "Statut" (the status chip, D97).
  - Pending tabs ("Reçues", "Prêtes") are sorted oldest first (by reception); closed tabs ("Retirées", "Annulées") by their latest status change, newest first. Columns do not sort.
  - 16 orders per page, with the pager of 8.10 ("Commandes 1 à 16 sur 40", "Précédent", "Page 1 sur 3", "Suivant").
  - A click anywhere on a row opens the order (mouse shortcut); the number is the row's only keyboard stop (D61).
- **URL (D94):** the tab, the search and the page live in the URL (`/admin/orders/?tab=ready&q=camille&page=2`); typing and changing tabs replace the current history entry. Opening an order adds one (8.12), and its back link "Commandes" returns to the last list URL of the browser tab; focus then goes to that order's number when the row is shown.
- **Live updates (5):** a reservation confirmed in the storefront shows up at once in "Reçues" (tinted) and its count bumps; a row whose status or total changed elsewhere is tinted.
- **States:**
  - Loading (tab, search, page): 6 skeleton rows and "Mise à jour…" in place of the count; the tabs and the search stay usable.
  - Empty tab: "Aucune commande à préparer." with "Les réservations confirmées sur le site apparaissent ici dès leur confirmation." ("Aucune commande prête à retirer.", "Aucune commande retirée.", "Aucune commande annulée." on the other tabs, each with what fills it).
  - No result for a search: "Aucune commande « reçues » ne correspond à « … »."; when other tabs hold matches, "D'autres statuts en ont :" with one button per tab ("Voir 2 commandes « Prêtes »"), else "Vérifiez le numéro (4 caractères, ex. 4F7K) ou le nom du client."; then "Effacer la recherche".
  - Error: "Le chargement des commandes a échoué. Vérifiez la connexion puis réessayez ; la recherche et les onglets restent utilisables." with "Réessayer".
- **Layout:** the app shell of the data screens from 768 px (only the table scrolls, 7); below 768 px the tabs scroll sideways inside their row and the table scrolls inside its container.
- **Motion (4.7):** only what changed animates: rows not shown before rise in (tab, search outside a typing burst, page), a new order rises in tinted, a changed row is tinted, tab counts bump, the result count fades; tabs shrink while pressed. Pages jump to the top.
- **Open points:** the command palette entries for orders (4.4); whether the "Prêtes" tab shows how long an order has been ready rather than its age since reception, for orders not picked up (8.6, 8.18); how the list gets new orders in the application (10.2).
- **Applies:** 4.1, 4.4, 4.7, 4.8, 4.10, 5, 6, 7.

### 8.12 Order preparation (back-office)

- **Mockup:** `specs/mockup/tnt/order-preparation/consolidated/` (`partially-picked`, `all-picked`, `missing-line`, `trend-legend`, `card-zoom`, `print`). The statuses after "Reçue", the loading, error and unknown-number states are not mocked.
- **Prototype:** `specs/prototype/tnt/` (page `/admin/orders/?order=<number>`, and `&view=print`) is the source of truth for the interaction behaviour of this screen; the rules below describe what it validated (D94 to D99). Its simulated slow loading and loading error, its sample orders, its Cardmarket links built from the card and set names, and its per-tab undo stack are not part of the behaviour. It sends no customer notification (A6) and cannot edit the lines of an order.
- **Goal:** gather the cards of an order and move it through its statuses, up to the handover at the counter.
- **Primary user:** staff, at the desk or walking to the storage (A11).
- **Content priority:** 1. pick list; 2. progress and status action; 3. order and customer details.
- **URL (D94):** one URL with three views switched in place, one history entry each: the list (8.11), the order (`/admin/orders/?order=4F7K`, with `&sort=name` or `&sort=cond` when the sort is not the default) and its printable sheet (`&view=print`). Back and forward work, and every view can be reloaded or opened in a new tab. Opening an order moves focus to its title.
- **Header:** back link "Commandes" (the last list URL of the tab, 8.11), "Commande 4F7K" with the status chip, and a summary line ("Julien Lefèvre · reçue il y a 2 j · 3 lignes · 4 cartes · 84,18 €").
- **Pick list:**
  - Toolbar: "Liste de picking" with its lines and cards, "Trier par" ("Set puis numéro" by default, A12; "Nom", "État"), "Imprimer" and the "Tendances" legend (4.12). The sort is kept in the URL and used by the printable sheet.
  - Two groups: "À préparer (n)" and "Préparées (n)" (a group without line is not shown).
  - A line: check box (the whole line is the target), thumbnail, set code and number, name, the zoom button (4.13), condition, language and finish badges, the price trend with its "Cardmarket" link (4.12, D99), the quantity ("×2"), and "Marquer comme manquante" on lines not yet checked.
  - Checking a line, by a click anywhere on it or the check box, moves it to "Préparées" (unchecking moves it back); its thumbnail dims; the check mark and the group carry the state, not color alone. It is saved at once and shown in other open tabs; it needs no undo (D95). A checked line has no "Marquer comme manquante": uncheck it first.
- **Progress and status action ("Reçue", D95):**
  - "Avancement", "n / N lignes préparées" with a meter and a hint ("Cochez les 2 lignes restantes, puis marquez la commande prête à retirer.", "Cochez la ligne restante, …"; with every line checked, "Le client pourra retirer sa commande et la régler en boutique.").
  - "Marquer prête à retirer" is always visible and always the primary action, whatever the progress (D30): it never blocks. When lines are not checked, the toast says how many ("1 ligne n'était pas cochée.").
  - When every line is checked, the notice "Toutes les lignes sont préparées. Vous pouvez marquer la commande prête à retirer." shows above the list (`all-picked`).
  - Below 1024 px this panel is a sticky bottom bar; from 1024 px it tops the right column.
- **Missing line** (`missing-line`, D96, decided with the product owner on 2026-12-14):
  - "Marquer comme manquante" (lines not checked, order "Reçue" only) applies at once: the line leaves the order, its copies leave the stock (the copies cannot be found), and the reservation on them drops. The stock line loses those copies, and leaves stock management when it has none left (8.10); the storefront availability does not change, since those copies were already held.
  - The totals follow ("Total 50,28 € au lieu de 84,18 €"), the details add a "Manquante" row ("Ragavan, Nimble Pilferer · MH2 #138 · Normal · ×1 · retirée de la commande, stock ajusté"); the line is left out of the printable sheet.
  - The toast says "Manquante : … retirée de la commande. Stock ajusté." with "Annuler" (`Ctrl Z`) for 10 seconds; undo brings back the line, the stock and the reservation.
  - When every line is missing, the list says "Aucune carte à préparer. Toutes les lignes ont été marquées manquantes : annulez la commande et prévenez le client." and the hint "Toutes les lignes sont manquantes : annulez la commande."; "Marquer prête à retirer" stays available (D30).
- **Ready for pickup ("Prête à retirer", D97, not mocked):** the pick list stays visible read-only under "Commande prête à retirer : la liste ne se modifie plus." (one group, "Lignes"); the copies stay held. The panel becomes "Au comptoir": "Prête depuis le 9 déc., 18 h 05 · Léa Martin", "Encaissez 84,18 € au comptoir, remettez les 4 cartes, puis marquez la commande retirée." and the primary "Marquer retirée". "Annuler la commande" stays available, for orders not picked up (8.6).
- **Collected ("Retirée", D97, not mocked):** "Marquer retirée" records the handover and one sale (the order total, the member, the time; the revenue of 8.18). The held copies leave the stock for good (a stock line left without copy leaves stock management, 8.10); the storefront availability does not change. The page is read-only ("Commande retirée : lecture seule."); the panel says "Retirée le … · member" and "Vente enregistrée : 84,18 €"; "Paiement" reads "Réglée au retrait".
- **Cancelled ("Annulée", D97, not mocked):** "Annuler la commande" (orders "Reçue" or "Prête à retirer") applies at once, without confirmation: the held copies are on sale again at once (storefront availabilities, home arrivals, suggestions, cart lines, and fewer reserved copies in stock management, 8.10), and the "Commandes" count follows (3). The page is read-only ("Commande annulée : lecture seule, les cartes ont été libérées."); the panel says "Annulée le … · member" and "Les cartes réservées ont été remises en vente."; "Paiement" reads "Aucun paiement". A collected or cancelled order has no cancel zone. Cancelling is also how orders not picked up are closed (8.6, 8.18).
- **Status changes (D98):** every status change and the cancellation apply at once, with the undo toast of 4.6 ("Commande 4F7K prête à retirer.", "Commande 4F7K retirée · vente de 84,18 € enregistrée.", "Commande 4F7K annulée · 4 cartes remises en vente.") and `Ctrl+Z`; no confirmation dialog. The status chip and the panel change in place and focus moves to the order title, so a double click cannot chain "prête" then "retirée". Each change adds a line to the order's history (status, time, member) and an order entry to the audit log, which stays out of the "Journal" (D54). Status names and chips (A5): "Reçue", "Prête à retirer", "Retirée", "Annulée", each a chip with its word, never color alone.
- **Details** ("Commande et client"): "Client", "E-mail" with the "Email non vérifié" badge when relevant (8.14), "Reçue le" ("8 déc. 2026, 19 h 12 · il y a 2 j"), "Contenu" ("3 lignes · 4 cartes"), the "Manquante" rows, "Total", "Paiement" ("À régler en boutique, au retrait" while pending), "Historique" (one row per status change with its time and member, "site" for the reservation: the timeline 8.6 asks for on the customer side), then, while the order is pending, "Annuler la commande" with the note "Libère les cartes réservées. Vous pourrez annuler l'annulation pendant 10 secondes."
- **Printable version** (`print`, D99): a compact A4 portrait sheet holding about 40 card lines per page: "TNT · Liste de préparation", "Imprimée le 10 décembre 2026, 14 h 30 · member", the order number next to "Commande", the customer (and "Email non vérifié"), "Reçue le", "Contenu", "À régler au retrait"; then the lines in the sort chosen on the order, with "Pris" and "Manq." boxes, set and number, name, condition / language / finish, quantity; missing lines are left out; the foot says the sort ("Triée par set puis numéro.") and how to use the boxes. No price trend and no link. Lines never split across pages. On screen: "Retour à la commande" and "Imprimer" (the browser's print dialog).
- **Layout:** below 768 px, one column, each line on two rows with a 44 px "Marquer comme manquante"; from 768 px, one row per line; from 1024 px, two columns (the list, then a right column with the progress panel and the details, sticky when the window is tall enough). The page scrolls (7).
- **States (not mocked):**
  - Loading: the header, then skeleton pick lines and panels.
  - Error: "La commande n'a pas pu être chargée. Rien n'a été modifié. Réessayez, ou revenez à la liste des commandes." with "Réessayer".
  - Unknown number: "Aucune commande ZZZZ. Vérifiez le numéro (4 caractères, sans 0, O, 1 ni I) ou cherchez par nom de client." with "Voir les commandes".
  - Read-only orders: see "Prête à retirer", "Retirée" and "Annulée" above.
- **Shortcuts:** `Ctrl+Z` (undo, outside text fields), Escape (closes the card zoom, then the legend). The "Raccourcis" panel is not built in the prototype (3).
- **Motion (4.7):** the blocks come in one after the other when a view opens (list, order, sheet, or after the skeleton); a checked line arrives in "Préparées" from above, an unchecked one in "À préparer" from below, and its box pops; "n / N" rises or drops and the meter fill grows from its old width; the "all prepared" notice drops in. A missing line slides out to the right while the others close the gap at once; the total bumps, the summary fades, the "Manquante" row drops in. A status change grows the chip in and brings the panel in. The toast rises, pops when replaced and slides down when it times out. The zoom and the legend follow 4.12 and 4.13. Buttons and the check box shrink slightly while pressed. Off under `prefers-reduced-motion`.
- **Open points:** customer notification when a line is missing, the order is ready or cancelled (A6); a missing line takes the whole line (no partial quantity), and its stock change is not in the "Journal"; the reason of a cancellation; at 320 px "Marquer comme manquante" overflows the list in the mockup (10.2).
- **Applies:** 4.3, 4.6, 4.7, 4.8, 4.12, 4.13, 5, 6, 7.

### 8.13 Pricing rules (back-office)

- **Goal:** adjust how sale prices are computed from the Cardmarket reference.
- **Primary user:** an admin. Staff without the `admin` role do not see this screen (constitution IV).
- **Content:** coefficient on the trend price, floor price, discounts by condition, discounts by language; last price update date.
- **Behavior:** a live preview shows the effect on example cards ("Ragavan · NM · FR · trend 41,20 € → 45,32 €") and the impact before saving ("2 314 lignes changent de prix, 18 lignes au prix manuel ne changent pas"). Saving applies at once and can be reverted to the previous rules. Each saved version of the rules keeps its author and date; this version history is what traces rule changes, outside the audit log.
- **States:** loading, error with retry; invalid values explained next to the field.
- **Applies:** 4.3, 4.6.

### 8.14 Sign in and sign up (storefront)

- **Mockup:** inline sign-in only, `specs/mockup/tnt/cart/consolidated/inline-sign-in.html` ("Se connecter" tab). The "Créer un compte" tab, the field errors and the submitting state are not mocked.
- **Prototype:** the inline block of the cart (`specs/prototype/tnt/`, `/cart/?step=sign-in`) is the source of truth for its behaviour (D89, D90). The "Se connecter" page, the password reset and the e-mail verification are not built ("Mot de passe oublié ?" and "Compte" lead to the site map). Its sign-in is faked (any e-mail and password sign in, the fields are prefilled like a browser autofill), its sign-out exists only in the prototype panel, and no e-mail is sent.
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

- **Tabs:** the ARIA tabs pattern ("Accès au compte"); each tab holds its own form. Switching tabs keeps what was typed in the shared fields (e-mail, password).
- **Sign in:** "Adresse e-mail", "Mot de passe" with a show/hide control ("Afficher le mot de passe" / "Masquer le mot de passe", a pressed state), "Mot de passe oublié ?" (8.15), primary button "Se connecter et réserver" in the reservation flow. Outside the reservation flow the button reads "Se connecter" and returns to the page the customer came from.
- **Sign up (D89):** "Prénom et nom" (one field, with the hint "Affiché au comptoir lors du retrait."; shown to staff at pickup and in the orders list), "Adresse e-mail", "Mot de passe" with the rule "8 caractères minimum." under the field before typing; no composition rules. No phone number. Primary button "Créer mon compte et réserver" in the reservation flow. The account is created and signed in at once.
- **Field errors (D89):** checked on submit, one at a time, in form order: "Saisissez votre prénom et votre nom.", "Saisissez votre adresse e-mail.", "Adresse e-mail incomplète, par exemple nom@exemple.fr.", "Saisissez votre mot de passe.", "Le mot de passe doit contenir au moins 8 caractères." The message sits under its field with an alert icon (`aria-invalid`, `aria-describedby`), focus moves to the field and the message shakes once.
- **Email verification (not blocking):** after sign-up, a verification link is sent. The customer can reserve straight away. Until the link is used, "Mon compte" shows "Adresse non vérifiée · Renvoyer le lien", and staff see an "Email non vérifié" badge on the customer's orders (8.11, 8.12).
- **Cart merge (D90, amends the earlier wording of this section):** an account keeps the cart its customer left while signed in. On sign-in, the lines of that previous cart join the cart of the browser:
  - a line on the same stock line adds its quantity to the existing one; another line is added at the end;
  - every quantity is then capped at the available copies; a previous line with no available copy is not added (and a line of the browser cart left without any copy is removed);
  - the account's saved cart is then cleared, and the cart belongs to the account. A new account has nothing to merge.
  - The summary shows the notice right after the sign-in only, when the merge brought or changed something: "2 cartes de votre panier précédent ont été ajoutées." (the copies added; "1 carte … a été ajoutée."), or "Votre panier précédent a été réuni avec celui-ci." when nothing was added, then one line per change ("Ragavan, chapardeur agile : quantité ramenée à 2.", "Foudre : n'est plus disponible, non ajoutée.", names in French, D67).
- **Sign-out (not prototyped beyond a test control):** the prototype's test sign-out puts the cart back on the account and leaves the visitor an empty cart, so the merge can be tried again; the real behaviour is open (10.2).
- **Keyboard:** standard form order; Enter submits; the tabs follow the ARIA tabs pattern (arrows between tabs).
- **States (D89):**
  - submitting: a spinner inside the button and "Connexion…" or "Création du compte…"; the button stays focusable (`aria-disabled`, focus is not lost) and ignores clicks; the fields keep their values;
  - wrong credentials: one generic danger banner at the top of the form, "Email ou mot de passe incorrect" and "Vérifiez l'adresse et le mot de passe, puis réessayez.", that never says which field is wrong; it takes focus and shakes once; the fields keep their values;
  - email already used at sign-up: "Un compte existe déjà avec cet email" under the e-mail field, with "Se connecter", which switches to the sign-in tab with the e-mail kept;
  - server error (not prototyped): message and "Réessayer", the typed email kept.
- **Motion (4.7):** the selected tab pops and its panel comes in; the show/hide control pops; a field error or the banner shakes once; the spinner turns inside the button (it stops under `prefers-reduced-motion`; the label still says the state).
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
| D9  | Suggestions show the matched name and the interface-language name, a thumbnail, stock as text, the lowest price and a direct suggestion for `set + number`. Amended after mockups: name rows also show the number of printings ("47 versions"); the `set + number` row says "Cette version". Amended by D79 (rows, names, collector numbers by their start). |
| D10 | A chosen suggestion opens the card page; Enter alone opens results; `/` focuses search; the highlighted suggestion is prefetched. Amended after mockups: no row is highlighted until an arrow key or a mouse hover; Enter with no highlighted row opens results, Enter on a highlighted row opens that row's destination (4.1). Amended by D80 (arrows, mouse highlight, Enter on the results page). |
| D11 | Result tiles show the lowest price, available finishes and a compact printing picker with in-place preview. Amended after mockups: tiles have no printing picker, no quick add and no finish badges; they show "À partir de", "Version en stock" / "Plus que 1" / "Épuisé" and "+ N autres versions", and the whole tile opens the card page (8.2). |
| D12 | Withdrawn: "Paste a list" is out of the MVP (section 9.2). The number is kept so that later decisions keep theirs.                                          |
| D13 | A customer account is required to reserve; the cart works without one and survives sign-in.                                                                 |
| D14 | Stock conflicts at reservation are adjusted line by line, never as a whole-order failure.                                                                   |
| D15 | Customers cannot cancel an order; only the shop can.                                                                                                        |
| D16 | Condition badges explain themselves; a condition guide page exists.                                                                                         |
| D17 | The pick list is checkable, has a "Manquante" action and a printable version. Refined by D95 (picking) and extended by D96 (what a missing line does to the order and the stock). |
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
| D30 | "Marquer prête à retirer" is always the primary action of order preparation, whatever the progress. Refined by D95 (its toast says how many lines were not checked). |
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
| D44 | Stock entry stage glow: the glow behind the selected card takes the card's colour with the search results rule (one colour → its glow; several colours or colourless → none), replacing the fixed garnet glow of the mockup. Why: the same visual language as the storefront, and the card's colour helps recognise it. Amended by D86 (multicolour → gold, colourless → silver). |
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
| D66 | Storefront frame: the header follows the DOM order of the `search-results` mockup (menu, logo, search, "Arrivages", "Compte", "Panier"); the search field shows the current query, has one clear button shown only with text, and on the results page refines in place (filters and sort kept, back to page 1); the cart badge counts lines, follows the cart on every page at once and bumps when it grows; header and footer never re-render under the user (the field keeps its text and focus). Why: the search stays where the customer left it while they refine, and the cart confirms an add wherever they are. Extended by D85 (clearing the field removes the query). |
| D67 | Storefront names: tiles, the card page title and the rail use the name in the interface language (French); the card page adds the English name under the title when it differs. Why: the interface language rule of 4.1 (the mockups show English names only because their sample data had none in French), while the English name, the one most players know, stays visible where the card is identified. |
| D68 | Displayed printing of a result tile: the cheapest printing in stock, counting only copies that pass the finish, language and condition filters, else the most recent printing; a set filter or a set code in the query restricts it to that set. A sold-out tile shows "Réf. Cardmarket" (latest trend price, Normal first) or no price. Why: the tile shows the copy the customer is most likely to reserve, and always the one their filters asked for. |
| D69 | Search facets: values of one facet add up (OR), facets narrow each other (AND). Card facets (colors, mana value, type, subtype, card text, format) apply to the card, "Set" and "Rareté" to its printings, "Finition", "Langue" and "État" to the copies in stock (they imply in stock), "Prix" to "À partir de" (sold-out cards drop out). Subtype matches word starts in French or English, card text a part of the French rules text. The results use the collector number matching of stock entry (`MH2 13`, a bare number in every set). Why: each facet filters what it describes, so "Foil" never lists a card with no foil copy to sell. |
| D70 | Applying search filters: from 1024 px at once (text fields after a short pause); below 1024 px the drawer keeps pending changes ("Filtres (3)" pending in the drawer, "Filtres 2" applied behind it), "Voir N résultats" applies ("Aucun résultat", disabled, when nothing would match), ×, Escape and the scrim discard, focus stays in the drawer; "En stock seulement", the chips and the sort always apply at once; a facet that holds a value opens itself and is never closed by the page. Why: on a phone each change would reload the results behind the drawer, while the count on the button tells what applying will give. |
| D71 | Search sort and URL: in-stock first always applies first; each sort picks its natural order (Nom and Prix ascending, Date de sortie and Ajouté au stock descending) that the order list can flip; Pertinence follows the ranks of 4.1. The query, filters, sort, order and page live in the URL, one history entry per change; 12 tiles per page. Why: the first result of a sort is the expected one without a second choice, and every state can be shared and restored with the back button. |
| D72 | Search empty and error states: the empty state names the number of filters ("En stock seulement" counts), offers "Retirer « … »" for the last three filters, then "Tout effacer"; without filters it says the shop has no card of that name; the error state keeps the empty-state layout with an alert icon, "La recherche n'a pas abouti" and "Réessayer", and the filters stay usable. Removing a chip moves focus to the next chip; "Tout effacer" moves it to the search field. Why: the most specific filters are the likeliest culprits, and keyboard users keep their place in the chip row. |
| D73 | Card page stock table: only stock lines with available copies, sorted by finish, condition, then FR first and price; the stepper is capped at available minus the copies already in the cart; when all are in the cart it shows 0, "Ajouter" is disabled and the line says so with "Voir le panier"; after an add the stepper goes back to 1 and focus stays on "Ajouter"; the confirmation names the copy and offers "Voir le panier". The cart holds no stock. Why: a customer can never put more copies in the cart than the shop can sell, and sees at once what is already there. |
| D74 | Card page summary and other printings: the summary reads "En stock · n exemplaires", "Plus que 1", "Épuisé pour cette version" or "Épuisé"; the rail lists the other printings with available copies, the most recent set first, with its count; a rail card changes the URL without reload, jumps to the top and focuses the title, and back and forward work; when only this printing is in stock, one line says so in the content column. Why: moving between printings feels instant while each printing keeps a shareable URL, and the customer always knows whether another printing is worth a look. |
| D75 | Condition description: one open at a time; the badge toggles it; the close button, Escape and a click outside close it and return focus to the badge; the bottom sheet (below 1024 px) moves focus to its close button, the popover leaves it on the badge; no focus trap. Why: it is a help text next to a purchase, read in passing without leaving the stock line. |
| D76 | Card page back link: "Résultats pour « … »" returns to the last results page of the browser tab with its filters, sort and page; without one, it opens a search on the card name. An unknown printing shows "Cette carte n'existe pas" with "Voir toutes les cartes". Why: comparing several cards from one search is a back-and-forth that must not lose the filters. |
| D77 | Card page color glow: the card's color sets the page halo of a one-color search filter and a halo around the image, with the rule of D44 (one color, else none). A proposal: the card page mockup has none. Why: the same visual language in the storefront and stock entry, and the color helps recognise the card. Amended by D86 (multicolor → gold, colorless → silver; validated by the product owner). |
| D78 | Storefront motion follows D48 and D65 with the shared catalogue: only what changed animates (tiles and stock lines after their skeleton, changed tiles and lines tinted with their price moving, new chips, toggles, counts), every layer (drawer, facet, condition description, notices) leaves the way it came with focus already in place, "Ajouter" pops and the cart badge bumps, another printing comes in section by section, "Recto" / "Verso" turns the face; nothing animates while typing, pages jump to the top, and everything is off under `prefers-reduced-motion`. Why: the customer sees what their action changed without waiting for it. |
| D79 | Storefront suggestion rows (amends D9): at most 5 rows, then always "Voir tous les résultats pour « … »"; a name row shows the matched name, then the other of French and English when it differs (French wins a tie), matched word starts in bold, "N versions" (every printing), the available copies of all printings and "dès" (absent when sold out), and opens the card page on the printing a result tile would show; a `set code + number` gives "Cette version" rows, the exact printing first, then the numbers of that set that start with the typed digits; a bare number gives no row; no match shows "Aucune carte ne correspond à « … »" above "Voir tous les résultats". Why: every row says where it leads and what is in stock, a partial collector number still finds its printing, and the results page stays one row away even when nothing matches. |
| D80 | Storefront suggestion highlight and Enter (amends D10, after its first amendment): no row is highlighted when the list opens or changes; Down highlights the first row, Up the last ("Voir tous les résultats"), and going past either end comes back to the field with nothing highlighted; moving the mouse over a row highlights it, leaving the list drops a mouse highlight but keeps a keyboard one; Enter with no highlight submits the search (results, refined in place on the results page), Enter or a click on a row opens its destination; the "Entrée" key cap follows the highlight from 768 px. The prefetch of the highlighted suggestion (D10) is kept as a SHOULD (4.9) but not validated. Why: Enter alone always means "show me the results", and a still mouse under a list that just opened never changes what Enter does. |
| D81 | Storefront suggestion list: it opens from the first character and as the user types; arrows or a click in the field open it again; Escape (text kept), Tab, a click outside, a submit and an empty field close it; it floats over the page under the field and scrolls inside itself; while it is open the content and the footer are dimmed and inert, the header (and on the home page the title and the field) stays usable; previous rows stay while new ones load, within the 150 ms target; open rows follow stock changes without moving the highlight; focus stays in the field and a polite status announces the number of suggestions; the list fades in and lifts out. Replaces the mockup's list that pushes the page down. Why: the page never jumps under the customer's eyes, and the list is clearly the one thing to act on. |
| D82 | One suggestion component for every storefront search field: the central field of the home page and the header field of every other storefront page (results and card pages included); on the results page "Voir tous les résultats" and Enter with no highlight refine in place. Ends the deferral of the suggestions on the results and card pages. Why: the customer gets the same help wherever they search, and the results page keeps its filters. |
| D83 | Home page frame: the header is one row without the search bar at every width (menu, logo, "Compte", "Panier" below 768 px; logo, "Arrivages", "Compte", "Panier" from 768 px), the logo marked as the current page; the central search bar is larger than the header one, shows "Rechercher" from 768 px and is the target of `/`. Why: one search field per page, the one the home page is built around. |
| D84 | Home arrivals: the stock lines added today or yesterday with available copies, newest first, 12 at most (6 below 768 px); one tile per stock line with its badges, its price after "Arrivé aujourd'hui" / "Arrivé hier" and its own stock; a line with no available copy leaves the block (the arrivals history keeps it); the block follows stock changes at once; while it loads only the block shows skeleton tiles; with no arrival, "Rechercher une carte" focuses the central field; an error replaces only the block, with "Réessayer", and the search keeps working. Why: the home page shows copies a customer can reserve now, and a failing block never stops the search. |
| D85 | Clearing the header field on the results page removes the query (extends D66): `q` leaves the URL in one history entry, the results refine without it with the filters kept and page 1, focus stays in the empty field, and back restores the query. Why: an empty field that still filtered the results on a hidden query would contradict what the customer sees. |
| D86 | Color glow, one rule for every halo of the site (amends D44 and D77): one color → its glow; several colors → gold (multicolor); colorless only → silver; for the search color filter, "Incolore" with colors counts only the colors. It applies to the search color filter halo (8.2), the card page halo and image (8.3) and the stock entry stage (8.9). Home arrival tiles and search result tiles light up in their card's color under a mouse or keyboard focus: the glow fills the tile's background, inside the tile, fading in and fading out faster (8.1, 8.2). Decorative only, no mockup anchor; validated by the product owner. Why: every card gets a halo that helps recognise it, multicolor and colorless cards included, and a tile shows which card the pointer or the focus is on. |
| D87 | Cart and reservation steps: one URL with the steps in place (`/cart/`, `?step=sign-in`, `?step=summary`, `?order=<number>`), one history entry per step; "Panier (n) › Connexion › Récapitulatif" shows on the cart step too; a signed-in customer skips "Connexion" (shown done, without a link); a visitor asking for the summary gets the sign-in, an empty cart sends back to the cart; signing in and confirming replace the history entry; each step change jumps to the top and focuses its title. Why: back and reload always land on a step that still applies, the confirmation can be reloaded, and the customer always sees how far they are from reserving. |
| D88 | Cart lines: the availability is the line's available copies, which follow stock changes made elsewhere at once; the stepper is capped at it ("−" stops at 1); names in French (D67); "Retirer" applies at once and leaves "Retiré · Annuler" in place (focus on "Annuler"), "Annuler" puts the line back at its place with its quantity (focus on its "Retirer"); removed rows stay until the customer leaves the cart step; with only removed rows "Réserver" is disabled. Why: the cart never asks for more than the shop can sell, and a removal by mistake is undone where it happened, without a dialog. |
| D89 | Inline sign-in block: "Créer un compte" asks "Prénom et nom" (one field, "Affiché au comptoir lors du retrait."), e-mail and a password with "8 caractères minimum." shown before typing; field errors are checked on submit, one at a time, under their field, and take focus; wrong credentials are one generic banner at the top of the form that takes focus; "Un compte existe déjà avec cet email" offers "Se connecter" (e-mail kept); while the round trip runs the button shows a spinner and "Connexion…" / "Création du compte…", stays focusable and the fields keep their values. Why: the customer fixes one thing at a time without losing what they typed, and the block never says which of the e-mail or the password was wrong. |
| D90 | Cart merge at sign-in (amends 8.14 "Cart merge"): the account keeps the cart its customer left while signed in; on sign-in its lines join the browser cart, the same stock line adding up, then every quantity is capped at the available copies and a line with no available copy is not added; the account's saved cart is then cleared. The summary shows the notice right after the sign-in only: the number of copies added ("2 cartes de votre panier précédent ont été ajoutées."), or "Votre panier précédent a été réuni avec celui-ci.", then one line per change ("… : quantité ramenée à 2.", "… : n'est plus disponible, non ajoutée."). Why: nothing the customer chose before, signed in or not, is lost, and the cart never asks for more than the shop can sell. |
| D91 | Stock conflict and confirmation error (extends D14): at confirmation the stock is checked line by line; a line with no copy left is removed from the cart and stays on screen dimmed ("N'est plus disponible · retirée de la réservation", quantity 0, total struck), a line with fewer copies is reduced ("Plus que 1 disponible · quantité ramenée de 2 à 1"); the cart, the totals and the header badge follow; an alert that takes focus counts the adjusted lines and asks to confirm again; with nothing left, "Confirmer la réservation" is disabled. A failed confirmation shows "La réservation n'a pas abouti." with "Réessayer" (focused), the cart intact and nothing held. Why: the customer sees exactly what changed before committing, and a server failure never loses or half-reserves the cart. |
| D92 | A confirmed reservation is an order "Reçue" of the signed-in customer, with a short number and one order line per cart line at the unit price of that moment; it holds its copies at once, so every storefront availability drops, stock management shows them reserved under its number and the back-office "Commandes" count grows; the cart and the account's saved cart are emptied (no badge). The confirmation lives at `/cart/?order=<number>`, can be reloaded, and offers "Mes commandes" and "Continuer mes achats" (the last results page of the tab, else the home page). Why: copies are held only by an order (the cart holds none, D73), so a confirmed customer never loses a copy to another customer. |
| D93 | Orders list (no mockup): status tabs "Reçues (n)", "Prêtes (n)", "Retirées", "Annulées", counts on the pending tabs only; a search on the number, the customer's name and e-mail (word starts), inside the tab; columns "Commande" (a link), "Client" (with "Email non vérifié"), "Reçue le", "Âge", "Cartes", "Total", "Statut"; pending tabs oldest first, closed tabs by latest change; 16 orders per page; a row click opens the order; a search with no result offers the tabs that have matches; new reservations appear live, tinted. It reuses the stock management table, search, pager and states. Why: the oldest order to prepare is always on top, and an order is found by whatever the customer gives at the counter (number or name) without knowing its status. |
| D94 | Orders: one URL with three views switched in place (list `?tab=&q=&page=`, order `?order=4F7K[&sort=]`, printable sheet `&view=print`), one history entry per view and none while typing or changing tabs; the back link "Commandes" returns to the last list URL of the tab; opening an order focuses its title, going back focuses its number in the list. Why: back, reload and a new tab always land on the same list or order, and staff come back to the row they left. |
| D95 | Order preparation picking (refines D17 and D30): a click anywhere on a line checks it and moves it between "À préparer" and "Préparées", saved at once and live in other tabs, without toast (unchecking is the undo); "Marquer comme manquante" only on unchecked lines; "Marquer prête à retirer" never blocks and its toast says how many lines were not checked; a notice says when every line is checked. Why: picking stays one gesture per card, and the shop can hand over an order prepared without the screen while still seeing what it skipped. |
| D96 | Missing line (extends D17; decided with the product owner on 2026-12-14): the copies cannot be found, so they leave the stock (the stock line loses them and leaves the table when empty) and the line leaves the order; the storefront availability does not change (the copies were held); the totals show "au lieu de …", the details keep a "Manquante" row, the printable sheet leaves the line out; the toast "Manquante : … retirée de la commande. Stock ajusté." offers "Annuler" for 10 s. A missing line takes the whole line. Why: a copy that cannot be found must not be sold again on the site, and the customer pays only for what is handed over. |
| D97 | Order statuses after "Reçue" (not mocked; A5): "Prête à retirer" keeps the list read-only and turns the panel into "Au comptoir" (how long it has been ready, the amount to take, the number of cards, "Marquer retirée"); "Retirée" records one sale and takes the held copies out of the stock; "Annulée" (from "Reçue" or "Prête à retirer") puts the held copies back on sale at once. Collected and cancelled orders are read-only, say when and by whom, and "Paiement" reads "Réglée au retrait" or "Aucun paiement". Status chips carry their word. Why: the counter handover is one primary action on the same page, and an order not picked up can still be cancelled once ready (8.6). |
| D98 | Order status changes and the cancellation apply at once without confirmation, with the 4.6 undo toast and `Ctrl+Z` (10 s); undo restores the order, the stock lines and the sale exactly. Focus moves to the order title after each change. Each change adds a dated row (with the member, "site" for the reservation) to the "Historique" of the details, and an order entry to the audit log, which stays out of the "Journal" (D54). Why: undo is the safety net of every back-office action (4.6), focus on the title stops a double click from chaining two statuses, and the history is what the customer timeline of 8.6 needs. |
| D99 | Order preparation helpers: the card zoom is a modal dialog driven by its button (not a URL fragment as in the mockup), focus on the cross, Tab kept there, the cross, the backdrop or Escape close it, focus back on the button, no zoom button without an image; the "Tendances" legend opens under its button and closes with it, Escape or a click outside; a printing without 7 days of snapshots shows "Tendance indisponible" with the Cardmarket link; the printable sheet follows the sort chosen on the order (named in its foot), leaves out missing lines, and says when and by whom it was printed. Why: the zoom and the legend behave like the other layers of the back-office (4.7, 4.8), and the paper sheet matches the order of the screen the picker just used. |
| D100 | Back-office "Commandes" count: the number of orders "Reçue", on every back-office page, following every change at once (a confirmed reservation, "Marquer prête à retirer", a cancellation and their undo), hidden at 0, named "n commandes à préparer". Why: it tells staff, wherever they are, how many orders still need picking; a ready order waits for the customer, not for staff. |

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
- Collector number prefix matching (`MH2 13` finds #13, #130, #138) and bare numbers in every set (`13`): validated for stock entry (D39, D51), and applied by the prototype to the stock management and "Journal" searches (8.10), to the storefront results (8.2, D69) and, after a set code, to the storefront suggestions (`MH2 13`, D79). A bare number gives no suggestion row in the storefront (only "Voir tous les résultats"): confirm, or list its printings as "Cette version" rows; check that it does not crowd the suggestions of a short name query. The command palette is still to decide.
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
- Storefront suggestions (4.1, D79 to D82): the no-match line, the list floating over the page (the mockup pushes the page down) and the status wording are not frozen by the mockups; confirm them. The prefetch of the highlighted suggestion (D10, 4.9) is not simulated: decide what is prefetched (the destination card page, its stock) and when (on highlight, after a hover delay), knowing the 150 ms target of principle 2.1.
- Home arrivals window (8.1, D84): only lines added today or yesterday are shown, so after two days without an add (a closed day and a quiet one) the block shows "Pas encore d'arrivage à afficher". Decide whether the block shows the latest arrivals whatever their date (keeping "Arrivé le …"), or a longer window.
- Arrival date of copies added to an existing stock line (8.1, 8.4): a stock entry add that lands on an existing line keeps that line's date added, so the copies do not show as an arrival on the home page or at the top of the arrivals history. Decide whether an arrival is a stock line (date added) or an add (each "Ajout" entry of the audit log), and which date and quantity the tile then shows.
- Focus after a page change of the search results (4.8): the rule asks for focus at the top of the results with the count announced; the prototype only jumps to the top, and focus is lost with the page link that the new pagination replaces. Decide the target (the hidden results heading, or the count).
- "Ajouter" on the card page when the stock changed since the page was shown (8.3): the prototype always succeeds (no server check). Decide what the customer sees when fewer copies are available than requested (add what is left and say so, or refuse with the new availability), knowing that the cart holds no stock and the reservation adjusts conflicts line by line (8.5, D14).
- Moving to another printing on the card page (8.3, D74): the prototype shows the new printing's stock at once. In the application the stock of that printing is a new request: decide between the stock skeleton of 8.3 and prefetching the rail's printings (4.9).
- Live stock in the storefront (5): the prototype updates results, the card page, the home arrivals, an open suggestion list and the cart lines at once when the stock changes in another tab (a confirmed reservation included). Decide how the application refreshes them (on navigation only, on focus, by polling, or pushed) in features 004, 006, 008, 009 and 010.
- Card page proposal without a mockup anchor: the English name under the French title (D67). Confirm with the product owner. (The card color glow is validated, D77, D86.)
- Price filter of the search (D69): it applies to "À partir de", so a card whose cheapest copy is under the minimum drops out even when another of its copies is in the range. Confirm, or match any available copy in the range.
- Motion of the storefront (D78): durations and easings are the shared proposal of the design system (feature 002); whether the result tiles rising after each filter change stay pleasant on slow phones is to check.
- Reservation and cart durations (8.5, 8.6): an order holds its copies with no time limit until the shop cancels it (8.6, D35), and the cart holds none, so a customer can lose a copy between the cart and the confirmation (D91). Decide how long a visitor's cart and an account's saved cart are kept, whether the cart should hold copies for a short time (for example during the summary step), and confirm with the shop that reservations have no pickup deadline shown to the customer (interview question 16).
- Cart merge rules (8.14, D90): the prototype adds up the quantities of the same stock line, then caps them at the available copies, and clears the account's saved cart. Decide whether quantities add up or the larger one wins, whether a line of the browser cart that is no longer available is removed at the merge or left for the confirmation, and what sign-out does with the cart (the prototype's test sign-out puts it back on the account and leaves the visitor an empty cart).
- Price change between the cart and the confirmation (8.5): a cart line shows the current price of its stock line and the order keeps the price of the moment it is confirmed, without notice. Decide whether a price that changed since the line was added is flagged like a stock conflict before confirming.
- Sign-up name (8.14, D89): one field, "Prénom et nom", split by the system into first and last name for the orders list and the pickup. Confirm one field, or ask for two.
- Inline sign-in proposals without a mockup anchor (8.14, D89): the "Créer un compte" tab, the field error wordings, the generic error banner and the busy labels are not frozen by the cart mockup; confirm them.
- Missing line (8.12, D96): the prototype takes the whole line out of the order and its copies out of the stock. Decide whether a line can be partly missing (1 of 2 copies found), whether the copies should rather stay in stock flagged "à vérifier" (a card misplaced, not lost), whether the stock change shows in the "Journal" and the line history (today it is only an order entry of the audit log, D54), and what the customer is told (A6) and sees in "Mes commandes" (8.6).
- Order cancellation (8.12, D97): it applies at once with a 10-second undo and no reason. Decide whether a reason is recorded ("non retirée", "demande du client", "rupture"), whether the customer is notified (A6), and whether a collected order can ever be reversed (no refund or return flow exists; the prototype offers none after the undo window).
- Orders not picked up (8.6, 8.11, 8.18, D35): the list sorts "Prêtes" by reception and shows the age since reception; the time since the order became ready (the basis of "À relancer" and "À annuler", D35) appears only in the order. Decide whether the "Prêtes" tab shows "Prête depuis" and flags the orders to follow up or cancel, or leaves that to the dashboard.
- Undo of order actions (4.6, 8.12): same scope question as stock management (per tab in the prototype, lost on reload, the snapshot restored over a later change). Undoing "Marquer retirée" deletes the recorded sale and brings the copies back: decide whether this is allowed once money has been taken.
- Live orders (5, 8.11): the prototype shows a new reservation at once in an open orders list and in the "Commandes" count of every back-office page. Decide how feature 011 gets them (on navigation, polling or pushed).
- Editing an order (8.12): the prototype cannot change a line's quantity or add a line; only a missing line shrinks an order. Confirm that this is enough for the MVP.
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
