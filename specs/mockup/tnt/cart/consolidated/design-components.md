# Design components extract — `cart`

Source: `specs/mockup/tnt/cart/consolidated/cart.html` (consolidated on
`2026-12-09`, from `v1/`), cross-checked against the five other variants. Screenshot: `cart.png`.
Companion tokens doc: `design-tokens.md` (+ `design-tokens.json`).

**Status: proposal, not applied.** Every component below is a candidate
for the project component library or a Tier 3 component token. A human decides
what actually lands.

## 0. Existing component library coverage

No component library implemented in this repo yet — every component below is new.
`src/design-system/` only holds the `cn` utility.

Families already proposed by the anchors are marked **anchor** and are not described again:
`tnt/stock-entry/consolidated/design-components.md` (badges: set, condition, language, finish; count; key cap; card image; icons),
`tnt/search-results/consolidated/design-components.md` (storefront header, search field, `sf-btn`, `sf-link`, footer, stock line) and
`tnt/card-page/consolidated/design-components.md` (`cp-stepper`, `cp-panel`, `cp-h2`, storefront badge size).

The header on this screen is the card-page header: menu, logo, Compte, Panier, then the search row. The accepted keyboard-order gap of that header applies (search comes after the actions in the DOM). The cart link is `aria-current="page"` when the cart is shown, and the badge counts lines. Empty and confirmation screens have no badge.

## 1. Component inventory

### `CartLine` (`ct-line`)

- **Maps to family**: none — new. Closest: a list row, not the card-page stock row.
- **Variants observed**: editable (`cart.html`); read-only quantity (`summary.html`, `confirmation.html`); conflict (`ct-line--gone`, dimmed thumbnail, muted name, struck total); just removed (`ct-line--removed`, "Retiré · Annuler", no image).
- **States observed**: default. Hover is declared on the name link, the remove button and the undo button, not frozen as their own file. Stepper "+" disabled at the available quantity, "−" disabled at 1.
- **Anatomy**: thumbnail → name (link) → printing (set code, collector number) → badges (condition, language, finish) → unit price → stock line → flag when present → buy row (stepper or static quantity, remove, line total). The removed row is message → undo.
- **Tier 3 tokens implied**: `--tnt-cart-line-thumb`, `--tnt-font-title-card-*`, `--tnt-font-price-*`, `--tnt-font-badge-storefront-*`, `--tnt-radius-card-image`, `--tnt-color-status-danger`, `--tnt-color-status-warning`.
- **Notes**: removal replaces the line in place and is announced by a status region. The removed line drops out of the count and the total. Availability is a sentence ("Plus que 1", "N disponibles"), not colour alone.

### `ConflictFlag` (`ct-flag`)

- **Maps to family**: none — new (inline status, not a banner).
- **Variants observed**: warning (`ct-flag`, quantity reduced); danger (`ct-flag--danger`, no longer available).
- **States observed**: static only.
- **Anatomy**: icon → sentence.
- **Tier 3 tokens implied**: `--tnt-color-status-warning`, `--tnt-color-status-danger`, `--tnt-font-caption-*`.
- **Notes**: icon, colour and sentence together. The unavailable line stays in the list, dimmed, so the customer sees what was dropped.

### `Notice` (`ct-banner`, `ct-note`)

- **Maps to family**: none — new. Closest: `Alert`.
- **Variants observed**: default (accent, not frozen as its own screen); success (`ct-banner--ok`, merge notice); warning (`ct-banner--warn`, stock changed); pickup reminder (`ct-note`, inset surface, no status colour).
- **States observed**: static. The merge and conflict banners are `role="status"`.
- **Anatomy**: icon → title → optional list of sentences. The note is icon → sentence with a strong lead.
- **Tier 3 tokens implied**: `--tnt-color-accent-text`, `--tnt-color-status-success`, `--tnt-color-status-warning`, `--tnt-panel-border`, `--tnt-surface-inset-card`, `--tnt-radius-lg`.
- **Notes**: the banner tint is a 10% mix of the status colour on elevated, with a 45% mix border. Same recipe as the condition badge.

