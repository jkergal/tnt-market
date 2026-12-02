# TNT Market — UX

Status: v1.3, aligned with the roadmap (`.project/roadmap.md`) and the constitution v2.1.0 (mouse-first back-office; no two-factor authentication and no login rate limiting in the MVP; `customer`, `staff` and `admin` roles, pricing rules reserved to admins; audit log scoped to stock lines and their price). Authentication and account screens added (8.14 to 8.17). Written before any mockup and before the shop interview; it will be completed with what the mockups teach and with the interview answers.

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

### Glossary

| Term               | Meaning                                                                                                                                                                      |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Card               | A Magic card identified by its name and rules, whatever the printing (Scryfall "oracle card").                                                                               |
| Printing           | One edition of a card: set, collector number, illustration, frame and treatment (borderless, showcase, extended art, retro frame, promo…). A card has one or many printings. |
| Finish             | Non-foil (labelled "Normal" in the UI), foil or etched. A finish is a property of a copy, not of the card.                                                                   |
| Condition          | Physical state of a copy on the Cardmarket scale: MT, NM, EX, GD, LP, PL, PO.                                                                                                |
| Language           | Printed language of a copy (FR, EN, DE, IT, ES, JA…). Different from the language a name was searched in.                                                                    |
| Stock line         | Printing + condition + language + finish, with a quantity, a price and a date added.                                                                                         |
| Available quantity | Quantity in stock minus copies held by pending orders. Every "in stock" figure shown to customers is the available quantity.                                                 |
| Entry session      | A run of stock entry by one staff member: the list of what was added, with its running totals.                                                                               |
| Set lock           | In stock entry, restricting the search to one set or a small group of sets, so that typing a collector number is enough.                                                     |
| Sticky values      | Condition, language and finish kept from one entry to the next until staff change them.                                                                                      |
| Order number       | The short code given to a reservation, used by the customer and the staff to refer to it.                                                                                    |

## 2. UX principles

1. **Speed is a feature.** Every interaction MUST feel instant. Nothing blocks the screen while the server works: navigation shows the new page's layout immediately (skeletons), actions update the screen optimistically, likely next steps are preloaded. Targets: suggestions within 150 ms of a keystroke, a validated stock entry ready for the next card within 100 ms.
2. **The card is the interface.** Card illustrations are the main visual anchor in both areas. People recognise a printing by its art faster than by its set code, so pickers show images, and actions sit on or next to the image.
3. **Foil is always explicit.** Every price, stock line, cart line, order line and pick list line MUST say its finish in text (Normal, Foil, Etched). Non-foil and foil copies of the same printing MUST never look alike; a visual foil effect on the image MAY reinforce the label, never replace it. The foil effect animates only `transform` and `opacity`, takes its durations from motion tokens, and is turned off under `prefers-reduced-motion`.
4. **Stock is visible early.** The customer sees availability in the suggestions, on every result and on the card page, before any click. In-stock cards come first; out-of-stock cards stay visible and clearly labelled.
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

- **Storefront:** a header with the logo, the search bar (always present, except on the home page where it is the centre of the first screen), "Arrivages", account and cart with its count. On mobile the search bar stays visible under a compact header; other links go into a menu. A footer with the shop address, opening hours, contact, condition guide and language switch (FR / EN).
- **Back-office:** a slim top bar with the sections ("Saisie", "Stock", "Commandes", "Règles de prix", "Journal"; "Règles de prix" is shown to admins only), the order count waiting for preparation, the "Rechercher ou agir…" palette button, help ("Raccourcis") and the user menu. No side navigation: the stock entry screen needs the full width. The current section is marked in text, not only by color.

## 4. Cross-cutting interaction patterns

### 4.1 Search and autocomplete

Applies to the storefront search bar, the stock entry field, the stock management search and the command palette.

- Matching: every typed word matches the start of a word in the card name (in any of the five languages), the set name or code, or the type line, in any order. Case, accents and punctuation are ignored (`eclair` finds `Éclair`, curly apostrophes and extra spaces from pasted names are normalised). There is no typo tolerance and no search in non-Latin scripts; the UI MUST NOT pretend otherwise (no "did you mean").
- Patterns recognised: a name or part of it (`foudre`, `light bolt`), a set plus a name (`MH3 ragavan`), a set code plus a collector number (`MH3 123`). Collector numbers MAY carry suffixes (`123a`, `★`).
- Suggestions MUST appear as the user types, without pressing Enter, and MUST be ordered: exact name, then name prefix, then other fields; in-stock before out-of-stock at equal relevance.
- A `set code + number` query MUST propose the exact printing as its first suggestion.
- Each suggestion shows the name in the language that matched, then the name in the interface language when it differs (`Éclair · Lightning Bolt`). A card with no name in the interface language shows its English name.
- Keyboard: arrow keys move the highlight, Enter opens the highlighted suggestion, Escape closes the list without clearing the text. Mouse: click opens. The list follows the ARIA combobox pattern.
- While new suggestions load, the previous ones stay visible (no flicker, no empty list between keystrokes).

### 4.2 Printing picker

A card with several printings is shown with a visual picker, used on search results, the card page and stock entry.

- Each printing is identified by its set symbol and code, collector number, and a short treatment label when relevant ("Borderless", "Showcase", "Extended art", "Retro frame", "Promo prerelease", "Serialized"…).
- Order: printings in stock first (storefront) or the most likely printing first (stock entry, section 8.9), then by release date, newest first.
- Compact form (results): a row of set symbols, the selected one highlighted, ending with "+N" when they do not fit. Hovering or focusing a symbol previews that printing (image and price) in place.
- Gallery form (card page, stock entry): thumbnails of the illustrations with their set and number under each, one click to select.
- The picker MUST be operable with arrow keys and MUST expose the selected printing to assistive technology.

