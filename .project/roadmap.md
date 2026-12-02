# Roadmap

Global product view. Spec Kit has no cross-feature view, so this file lists the large MVP features in delivery order (target 8 to 12). Each entry becomes one `/speckit-specify` cycle.

Feature numbers follow the delivery order and become the spec prefix (`001-...`).

## Ordering rules

- The catalogue comes first: every other feature depends on its Prisma models (cards, printings) and on the nightly sync job.
- The design system comes before any feature with UI: `better-tailwindcss/no-unknown-classes` rejects token classes until `theme.css` exists.
- Search comes before stock entry: stock entry relies on name autocomplete and on set code + collector number lookup. Stock status is joined into search at query time once the stock table exists (feature 6).
- A customer account is mandatory to reserve (decision of 2 December 2026), so authentication comes before the cart.
- Buylist ("buy and sell") is out of the MVP.

## MVP features

### 001. Catalogue and data synchronisation

- Goal: a local, always up-to-date catalogue of Magic cards and printings (Scryfall, localized names fr/de/it/es) with the Cardmarket price guide, refreshed nightly.
- Depends on: nothing.
- Notes: generic product model (`game` field). Rebuilds the search table. Free and official data sources only, no scraping: Scryfall bulk data for the catalogue, the public Cardmarket price guide for prices. Join key: Scryfall `cardmarket_id` = Cardmarket `idProduct`. Sources, job design and decisions already taken: follow-up `2026-12-01-NOKEY-card-data-sync-implementation.md`.
- Open before specify:
  - `all_cards` vs MTGJSON `foreignData` for localized names (to settle in `/speckit-clarify`);
  - job scheduler (cron container, queue worker).

### 002. Design system

- Goal: tokens (`tokens.css`, `theme.css`), base Radix + CVA components, storefront and back-office densities, deferred design-system tests.
- Depends on: nothing (can run in parallel with 001).
- Notes: must exist before any feature with UI. Input: `.standards/ui/design-system.md`, design system guidelines supplied by the product owner at specify time, follow-up `2026-12-02-NOKEY-design-system-deferred-tests.md`. ADRs for the architecture are written here. The spec includes the interactive components required by `.project/ux.md` (combobox, command palette, keyboard-navigable editable table, selection grid, stepper, drawer) and the FR / EN language switch.
- Open before specify: none.

### 003. Accounts and authentication

- Goal: Better Auth with customer, staff and admin roles, one central server-side guard, protected `/admin`. No 2FA and no login rate limiting in the MVP (constitution IV).
- Depends on: 002 (login and account screens).
- Notes: customer account mandatory to reserve; customers sign in with email and password only (decision D19 of `.project/ux.md`). Roles: `customer` (storefront), `staff` (back-office) and `admin` (back-office plus business rule configuration such as pricing rules); staff and admin accounts are created by a server command. Transactional emails (email verification, password reset) are sent through an injected interface. Also delivers the back-office frame (top bar, "Raccourcis" panel) that the `/admin` screens plug into.
- Open before specify: none blocking.

### 004. Search

- Goal: instant storefront search on PostgreSQL only: autocomplete, partial multi-field matching, filters, sorting, URL-reflected state, `searchCards` module.
- Depends on: 001, 002.
- Notes: top priority of the storefront. Delivers the home page with its central search bar (009 adds the arrivals preview). Stock status and in-stock-first ordering are added in 006. Performance targets: autocomplete p95 < 50 ms on the server and < 150 ms perceived (keystroke to suggestions); filtered results p95 < 200 ms on the server. Benchmarked on the real catalogue during plan.
- Open before specify: where a chosen suggestion leads before the card page of feature 008 exists.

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
- Notes: available quantity = stock minus copies held by pending orders. Delivers the back-office command palette (`.project/ux.md` 4.4); every later back-office feature adds its own entries.
- Open before specify: migration of the existing stock from the current website (ask the shop; non-blocking for 001 to 005).

### 007. Stock entry

- Goal: the fastest possible entry of cards into stock, visual, mouse-first with keyboard accelerators, with two modes: mixed batch and new set mode.
- Depends on: 004, 006.
- Notes: sticky values, running session view, optimistic updates, undo instead of confirmation. Parked: CSV import from scanning apps, camera recognition.
- Open before specify:
  - the shop's real entry workflow (volumes, sorting order, hardware). Starting from the assumptions of `.project/ux.md` (section 10.1): bursty sessions of hundreds to thousands of cards, one desktop computer with a single reasonably sized screen, keyboard and mouse, no scanner; the UX phase and a quick HTML/CSS/JS prototype come first;
  - sale price of a card with no Cardmarket reference price (frequent in new set mode, same question as 005).

### 008. Card page and printings

- Goal: card page with all printings (illustration, set, treatment), stock grouped by printing, condition, language and finish, Cardmarket reference price, condition explanations; printing picker in search results.
- Depends on: 004, 006.
- Notes: foil is always explicit.
- Open before specify: none.

### 009. Stock arrivals

- Goal: newest-first list of what was added to stock, full history with cursor pagination, filters, home page preview.
- Depends on: 006, 004.
- Notes: an add undone during the entry session disappears from the arrivals.
- Open before specify: none.

### 010. Cart and reservation

- Goal: a signed-in customer fills a cart and validates it; an order with a short number is created and the copies are held.
- Depends on: 003, 006, 008.
- Notes: no online payment, no delivery; pickup and payment in the shop. The server recomputes prices and totals.
- Open before specify (defaults proposed, to confirm in clarify): order number format (short), customer cancellation (default: only the shop cancels, decision D15 of `.project/ux.md`), notifications by simple email (confirmation, ready for pickup), what happens when a price changed between the cart and the confirmation.

### 011. Order preparation

- Goal: back-office order list (find by number, filter by status), pick list (set, number, condition, language, finish), status changes, cancellation releasing held stock, completion removing stock for good.
- Depends on: 010.
- Notes: statuses Pending, Ready for pickup, Completed, plus Cancelled (hypothesis, to confirm against the shop's current site). Orders not picked up are cancelled manually by staff, no configurable lifetime.
- Open before specify: none blocking.

## Open questions for the shop (non-blocking for 001 to 005)

- Migration of the existing stock from the current website (format, volume).
- Real stock entry workflow (volumes per day, sorting order, hardware). The documented hypotheses are used until then.
- Exact order status labels on the current site.

## Later (out of the MVP)

- Buylist, other games, sync with the shop's Cardmarket seller account, online payment, wishlist, stock alerts, paste a list / deck list import (see `.project/ux.md` 9.2), E2E tests as their own feature, marketplace with several sellers, hosting and deployment.
