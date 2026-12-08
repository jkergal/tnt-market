consolidated_on: 2026-12-09

> Winning direction: `v1/` (the only version). Sections below are the former v1 README, kept as the record of what this screen freezes. Where they say "variants", they mean the six files of this folder.

Artifacts: the six variants, `index.html` (showcase, not a variant), one desktop (`<variant>.png`, 1280×800) and one mobile (`<variant>.mobile.png`, 390×844) full-page screenshot per variant, `design-tokens.md`, `design-tokens.json` and `design-components.md` (proposals, never applied to the real design system). Screenshots show the frozen state only (no hover, no open menu).

# Cart and reservation mockup (storefront), consolidated

responsive: mobile-first (768px, 1024px, 1280px). Breakpoints are the Tailwind defaults (`md`, `lg`, `xl`) written in rem, as in the anchors: the project still defines no custom breakpoint. Checked at 320, 390, 768, 1024 and 1440px.

design system: the one of `tnt/stock-entry/consolidated` ("Garnet Refined", read-only anchor), plus the storefront frame, density and `--tnt-sf-*` tokens of `tnt/search-results/consolidated`, and the capped stepper (`cp-stepper`), panel and badge sizes of `tnt/card-page/consolidated` (read-only anchors). The `:root` blocks, base rules, atoms, header and footer are copied from `card-page/consolidated/in-stock.html` (tile, grid and empty-state rules dropped, they do not exist on this screen). The header DOM is the one of the card page, so the accepted keyboard-order gap of the storefront header applies (see its README). No new benchmark was run.

Screen: "Panier et réservation", ux.md 8.5, with the inline sign-in block of 8.14 (decisions D13, D14, D19, D21). Visible copy says **version**, never "impression" (no printing wording is needed on this screen).

## Variants

Together the variants cover the whole flow: cart, sign-in, summary, conflict, confirmation. Static, self-contained HTML (inline `<style>`, images in `assets/`). Visible copy is French. `index.html` is the showcase page, not a variant. No script.

| File | Frozen state |
| --- | --- |
| `cart.html` | Three lines: Ragavan MH2 #138 Foil (NM, EN, "Plus que 1", stepper locked at 1), Fable of the Mirror-Breaker // Reflection of Kiki-Jiki NEO #141 (NM, FR, quantity 2 of 4), Sheoldred, the Apocalypse DMU #107 (NM, EN, quantity 1 of 3). A fourth line, Lightning Bolt 2X2 #117, was just removed and shows "Retiré · Annuler". Total 144,00 € (4 cartes), "Réserver", and the reminder "Paiement et retrait en boutique, pas de paiement en ligne". Header cart badge counts lines (3). Screenshot: `cart.png`, `cart.mobile.png`. |
| `inline-sign-in.html` | Steps "Panier (3) › Connexion › Récapitulatif" with Connexion current. Tabs "Se connecter" (selected) / "Créer un compte", e-mail, password with show/hide button, "Mot de passe oublié ?", "Se connecter et réserver". Cart recap beside (desktop) or below (mobile). Only the sign-in tab is frozen. Screenshot: `inline-sign-in.png`, `inline-sign-in.mobile.png`. |
| `summary.html` | Signed in. Steps with Récapitulatif current. Merge notice ("2 cartes de votre panier précédent ont été ajoutées", "Ragavan, Nimble Pilferer : quantité ramenée à 1"). Read-only lines, pickup block (reminder, address, hours, name of the customer), total and "Confirmer la réservation" as the last element of the page. Screenshot: `summary.png`, `summary.mobile.png`. |
| `stock-conflict.html` | After a failed confirmation. Alert "Le stock a changé : 2 lignes ont été ajustées". Ragavan Foil is flagged "N'est plus disponible · retirée de la réservation" (dimmed, struck total), Fable is flagged "Plus que 1 disponible · quantité ramenée de 2 à 1", Sheoldred is unchanged. Total 70,50 € (2 cartes), the customer confirms again. Screenshot: `stock-conflict.png`, `stock-conflict.mobile.png`. |
| `empty.html` | "Votre panier est vide" with "Rechercher une carte" and "Voir les derniers arrivages". No header badge. Screenshot: `empty.png`, `empty.mobile.png`. |
| `confirmation.html` | Order confirmation (ux 8.6), the step after "Confirmer la réservation": "Réservation confirmée", order number 4F7K in large type, "À retirer et payer en boutique", the shop phone for cancellations, "Mes commandes" and "Continuer mes achats", the ordered lines (read-only) with total, and the pickup block. The cart is empty, so the header has no badge. "Mes commandes" (list and detail with status timeline) is not mocked. Screenshot: `confirmation.png`, `confirmation.mobile.png`. |