### 4.3 Badges and prices

- Stock: "En stock · 12", "Plus que 1", "Épuisé". Text always present; color is a secondary signal.
- Condition: the code (NM, EX…) with its full name available on hover, focus or tap (section 8.8).
- Finish: "Normal", "Foil" or "Etched" as text, on every line that carries a price or a quantity.
- Language of a copy: its code (FR, EN, JA…).
- Prices in euros with cents (`12,50 €`), tabular figures so columns align. The Cardmarket reference price, when shown, is labelled as such and never confused with the shop price.

### 4.4 Command palette (back-office)

- Opened by `Ctrl+K` and by a visible "Rechercher ou agir…" button in the back-office header.
- Finds: an order by its number (`4F7K` opens it), a card (opens its stock lines), a screen ("Commandes", "Règles de prix"), an action ("Nouvelle session de saisie", "Verrouiller le set…").
- Each entry shows its shortcut when it has one. Escape closes it and returns focus to where it was.

### 4.5 Sticky values

In stock entry, condition, language and finish keep their last value from one card to the next, and the set lock stays in place. They are always visible next to the entry field, and changing one is one click or one shortcut. They are restored when a session is resumed.

### 4.6 Undo and confirmations

- Back-office actions (add, edit, remove, bulk edits, status changes, cancelling an order) apply at once and offer "Annuler" for at least 10 seconds through a toast, or inline on the affected line (stock entry uses its "last added" banner and session lines instead of toasts, section 8.9). `Ctrl+Z` undoes the last action when focus is not in a text field.
- Confirmation steps are allowed only where the user needs to see the consequences before acting, for example the impact preview of a pricing rules change (section 8.13). Storefront actions that commit the customer (confirming a reservation) use an explicit summary step instead of a dialog.
- Undo MUST restore exactly the previous state and append an audit entry recording the undo.

### 4.7 Feedback

- Every action gets visible feedback within 100 ms: optimistic change on screen, then a quiet reconciliation. A server failure turns the optimistic change into an error state on the affected element with "Réessayer"; it never silently reverts.
- Success messages are short and name the object ("Ajouté : Ragavan, Nimble Pilferer · MH2 #138 · NM · FR · Foil").
- Status changes are announced to screen readers through a polite live region.

### 4.8 Focus management

- Dialogs and drawers move focus inside on open and back to their trigger on close.
- In stock entry, focus returns to the entry field after every add, edit or undo done with the mouse or the keyboard, so typing can continue at once.
- After a filter change, focus stays on the filter control; after a page change, focus moves to the top of the results with the result count announced.
- A "skip to content" link opens every page; in the storefront, `/` focuses the search bar from anywhere.

### 4.9 Perceived speed

- Navigation MUST render the target layout immediately with skeletons, never a blank page or a full-screen spinner.
- Links and suggestions likely to be opened next SHOULD be prefetched (the highlighted suggestion, cards in view, the next results page).
- Card images have fixed dimensions (ratio 63:88) so nothing shifts when they load; below-the-fold images load lazily.
- In set-lock entry, the images and data of the locked sets MUST be preloaded so the preview appears without a network round trip.

### 4.10 Interactive components

The patterns above need generic interactive components. They are built in `src/design-system` (feature 002), know nothing of cards or stock, and follow `.standards/ui/design-system.md`:

| Component                     | Used by                                                       |
| ----------------------------- | ------------------------------------------------------------- |
| Combobox (ARIA)               | Search bar, stock entry field, stock management search (4.1)  |
| Command palette               | Back-office (4.4)                                             |
| Keyboard-navigable data table | Stock management, orders list, pick list (8.10 to 8.12)       |
| Cells editable in place       | Stock management price and quantity (8.10)                    |
| Selection grid (roving focus) | Base of the printing picker (4.2)                             |
| Stepper                       | Quantities in card page, cart and stock entry (8.3, 8.5, 8.9) |
| Drawer and side panel         | Mobile filters (8.2), line history (8.10)                     |
| Toast with action             | "Annuler" and "Réessayer" (4.6, 4.7)                          |
| Tabs with counts, chips       | Orders list (8.11), active filters (8.2)                      |
| Skeleton, live region         | Async states (5), announcements (4.7)                         |

Business variants stay in the features, or in `src/features/shared` when at least two features use them: printing picker, stock, condition and finish badges, card image with its foil effect, sticky values bar, set lock chip, pick list.

### 4.11 Stable test identifiers

Until E2E tests exist as their own feature, key elements MUST carry a stable `data-testid` (constitution, principle V): the search field and its suggestions, result tiles, the stock table rows and "Ajouter" buttons, cart lines and "Confirmer la réservation", the sign-in and sign-up fields and buttons, the stock entry field, add targets, sticky values, set lock and session lines, order rows and pick list lines. Identifiers name the role, never the text or the layout.

## 5. Async states

Every view that loads data MUST define its three states:

| State   | Rule                                                                                                                                                                                                                                                             |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Loading | Skeletons with the footprint of the final content (same grid, same rows). Spinners only inside the control that triggered an action. Previous content stays visible while a refinement (filter, sort, next keystroke) loads, with a discreet progress indicator. |
| Empty   | A sentence that says why it is empty and what to do next, with the action as a button or link ("Aucune carte ne correspond. Retirer le filtre « En stock seulement »"). Never a blank area.                                                                      |
| Error   | What failed in plain words, a "Réessayer" action, and the rest of the page still usable. An error in one panel MUST NOT take down the whole screen.                                                                                                              |