### `OrderSummary` (`ct-summary`)

- **Maps to family**: none — new. It is a sticky bar that becomes a panel.
- **Variants observed**: "Réserver" (`cart.html`); "Se connecter et réserver" (`inline-sign-in.html`); "Confirmer la réservation" (`summary.html`, `stock-conflict.html`). Confirmation has no summary bar; the total sits with the lines.
- **States observed**: default. The primary button hover is declared.
- **Anatomy**: visually hidden title (visible from 1024px) → sub-total and pickup rows (hidden below 1024px) → total label and amount → primary action.
- **Tier 3 tokens implied**: `--tnt-cart-summary-col`, `--tnt-shadow-bar`, `--tnt-panel-bg`, `--tnt-panel-border`, `--tnt-panel-edge`, `--tnt-font-price-total-*`, `--tnt-button-primary-*`.
- **Notes**: below 1024px the bar is stuck to the bottom, full bleed of the gutter, with `env(safe-area-inset-bottom)`. From 1024px the grid places it in column 2 while it stays last in the DOM, so it remains the last focusable control. The action uses `.sf-btn.sf-btn--primary.ct-cta` and allows the label to wrap.

### `ReservationSteps` (`ct-steps`)

- **Maps to family**: none — new (breadcrumb of steps, not a wizard chrome).
- **Variants observed**: absent on the cart and the empty cart; current step "Connexion", "Récapitulatif", or both earlier steps done with a check (confirmation).
- **States observed**: link (done), `aria-current="step"` (current), plain text when there is nowhere to go back.
- **Anatomy**: ordered list. A chevron is a CSS `::before` on every item after the first. A done step may prefix a check icon.
- **Tier 3 tokens implied**: `--tnt-font-caption-*`, `--tnt-color-text-muted`, `--tnt-color-status-success`.
- **Notes**: "Panier (3) › Connexion › Récapitulatif". The count is the number of lines.

### `SignInBlock` (`ct-tabs`, `ct-form`, `ct-input`)

- **Maps to family**: `Tabs` + `Input`. New composition for this flow.
- **Variants observed**: sign-in tab selected. The sign-up tab is present and not selected; its panel is not frozen.
- **States observed**: selected tab (`aria-selected`), password hidden with an `aria-pressed` toggle. Hover is declared. Validation errors are not frozen.
- **Anatomy**: tablist (Se connecter, Créer un compte) → labelled e-mail → labelled password with a show/hide button → "Mot de passe oublié ?" → submit. A compact recap (`ct-mini`) sits beside the form from 1024px and below it before that.
- **Tier 3 tokens implied**: `--tnt-cart-form-max`, `--tnt-control-height-xl`, `--tnt-control-height-lg`, `--tnt-color-bg-sunken`, `--tnt-color-border-control`, `--tnt-color-accent-text`, `--tnt-font-label-*`, `--tnt-font-body-*`.
- **Notes**: `role="tablist"` with roving `tabindex`. Inputs are 16px and 48px high. The password toggle is 44px.

### `MiniLine` (`ct-mini`)

- **Maps to family**: a compact `CartLine`, read-only.
- **Variants observed**: three lines plus a total row, beside the sign-in form.
- **States observed**: static.
- **Anatomy**: 2.75rem thumbnail → name and meta → price. The total row is label → amount.
- **Tier 3 tokens implied**: `--tnt-radius-card-image`, `--tnt-font-price-total-*`.

### `PickupBlock` (`ct-dl` inside `cp-panel`)

- **Maps to family**: anchor panel, with a definition list.
- **Variants observed**: summary and confirmation (address, hours, customer name) plus the pickup reminder note above it. The cart itself only has the reminder.
- **States observed**: static.
- **Anatomy**: panel head → facts (address, hours as a nested definition list, customer). Hours use two columns (day, range) at every width.
- **Tier 3 tokens implied**: `--tnt-panel-bg`, `--tnt-panel-border`, `--tnt-panel-edge`, `--tnt-font-caption-*`.
- **Notes**: facts stack on mobile and sit in two columns from 768px, except on the sign-in screen where they stay stacked until 1280px.