`design-tokens.md`, `design-tokens.json` and `design-components.md` sit next to these files. They are proposals for the real design system, not edits to it.

## Layout

DOM order equals visual order at every width inside `main` (no CSS `order`, no placement that changes reading order). Back link, title, steps, optional banner, lines, pickup reminder or block, then the summary last (so "Réserver" / "Confirmer la réservation" is the last focusable element of the flow).

| Width | Behaviour |
| --- | --- |
| < 768px | Single column. Line = thumbnail and details on top, then stepper, remove (icon button, 44px) and line total on one row. The summary is a sticky bottom bar (total on the left, primary action filling the rest, `env(safe-area-inset-bottom)` honoured). |
| 768px – 1023px | Line on one row: thumbnail, details, stepper, remove, total. Summary is still the sticky bar, full width. |
| ≥ 1024px | Two columns. Lines and the reminder (or pickup block) on the left, the summary as a sticky panel on the right (sub-total, pickup, total, action). The grid places the summary explicitly in column 2; reading order is unchanged. "Retirer" gets its text label. The sign-in screen puts the cart recap in the right column. |

## Behaviour notes

- **Stepper**: `cp-stepper` of the card page. The "+" is disabled at the available quantity (aria-label "maximum N"); "−" is disabled at 1. Removing is a separate action. Each line shows its availability ("Plus que 1" or "N disponibles").
- **Removal**: the line is replaced in place by "Retiré · Annuler" (announced by a status region) and drops out of the count and total.
- **Sign-in**: native tabs pattern (`role="tablist"`, roving `tabindex`); the sign-in panel is the frozen one. The password field has a labelled `aria-pressed` toggle. Inputs are 16px and 48px high.
- **Stock conflict**: flags combine an icon, a colour and a sentence; nothing relies on colour alone. The unavailable line is dimmed but stays readable.
- **Not frozen**: cart loading skeleton (reuse the `refining.html` skeleton of `search-results`), the confirmation error with "Réessayer", the "Créer un compte" tab, field validation errors, the open menu, hover states, the order list and detail with the status timeline (8.6).

## Tokens added (second `:root` block, none in the anchors)

`--tnt-sf-line-thumb` (4.5rem, mobile line thumbnail), `--tnt-sf-summary-col` (22rem, desktop summary column), `--tnt-sf-form-max` (30rem, form width), `--tnt-sf-bar-shadow` (sticky bar shadow). No new colour, no new primitive.

## Components introduced here

`ct-line` (cart line, with `--gone` and `--removed` states), `ct-flag` (inline conflict flag), `ct-banner` (info, ok and warning notices), `ct-note` (pickup reminder), `ct-summary` (sticky bar that becomes a panel), `ct-steps` (reservation steps), `ct-tabs` and `ct-input` (sign-in block), `ct-mini` (compact recap line), `ct-empty`, `ct-confirm` (confirmation hero with the order number). Panels, headings, stepper, badges and buttons are reused from the anchors.

## Test identifiers

`cart-lines`, `cart-line`, `cart-quantity`, `cart-remove`, `cart-undo`, `cart-total`, `cart-summary`, `reserve-button`, `confirm-reservation`, `pickup-reminder`, `pickup-info`, `merge-notice`, `stock-conflict-notice`, `line-conflict`, `signin-block`, `signin-tab`, `signup-tab`, `signin-email`, `signin-password`, `password-toggle`, `forgot-password`, `signin-submit`, `reservation-steps`, `empty-cart`, `order-confirmation`, `order-number`, `order-lines`, `order-total`, `my-orders-link`.

## Simplified or faked

- Prices, quantities, e-mail, customer name, address and hours are sample data. Card names stay English (ux 4.1).
- Only illustrations of the anchors are used (Ragavan MH2 #138, Fable NEO #141, Sheoldred DMU #107, Lightning Bolt 2X2 #117). The removed line has no image.
- Mana symbols are not used on this screen.

Disposable visual-iteration artifact, outside the spec-driven gates: no story needed, not a production reference. Downstream spec or design skills consume the consolidated output.