Each key screen in section 8 lists its specific states.

## 6. Accessibility, keyboard and mouse

- Target: WCAG 2.1 AA in both areas.
- Every interactive element is reachable and operable with the keyboard, in an order that follows the visual order, with a clearly visible focus indicator.
- Every icon-only control has an accessible name. Every input has a visible label (placeholders are hints, not labels).
- Color is never the only signal: stock, condition, finish, mana colors and order statuses always carry text or a symbol.
- Contrast: 4.5:1 for text, 3:1 for large text and UI boundaries.
- Motion: the foil effect and any animation stop under `prefers-reduced-motion`.
- Targets: at least 44×44 px on touch layouts; at least 24×24 px elsewhere; the main stock entry actions (add, add the other finish, quantity) are much larger, sized for repeated mouse use.
- Shortcuts MUST NOT override browser-reserved ones (`Ctrl+F`, `Ctrl+L`, `Ctrl+T`, `Ctrl+W`, `Ctrl+digit`, `Alt+D`, `Alt+E`, `Alt+F`, `F5`…). Single-letter shortcuts MUST NOT fire while a text field has focus.
- A back-office "Raccourcis" panel (opened with `?` outside text fields and from a visible help button) lists every shortcut.

## 7. Responsive

- **Storefront:** mobile-first, checked at 320, 768, 1024 and 1440 px. No horizontal page scroll at any width. On small screens the search bar stays reachable at the top, filters move into a drawer opened by a "Filtres (3)" button, and the main action of a page (add to cart, reserve) sits within thumb reach.
- **Back-office:** desktop-first. The main effort goes to the shop's desktop screen (A1); the stock entry loop MUST fit in a 1366×650 viewport without page scrolling: only the session list scrolls, inside its own panel. Every back-office screen MUST also define a minimal version, checked at 320 and 768 px: panels stack, tables scroll inside their own container (never the page), and stock entry stays usable, even if slower. Screens used away from the desk (8.11, 8.12, A11) are designed for mobile as well.

## 8. Key screens

### Screen index

| #    | Screen                           | Area        | Primary user    | Suggested responsive level for mockups | Mockup priority |
| ---- | -------------------------------- | ----------- | --------------- | -------------------------------------- | --------------- |
| 8.9  | Stock entry                      | Back-office | Staff           | desktop-first, minimal 320/768         | 1               |
| 8.2  | Search results                   | Storefront  | Customer        | mobile-first                           | 2               |
| 8.3  | Card page                        | Storefront  | Customer        | mobile-first                           | 3               |
| 8.1  | Home                             | Storefront  | Visitor         | mobile-first                           | 4               |
| 8.5  | Cart and reservation             | Storefront  | Customer        | mobile-first                           | 5               |
| 8.12 | Order preparation                | Back-office | Staff           | desktop+mobile                         | 6               |
| 8.10 | Stock management                 | Back-office | Staff           | desktop-first, minimal 320/768         | 7               |
| 8.4  | Stock arrivals                   | Storefront  | Visitor         | mobile-first                           | 8               |
| 8.6  | Order confirmation and my orders | Storefront  | Customer        | mobile-first                           | 9               |
| 8.11 | Orders list                      | Back-office | Staff           | desktop+mobile                         | 10              |
| 8.13 | Pricing rules                    | Back-office | Admin           | desktop-first, minimal 320/768         | 11              |
| 8.8  | Condition guide                  | Storefront  | Customer        | mobile-first                           | 12              |
| 8.14 | Sign in and sign up              | Storefront  | Customer        | mobile-first                           | 13              |
| 8.16 | My account                       | Storefront  | Customer        | mobile-first                           | 14              |
| 8.15 | Password reset                   | Storefront  | Customer        | mobile-first                           | 15              |
| 8.17 | Staff sign-in                    | Back-office | Staff           | desktop-first, minimal 320/768         | 16              |

Section 8.7 is intentionally unused: "Paste a list" moved out of the MVP (section 9.2). The other screens keep their numbers so that existing references stay valid.

### Screens and shared elements by roadmap feature

Each screen is delivered by one feature of `.project/roadmap.md`. Some parts of a screen depend on a later feature; until then the screen ships without them.

| Screen or element                         | Delivered by           | Parts delivered later                                                                     |
| ----------------------------------------- | ---------------------- | ----------------------------------------------------------------------------------------- |
| FR / EN language switch (footer, 3)       | 002 Design system      |                                                                                           |
| Back-office frame (top bar, "Raccourcis") | 003 Accounts and auth. | Order count waiting for preparation (011)                                                 |
| 8.1 Home                                  | 004 Search             | Latest arrivals preview (009)                                                             |
| 8.2 Search results                        | 004 Search             | Stock badges, in-stock first, stock filters (006); compact printing picker in tiles (008) |
| 8.3 Card page                             | 008 Card page          |                                                                                           |
| 8.4 Stock arrivals                        | 009 Stock arrivals     |                                                                                           |
| 8.5 Cart and reservation                  | 010 Cart               | Inline sign-in relies on 003                                                              |
| 8.6 Order confirmation and my orders      | 010 Cart               | "Prête à retirer" and "Retirée" statuses set by 011                                       |
| 8.8 Condition guide                       | 008 Card page          |                                                                                           |
| 8.9 Stock entry                           | 007 Stock entry        |                                                                                           |
| 8.10 Stock management and "Journal"       | 006 Stock management   |                                                                                           |
| Command palette (4.4)                     | 006 Stock management   | Each later back-office feature adds its entries (007, 011)                                |
| 8.11 Orders list                          | 011 Order preparation  |                                                                                           |
| 8.12 Order preparation                    | 011 Order preparation  |                                                                                           |
| 8.13 Pricing rules                        | 005 Pricing rules      | Impact preview on stock lines (006)                                                       |
| 8.14 Sign in and sign up                  | 003 Accounts and auth. | Inline version in the reservation flow and cart merge (010)                               |
| 8.15 Password reset                       | 003 Accounts and auth. |                                                                                           |
| 8.16 My account                           | 003 Accounts and auth. | "Mes commandes" link and the pending-reservation check on deletion (010)                  |
| 8.17 Staff sign-in                        | 003 Accounts and auth. |                                                                                           |

