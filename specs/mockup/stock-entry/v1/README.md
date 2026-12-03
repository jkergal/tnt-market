# Stock entry mockup — v1

## ⚠ Comparison status: PENDING DECISION

This folder is one of two candidate visual directions for `specs/mockup/stock-entry/`: `v1/` (cool ink + amber, Inter) and `v2/` (warm black + garnet, Fraunces + IBM Plex Sans, same markup). Open both side by side and resolve the comparison with `/ui-mockup consolidate stock-entry v1` or `... v2` before starting new work on either. Nothing is consolidated yet.

responsive: desktop+mobile (768px, 1024px) — Tailwind default breakpoints (`md`, `lg`); the project defines no custom breakpoint yet.

design system: benchmarked (no design system in the repo: `src/app/globals.css` only imports Tailwind, `src/design-system/` holds `cn` only).

Back-office "Saisie de stock" screen, section 8.9 of `.project/ux.md`. Pilot mockup: it sets the `--tnt-*` tokens and the shape of the badges (stock, condition, finish, language, set code) and prices that the later storefront and back-office mockups reuse.

## Variants

| File | Frozen state |
| --- | --- |
| `mixed-batch.html` | No set lock, query `ragavan`, picker with 6 printings (MH3 #138 preselected, MH3 #262 Borderless, SPG #39 Special Guests, MH2 #138, MH2 #315 Retro frame, PMH2 #138s Promo prerelease with "+1" disabled and the reason "Pas de version normale"). Sticky values NM · FR · Normal. Session of 412 cards / 318 lines / "À résoudre : 3", with a failed line ("Échec" + "Réessayer"), a set-aside line, an etched line and the long double-faced name. "Dernier ajout" banner. |
| `set-lock.html` | Lock chip "MH3 + SPG", input `138`, one printing: the picker column collapses to a single tile with a short explanation, the preview grows. |
| `not-found.html` | Input `ragvan`, no match: the picker column lists the supported query forms (no typo correction), the preview area offers an optional note and "Mettre de côté" (`Ctrl+Entrée`). |
| `resume-session.html` | Opening the screen with an unfinished session: entry bar inert, card with the session facts, "Reprendre la session du 2 déc. (412 cartes)" as the primary action and "Nouvelle session". |

All variants show the back-office top bar of section 3 for an admin ("Règles de prix" visible, current section marked in bold text plus an underline), and shortcuts next to their controls.

## Layout per breakpoint

- **Desktop (≥ 1024px):** the page is locked to `100dvh`; checked at 1366×650 with no page scroll. Three columns: picker (fluid, scrolls inside its column when printings overflow), preview (63:88 art + large add targets), session (21rem, the only list that scrolls). Set-lock mode switches to a 14rem picker column and a larger preview.
- **Tablet (768px – 1023px):** entry bar on two rows (lock + field, then the three sticky selectors). Picker spans the full width; preview and session sit side by side below, the session list scrolls inside a panel the height of the preview. The page scrolls.
- **Mobile (< 768px):** single column. Section nav collapsed behind a menu button (closed state), help moved out of the bar. Picker becomes a horizontal scroll-snap strip, preview shows a smaller art next to the add targets, the session list flows with the page, the "Dernier ajout" banner sticks to the bottom of the viewport. Usable but slower, as section 7 allows.

## Tokens

- Primitives `--tnt-primitive-*` (ink scale, amber, status colors, Cardmarket condition colors, foil gradient stops, art placeholder hues), semantics `--tnt-color-*`, `--tnt-spacing-*`, `--tnt-radius-*` (max 0.5rem = `rounded-lg`), `--tnt-type-*`, `--tnt-font-*`, `--tnt-duration-*`, and component tokens (`--tnt-card-ratio`, `--tnt-entry-field-height`, `--tnt-add-target-*-height`, `--tnt-session-width`, `--tnt-button-primary-*`). Components only use semantic and component tokens.
- Contrast checked on the dark base: primary text ≈ 17:1, muted text (`ink-400`) ≈ 6:1, dark text on the amber accent ≈ 10:1.
- Fonts: Inter (UI, tabular figures for prices and counts) and JetBrains Mono (set codes, collector numbers, shortcuts), via Google Fonts.

### Benchmark sources

| Source | Kept | Rejected |
| --- | --- | --- |
| [Scryfall](https://scryfall.com/card/mh2/138/ragavan-nimble-pilferer) | Set code + collector number as the printing identity, prints list next to the art, card art as the anchor | Light theme, purple gradient header |
| [Moxfield](https://brandfetch.com/moxfield.com) (brand palette) | Dark surfaces, compact geometric sans, art-first layout | Magenta / mauve accents (too close to the foil gradient) |
| Cardmarket (known product, page fetch blocked) | Condition scale MT…PO with its color coding, always shown as the code | Light, dense table look for the back-office |
| TCGplayer, ManaBox (known products) | Dense data tables with tabular prices; scanning-app style large add targets and running session list | Blue primary CTA (generic SaaS) |
| [Decksmith visual identity](https://decksmith.jerem.io/docs/design/identity.html) | Warm dark base instead of pure black, amber primary action, mono font for numbers | Grain texture, ornamental separators, purple tint |

## Simplified or faked

- Card images are CSS placeholders at the 63:88 ratio with the name and number in text (the "image not loaded yet" state of 8.9); no external image.
- Prices, set membership (Ragavan in MH3 / SPG) and collector numbers are sample data, not checked against Scryfall.
- Selectors, palette, shortcuts panel and user menu are shown closed; no JS.
- Foil is shown by the "Foil" text plus a static gradient border; no animated foil effect on this screen.

Disposable visual-iteration artifact, outside the spec-driven gates — no story needed, not a production reference. Downstream spec or design skills consume the consolidated output.