### `EmptyCart` (`ct-empty`) and `ConfirmationHero` (`ct-confirm`)

- **Maps to family**: none — new (status heroes). Closest: the search empty state, with a different anatomy.
- **Variants observed**: empty cart (search + latest arrivals); confirmed reservation (order number 4F7K, "Mes commandes", "Continuer mes achats").
- **States observed**: static. The confirmation icon uses success; the empty icon uses accent subtle.
- **Anatomy**: round icon → title or label → large order number (confirmation only) → status sentence → supporting text → actions. Confirmation then repeats the ordered lines and the pickup block.
- **Tier 3 tokens implied**: `--tnt-radius-full`, `--tnt-font-order-number-*`, `--tnt-font-heading-section-*`, `--tnt-color-accent-subtle`, `--tnt-color-status-success`.
- **Notes**: actions stack full width below 768px and sit in a row from 768px. The order list and the status timeline are not on this screen.

### `QuantityStepper` (`cp-stepper`)

- **Maps to family**: anchor stepper of the card page, reused without a new skin.
- **Variants observed**: locked at 1 (both buttons disabled when only one copy remains); quantity 2 of 4; quantity 1 of 3. Read-only lines replace it with `ct-qty-static`.
- **States observed**: disabled at the bounds. Hover is declared.
- **Anatomy**: minus → value → plus. Remove is a separate button, never the stepper.
- **Tier 3 tokens implied**: `--tnt-control-height-lg`, `--tnt-color-bg-sunken`, `--tnt-color-border-control`.

## 2. Responsive behavior

| Component family | Base (mobile) | At breakpoint(s) |
|---|---|---|
| Header | Menu, logo, Compte, Panier, search on the next row. Labels hidden. | 768px: menu hidden, search on the bar, "Arrivages" shown. 1024px: Compte and Panier labels, `/` key cap, "Rechercher" on the submit. |
| CartLine | Thumb (4.5rem) and details, then stepper, icon-only remove and total on a second row. | 768px: one row, thumb 5rem, total min-width 5.5rem. 1024px: "Retirer" label visible. |
| ConflictFlag | Same sentence at every width, under the stock line. | No layout change. |
| Notice | Full width of the column, icon and text. | No layout change. |
| OrderSummary | Sticky bottom bar: total, then the action filling the rest. Sub-rows hidden. | Stays a bar through 1023px. 1024px: sticky side panel, 22rem, sub-total and pickup rows visible, title visible. |
| ReservationSteps | Wraps. Each step is at least 44px tall. | No structural change. |
| SignInBlock | Form full width (max 30rem), recap below. | 1024px: recap in the right column. |
| MiniLine | 2.75rem thumb, name, price. | No structural change. |
| PickupBlock | Facts stacked. Hours stay two columns. | 768px: facts in two columns, except beside the sign-in recap (one column until 1280px). |
| EmptyCart / ConfirmationHero | Actions stacked, full width, padding 1.25rem. | 768px: actions in a row, padding 1.5rem. |
| QuantityStepper | 44px buttons at every width. | No structural change. |

## 3. Class composition notes

Not applicable as a utility-class port. The mockup is plain CSS under `sf-root` / `ct-*`, with semantic tokens only. `src/design-system` uses `cn` for future components; these class names are a visual reference, not the production class list.

## 4. Open questions / gaps

- Cart loading skeleton is not frozen (reuse the search-results skeleton).
- Confirmation error with "Réessayer" is not frozen.
- The "Créer un compte" panel, field validation and the password-visible state are not frozen.
- The open header menu is not frozen (closed button only).
- Hover and focus are in the CSS but not captured as their own variants.
- "Mes commandes" (list and detail with the status timeline, ux 8.6) is a later screen, not part of this mockup.
- The storefront header keeps the card-page DOM order (search after the actions). Do not "fix" that here; it is the accepted exception.