Every screen uses the patterns of sections 4 to 7; the "Applies" line of each screen names the ones that matter most there. Sample data in mockups SHOULD use real cards, for example: Ragavan, Nimble Pilferer (MH2 #138, and its MH3 / SPG reprints), Lightning Bolt / Éclair (dozens of printings), Sheoldred, the Apocalypse (DMU), Atraxa, Grand Unifier, The One Ring (LTR, including serialized), Fable of the Mirror-Breaker // Reflection of Kiki-Jiki (double-faced, long name).

### 8.1 Home (storefront)

- **Goal:** start a search at once; show that the shop is alive (latest arrivals); say how reservation works.
- **Primary user:** a player who knows what they want, or a visitor browsing.
- **Content priority:** 1. search bar with autocomplete; 2. latest arrivals preview; 3. "Réservez en ligne, payez et retirez en boutique" with the shop's address and opening hours; 4. entry points (sets recently arrived, condition guide).
- **Layout:** header with logo, search bar, account and cart. Below, the search bar is the visual centre of the first screen (not a giant hero). Then a row or grid of about 12 latest arrivals (card image, name, printing, finish, condition, price, "Voir tous les arrivages"). Then the short reservation explainer and shop details.
- **Mouse / touch:** click a suggestion to open the card; click an arrival to open the card page on that printing.
- **Keyboard:** search bar focusable with `/`; standard tab order through arrivals.
- **States:** arrivals loading as skeleton tiles; no arrivals yet: the block is replaced by an invitation to search; arrivals error: the block shows "Réessayer", the search keeps working.
- **Applies:** 4.1, 4.3, 4.9.

### 8.2 Search results (storefront)

- **Goal:** find the right card and printing, with stock and price visible before any click.
- **Primary user:** a player refining a search, on mobile or desktop.
- **Content priority:** 1. results grouped by card, in-stock first; 2. stock, price from, available finishes; 3. printing picker; 4. filters and sort; 5. result count.
- **Layout (desktop):**

  ```text
  [ Recherche : drag fly                         ]  Compte  Panier (2)
  Filtres            | 128 cartes · [x] En stock seulement   Tri : Pertinence ▾
  Set           ▾    | Chips: [Rouge ×] [Créature ×] [Tout effacer]
  Couleurs  W U B R G| ┌────┐ ┌────┐ ┌────┐ ┌────┐
  Valeur de mana     | │img │ │img │ │img │ │img │  name, type
  Type, sous-type    | │    │ │    │ │    │ │    │  À partir de 0,50 €
  Rareté             | └────┘ └────┘ └────┘ └────┘  En stock · 12
  Texte              | ◆MH3 ◆2X2 ◆M10 +14          Normal · Foil
  Format             |
  Finition, langue,  |   … pagination: ‹ 1 2 3 … 9 ›
  état, prix         |
  ```

  Mobile: one or two columns of tiles; filters in a drawer opened by "Filtres (n)"; sort in a compact select next to it; active filters as horizontally scrollable chips.

- **Result tile:** image of the selected printing (by default the cheapest in-stock one, else the most recent), name in the interface language (plus the matched name when the query matched another language), type line, "À partir de 12,50 €" (lowest available price, with its finish), stock badge, available finishes as text chips, compact printing picker (4.2). Out-of-stock tiles stay readable, with "Épuisé" and no price-from (the Cardmarket reference MAY be shown instead).
- **Filters:** set, collector number, printing treatment and promo type, colors and color identity, mana value, type and subtype, rarity, oracle text, format legality, finish, language and condition of copies in stock, price range, in stock only. Every filter, the sort and the page live in the URL; the back button restores the exact state. Facets apply as soon as they change (no "Apply" button on desktop; the mobile drawer shows "Voir 128 résultats").
- **Sort:** relevance (default), name, price, release date, date added to stock. In-stock first always applies before the chosen sort; the sort control says so ("Les cartes en stock d'abord").
- **Mouse / touch:** hover or tap a set symbol to preview that printing in the tile; click the tile to open the card page on the displayed printing.
- **Keyboard:** Tab reaches filters, then tiles; arrows move within a printing picker; Enter opens.
- **States:** loading: skeleton tiles on first load, previous results dimmed during refinement; empty: "Aucune carte ne correspond à « … »" with the active filters listed and one-click removal, and a hint on supported query forms; error: message and "Réessayer", filters stay usable.
- **Open points:** numbered pagination versus "Voir plus" (both keep the page in the URL); facet counts depend on performance.
- **Applies:** 4.1, 4.2, 4.3, 4.9, 5, 7.

### 8.3 Card page (storefront)

- **Goal:** pick the exact copy to reserve (printing, condition, language, finish) and add it to the cart.
- **Primary user:** a player who found the card and compares copies.
- **Content priority:** 1. image of the selected printing; 2. copies in stock for that printing with price, condition, language, finish, available quantity and "Ajouter au panier"; 3. all printings, one click to switch; 4. copies in stock of the other printings; 5. card details (set, number, rarity, type line, oracle text, legalities); 6. Cardmarket reference price.
- **Layout (desktop):** left, the large image (63:88, with the foil effect of principle 2.3 when a foil copy is selected, motion limited to `transform` and `opacity` and off under `prefers-reduced-motion`) and a flip control for double-faced cards. Right, name (interface language, other languages available on demand), printing line (set symbol, set name, number, treatment), the stock table, then details. Below, the printing gallery (4.2), in-stock printings first, with their stock badge. Mobile: image, then stock table, then gallery, then details.
- **Stock table:** one row per stock line of the selected printing: condition badge, language, finish, price, "3 disponibles", quantity stepper capped at the available quantity, "Ajouter". Sorted by finish, then condition (best first). Other printings in stock appear grouped below ("Aussi en stock : MH3 #262 Borderless · Foil · 45,00 €").
- **Reference price:** "Prix de référence Cardmarket (tendance) : 41,20 €" with the date of the last update, and the finish it refers to.
- **URL:** each printing has its own URL; switching printings updates it without a full reload.
- **Mouse / touch:** one click on a gallery thumbnail switches the page to that printing; "Ajouter" adds and shows a non-blocking confirmation with "Voir le panier"; the cart count updates at once.
- **Keyboard:** gallery navigable with arrows; each stock row's stepper and button reachable in order.
- **States:** stock table skeleton while stock loads (card details are static and render first); printing with no stock: "Aucun exemplaire de cette impression en stock" plus the list of other printings in stock, or "Épuisé dans toutes les impressions"; error on stock: message and retry, details remain.
- **Applies:** 4.2, 4.3, 4.7, 8.8.

### 8.4 Stock arrivals (storefront)

- **Goal:** see what the shop added recently, back to the very first entry.
- **Primary user:** regular customers checking for new cards.
- **Content priority:** 1. arrivals grouped by day, newest first, with a count per day ("2 décembre 2026 · 148 cartes"); 2. each arrival with image, name, printing, finish, condition, language, price and current availability; 3. filters.
- **Layout:** same tile and filter model as search results (8.2), plus a date range filter. Pagination is cursor-based ("Plus anciens" / "Plus récents") and stays in the URL, so deep history stays fast and shareable.
- **Behavior:** an arrival that has since sold out stays in the history, marked "Épuisé".
- **States:** skeleton day groups; empty for a filter: message and filter removal; error: retry.
- **Applies:** 4.3, 4.9, 5, 7.

### 8.5 Cart and reservation (storefront)

- **Goal:** turn a cart into a reservation in as few steps as possible.
- **Primary user:** a customer ready to reserve. A customer account is required to reserve; the cart works without being signed in.
- **Content priority:** 1. cart lines; 2. total and "Réserver"; 3. reminder "Paiement et retrait en boutique, pas de paiement en ligne".
- **Cart line:** thumbnail, name, printing (set, number, treatment), condition, language, finish, unit price, quantity stepper capped at the available quantity, line total, remove. Removing shows "Retiré · Annuler" in place of the line.
- **Flow:**
  1. Cart page: lines and total, "Réserver".
  2. Not signed in: sign in or create an account inline (8.14), then return straight to the summary with the cart intact. A cart started before signing in is merged into the account's cart.
  3. Summary: lines, total, pickup reminder with address and hours, "Confirmer la réservation".
  4. Confirmation (8.6).
- **Stock conflicts:** if a quantity is no longer available when the customer confirms, the reservation is not refused as a whole: the affected lines are adjusted and flagged in place ("Plus que 1 disponible", "N'est plus disponible"), and the customer confirms again.
- **Keyboard:** standard form order; the confirmation button is the last element of the summary.
- **States:** empty cart: "Votre panier est vide" with a link to search and to latest arrivals; error on confirmation: message, cart intact, "Réessayer".
- **Applies:** 4.3, 4.7, 5, 7.

### 8.6 Order confirmation and my orders (storefront)

- **Goal:** give the customer the order number and let them follow the order until pickup.
- **Confirmation:** the short order number in large type (format to decide, A4), "À retirer et payer en boutique", the summary, the shop address and opening hours, and a link to "Mes commandes".
- **My orders:** list with number, date, number of cards, total and status. Order detail: lines (with finish, condition, language), total, and a status timeline: "Reçue", "Prête à retirer", "Retirée" (labels to confirm, A5).
- **Cancellation:** only the shop can cancel an order. The order page says "Pour annuler, contactez la boutique" with the shop's contact details. A cancelled order shows "Annulée" in the timeline.
- **Orders not picked up:** an order has no lifetime and never expires on its own; there is no configurable lifetime. Staff cancel an order that is not picked up by hand from order preparation (8.12), which releases the held copies. The customer sees no pickup deadline.
- **States:** no orders: message and link to search; error: retry.
- **Open points:** notifications (A6).
- **Applies:** 4.3, 5.

### 8.8 Condition guide (storefront)

- **Goal:** let customers understand what each condition means before they reserve.
- **Content:** the seven conditions in order (MT, NM, EX, GD, LP, PL, PO), each with its name, a short description following Cardmarket's grading, and photo examples once the shop provides them (A7).
- **Entry points:** every condition badge shows the short description on hover, focus or tap, with a link to this page; footer link.

### 8.9 Stock entry (back-office)

The most important screen of the product. It serves both entry cases on **one screen**: a mixed batch (cards from many sets) and new set mode, which is the same screen with a set lock.

- **Goal:** add hundreds to thousands of cards per session, each in a few keystrokes or one or two clicks, without leaving the screen.
- **Primary user:** a staff member at the shop's desktop computer, mostly using the mouse, facing a pile of cards.
- **Content priority:** 1. the entry field; 2. the large preview of the current card with the add controls on or next to it; 3. sticky values (condition, language, finish) and the set lock; 4. the printing picker when the query matches several printings; 5. the "last added" banner; 6. the running session (list and totals).
- **Layout (1366×650 viewport, nothing but the session list scrolls):**

  ```text
  ┌──────────────────────────────────────────────────────────────────────────────┐
  │ [🔒 MH3 + SPG ×] [ N° de collection (ou nom)…              ]  NM ▾  FR ▾  Normal ▾ │
  ├───────────────────────────────┬────────────────────────┬─────────────────────┤
  │ Impressions (12)              │      Grand aperçu       │ Session · 412 cartes│
  │ [img][img][img][img]          │   ┌────────────────┐    │ 318 lignes · 2 140 €│
  │ [img][img][img][img]          │   │                │    │ À résoudre : 3      │
  │ MH3 #138  SPG #39  …          │   │  illustration  │    │ ─────────────────── │
  │                               │   │   [ +1 ]       │    │ Ragavan MH3 #138    │
  │                               │   │   [ Foil +1 ]  │    │ NM FR Normal ×2  ↶  │
  │                               │   └────────────────┘    │ Sheoldred DMU #107  │
  │                               │  MH3 #138 · Mythique    │ NM FR Foil ×1    ↶  │
  │                               │  Prix : 47,50 € (règle) │ …                   │
  ├───────────────────────────────┴────────────────────────┴─────────────────────┤
  │ Dernier ajout : Ragavan, Nimble Pilferer · MH3 #138 · NM · FR · Normal  [Annuler] │
  └──────────────────────────────────────────────────────────────────────────────┘
  ```

  When the query matches a single printing (always the case for a set and number), the picker column shrinks and the preview grows.

- **Entry field:**
  - Accepts a name in any of the five languages, `set code + number`, or, when a set is locked, anything: a bare number is looked up locally and instantly in the locked sets; a name lists the printings of the locked sets first, then the other printings under a "Hors set verrouillé" separator, so a stray card in the pile never requires removing the lock.
  - The placeholder suggests the fastest input for the current mode: "Nom ou code + numéro (ex. MH3 123)" without a lock, "N° de collection (ou nom)…" with a lock.
  - After every add, the field is cleared and keeps focus.
- **Set lock:** set by a "Verrouiller un set" control next to the field (and from the command palette). It accepts one or several sets, and SHOULD propose the related sets of a release (main set, bonus sheets such as Special Guests, commander products) so a booster opening can be entered without unlocking. One click on × removes it.
- **Printing selection:** never automatic. The preselected printing is the most likely one: a printing of the locked sets, else the printing last chosen for that name in the session, else the most recent regular printing. When only one printing matches, Enter adds it directly.
- **Adding:**
  - Each picker thumbnail and the large preview carry two large add targets: "+1" adds one copy with the sticky values; the second adds one copy with the other finish ("Foil +1" when the sticky finish is Normal, "Normal +1" when it is Foil or Etched). One click both selects the printing and adds it.
  - A quantity stepper next to the preview adds several copies at once.
  - Keyboard: Enter adds the highlighted printing with the sticky values; `Shift+Enter` adds it with the other finish; arrow keys move in the picker.
  - Entering the same printing with the same attributes again increments the existing session line ("×3") instead of creating a new one.
  - If the printing does not exist in the sticky finish (for example no foil version), the add control for that finish is disabled with the reason as text ("Pas de version foil"); the finish is never changed silently.
- **Sticky values:** condition (defaults to NM for a new session), language (A8) and finish are three always-visible selectors next to the field. Each is one click to open and one click to choose; keyboard shortcuts are shown next to them (proposed: `Alt+1`…`Alt+7` for MT…PO, `Alt+L` for language, `Alt+O` to switch finish; to validate in the prototype). Changing a sticky value never changes lines already added.
- **Price:** each card shows the sale price computed by the pricing rules, marked "(règle)". Clicking it allows a manual override for that line, marked "(manuel)". Price checking is not a mandatory step of the loop (A9).
- **Card not found:** when nothing matches, the preview area offers "Mettre de côté" (also reachable from the keyboard). It records the typed text and an optional note as a "À résoudre" line of the session, outside the stock. A counter "À résoudre : 3" stays visible and opens these lines for later resolution.
- **Stock effect:** each added card enters the stock at once and becomes visible to customers. The session remains an editable view: a line can be corrected (attributes, quantity, price) or undone at any time during the session.
- **Feedback and undo:**
  - The "Dernier ajout" banner shows the last added copy in full (name, set symbol and code, number, condition, language, finish, quantity) so it can be checked against the physical card at a glance, with "Annuler".
  - Each session line has its own undo control; `Ctrl+Z` outside the field undoes the last add. No toast per add.
  - A failed add stays in the session list marked "Échec" with "Réessayer"; the loop is not blocked.
- **Session list:** newest first; each line: set symbol and code, number, name, condition, language, finish, quantity, price, undo. Clicking a line loads it in the preview to edit it (focus returns to the field afterwards). Totals at the top: cards, lines, estimated value, lines to resolve.
- **Session persistence:** the session is saved on the server with every add. It survives a reload, a closed browser or the next day. Opening the screen with an unfinished session offers "Reprendre la session du 2 déc. (412 cartes)" or "Nouvelle session". The set lock and sticky values are restored. "Terminer la session" shows a summary (cards, lines, value, lines left to resolve). Each session belongs to the staff member who started it (A10).
- **Mouse path (mixed batch), typical card:** type a few letters of the name → click "+1" on the right thumbnail. Two actions, no other click when the sticky values match the card.
- **Keyboard path (new set mode), typical card:** type `138` → Enter. Foil: `138` → `Shift+Enter`.
- **Accessibility:** each add is announced in a polite live region ("Ajouté : …"); the picker exposes its selection; all controls have visible labels or accessible names.
- **States:** loading a locked set: progress shown on the lock chip, the field already usable (results arrive when ready); no match: "Aucune carte pour « … »" with "Mettre de côté"; image not loaded yet: the 63:88 placeholder with name and number in text, so entry can continue; server unreachable: banner "Connexion perdue, les ajouts sont en attente" and pending lines marked as such (see 9.2 for offline queuing).
- **Open points:** exact shortcut mapping; related-set grouping rules; how many printings the picker shows before scrolling inside its column.
- **Applies:** 2.1, 2.5, 4.1, 4.2, 4.5, 4.6, 4.7, 4.8, 4.9, 6.

### 8.10 Stock management (back-office)

- **Goal:** find stock lines and fix them, one by one or in bulk; know who changed what.
- **Primary user:** staff.
- **Content priority:** 1. search and filters; 2. the table of stock lines; 3. bulk actions; 4. history of a line.
- **Layout:** search field (same matching as 4.1) and filters (set, condition, language, finish, price range, quantity, date added, manual price yes/no) at the top, all in the URL. Dense table: thumbnail on hover, name, set and number, condition, language, finish, quantity (available / held), price with "(règle)" or "(manuel)", date added. A selection bar appears when lines are selected: "Modifier le prix" (fixed value, percentage, back to the rule), "Modifier la quantité", "Retirer du stock".
- **Mouse:** click a price or quantity cell to edit it in place; checkbox per line, Shift+click for a range, "Tout sélectionner (n résultats)".
- **Keyboard:** arrows move between rows, Enter edits the focused cell, Escape cancels the edit, Space toggles selection.
- **Undo:** every edit and bulk action applies at once with an "Annuler" toast naming the number of lines affected.
- **Audit log:** each line opens a side panel with its history (who, when, what changed, before and after). A global "Journal" view lists all changes to stock lines (quantity, attributes, removal) and to their price, as defined by constitution IV, filterable by staff member, date and type of change.
- **States:** table skeleton rows; no result: message and filter removal; error: retry; a held quantity cannot be removed below what pending orders hold (the control explains why).
- **Applies:** 4.1, 4.3, 4.6, 5, 6.

### 8.11 Orders list (back-office)

- **Goal:** see what must be prepared and find an order by its number.
- **Content:** status tabs with counts ("Reçues (4)", "Prêtes (7)", "Retirées", "Annulées"); search by order number or customer name; table with number, customer (with an "Email non vérifié" badge when relevant, 8.14), date, age ("il y a 2 j"), number of cards, total, status. Pending orders sorted oldest first.
- **Interactions:** click a row or type the number in the command palette to open the order. URL keeps tab, search and page.
- **States:** skeleton rows; no pending order: "Aucune commande à préparer"; error: retry.
- **Applies:** 4.4, 5.

### 8.12 Order preparation (back-office)

- **Goal:** gather the cards of an order and move it through its statuses.
- **Primary user:** staff, at the desk or walking to the storage (A11).
- **Content priority:** 1. pick list; 2. status action; 3. customer and order details (name, email with its "Email non vérifié" badge when relevant, 8.14).
- **Pick list:** one line per stock line: set symbol and code, number, name, condition, language, finish, quantity, and a checkbox. Sorted by set then number by default (A12), other sorts available. Printable version with the order number in large type.
- **Interactions:** click or Space checks a line; checked lines move to the bottom, dimmed. When all lines are checked, "Marquer prête à retirer" becomes the primary action. "Manquante" on a line removes it from the order and adjusts the stock, with undo. At the counter, "Marquer retirée" completes the order. "Annuler la commande" releases the held copies, with undo; it is also how orders not picked up are closed (8.6).
- **States:** loading skeleton; error: retry; an order already completed or cancelled is read-only.
- **Open points:** customer notification when a line is missing or the order is ready (A6).
- **Applies:** 4.3, 4.6, 6.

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
- **Behavior:** after sign-in, staff land on "Saisie" (8.9), or on the `/admin` page they asked for before being redirected. A customer account that signs in here gets "Accès réservé au personnel" and stays signed out of the back-office. Signing out is in the user menu of the back-office top bar (section 3).
- **Staff and admin accounts:** created and reset by a server command run by the developer; there is no back-office screen to invite or manage staff in the MVP. Staff never sign up through the storefront.
- **States:** wrong credentials: "Email ou mot de passe incorrect"; server error: message and "Réessayer".
- **Applies:** 5, 6.

## 9. Decisions and proposals

### 9.1 Decisions taken during the UX phase

| #   | Decision                                                                                                                                                    |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | Both stock entry cases share one screen; new set mode is a set lock on the entry field.                                                                     |
| D2  | With a set lock, the entry field still accepts anything (name, set and number); a bare number is the suggested fastest input.                               |
| D3  | One-click add ("+1" and the other-finish add) on picker thumbnails and on the preview, with undo as the safety net.                                         |
| D4  | No automatic choice of printing; the most likely printing is preselected.                                                                                   |
| D5  | An added card enters the stock immediately; the session stays editable and undoable.                                                                        |
| D6  | Unfound cards are set aside as "À résoudre" session lines, outside the stock.                                                                               |
| D7  | A "last added" banner, session totals and merged identical lines keep staff oriented during long sessions.                                                  |
| D8  | Entry sessions are saved on the server and offered for resumption.                                                                                          |
| D9  | Suggestions show the matched name and the interface-language name, a thumbnail, stock as text, the lowest price and a direct suggestion for `set + number`. |
| D10 | A chosen suggestion opens the card page; Enter alone opens results; `/` focuses search; the highlighted suggestion is prefetched.                           |
| D11 | Result tiles show the lowest price, available finishes and a compact printing picker with in-place preview.                                                 |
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

### 9.2 Proposals under consideration

Not decided. They MUST NOT be built until decided.

- **Short syntax in the entry field.** _Problem:_ keyboard users leave the field to set quantity or finish. _Proposal:_ an optional leading quantity and a trailing finish letter (`3 138 f` adds three foil copies of number 138; `e` for etched), recognised only as a standalone last word. _Cost:_ a small parser, a hint to display, a risk of confusion with card names. _Recommendation:_ adopt a minimal version after the stock entry prototype.
- **Dividers in the session.** _Problem:_ in a session of thousands of cards, staff lose track of which box or binder they are in. _Proposal:_ insert named dividers ("Boîte 3") in the session list. _Cost:_ one more concept. _Recommendation:_ decide after the shop interview.
- **Repeat the last add.** _Problem:_ adding the same card with another condition or language takes a full new search. _Proposal:_ Enter on an empty field, or a "Encore" button on the banner, re-adds the last printing with the current sticky values. _Cost:_ an accidental Enter adds a card (undo covers it). _Recommendation:_ test in the prototype.
- **Audio feedback on add.** _Problem:_ eyes stay on the physical pile; a silent add can go unnoticed. _Proposal:_ an optional short sound on add and a distinct one on failure, as card scanning apps do. _Cost:_ can be annoying in a shared room; off by default. _Recommendation:_ optional setting, later.
- **Offline queuing in stock entry.** _Problem:_ a network drop during a long session. _Proposal:_ keep adding locally and send when the connection returns. _Cost:_ conflict handling. _Recommendation:_ decide after measuring how reliable the shop's connection is.
- **Scryfall-like query syntax** (`t:creature c:r mv<=3`) in the storefront search: a later improvement, not MVP.
- **Paste a list (out of the MVP).** _Problem:_ a player building a deck (20 to 100 lines) checks availability card by card. _Proposal:_ a storefront screen with a text area accepting one card per line, with an optional quantity and an optional set and number (`4 Lightning Bolt`, `4 Éclair`, `1 Ragavan, Nimble Pilferer (MH2) 138`, the common deck-export format), in any of the five search languages; one result row per line with the matched card, the available quantity ("3/4 disponibles"), the chosen copy (changeable through the printing picker) and its price; unmatched lines listed as typed; "Ajouter les disponibles au panier". _Cost:_ a parser, a matching screen, choices to make (cheapest versus best condition, sideboard sections). _Recommendation:_ after the MVP, listed under "Later" in the roadmap as deck list import.

## 10. Assumptions, open questions and shop interview

### 10.1 Assumptions

| #   | Assumption                                                                                                                | Affects         |
| --- | ------------------------------------------------------------------------------------------------------------------------- | --------------- |
| A1  | The shop's screen is between 1366×768 and 1920×1080; the browser viewport is at least 1366×650.                           | 3, 7, 8.9       |
| A2  | Piles in a mixed batch are not sorted in an order the screen could exploit; each card is searched independently.          | 8.9             |
| A3  | One staff member enters stock at a time per session; several sessions MAY run in parallel on different accounts.          | 8.9             |
| A4  | The order number is short (about 4 characters), alphanumeric, without ambiguous characters (0/O, 1/I).                    | 8.6, 8.11       |
| A5  | Order statuses are "Reçue", "Prête à retirer", "Retirée", plus "Annulée".                                                 | 8.6, 8.11, 8.12 |
| A6  | Customers are notified by email at confirmation and when the order is ready; no other notification in the MVP.            | 8.6, 8.12       |
| A7  | The shop will provide photos illustrating each condition.                                                                 | 8.8             |
| A8  | The default language of a new entry session is French.                                                                    | 8.9             |
| A9  | Prices are not checked card by card during entry; the rules price is accepted and checked afterwards in stock management. | 8.9, 8.10       |
| A10 | Entry sessions are personal to the staff member who started them.                                                         | 8.9             |
| A11 | Order preparation happens on the desk computer; a phone MAY be used in the storage area.                                  | 8.12            |
| A12 | Stored cards are findable by set and collector number.                                                                    | 8.12            |
| A13 | Transactional email (verification and reset links) is available from feature 003, before the order notifications of 010.  | 8.14, 8.15      |

### 10.2 Open questions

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
