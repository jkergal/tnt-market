consolidated_on: 2026-12-03

# Stock entry mockup — consolidated ("Garnet vault", from v2)

Winning direction: `v2/` "Garnet vault" (warm black + garnet, Bricolage Grotesque + IBM Plex Sans). The competing `v1/` direction (cool ink + amber, Inter + JetBrains Mono) was rejected. Both folders were snapshotted in git (`0eab665`, `style(mockup): snapshot stock-entry directions before consolidation`) and then deleted; `consolidated/` is now the only source of truth on disk.

responsive: desktop+mobile (768px, 1024px) — Tailwind default breakpoints (`md`, `lg`), the project defines no custom breakpoint yet.

design system: benchmarked (no design system in the repo yet: `src/app/globals.css` only imports Tailwind, `src/design-system/` holds `cn` only). Sources below.

## Variants and artifacts

Images are the real Scryfall illustrations in `assets/` (plus the shop logo `assets/logo.png`).

| File | Frozen state | Screenshots |
| --- | --- | --- |
| `mixed-batch.html` | No set lock, query `ragavan`, 5 printings (MH2 #138 preselected, PMH2 #138s with "+1" disabled), session of 412 cards with a failed line, a set-aside line and the "Dernier ajout" banner. | `mixed-batch.png`, `mixed-batch.mobile.png` |
| `set-lock.html` | Lock chip "MH2 + H2R", input `138`, a single printing, larger preview. | `set-lock.png`, `set-lock.mobile.png` |
| `not-found.html` | Input `ragvan`, no match: supported query forms, optional note and "Mettre de côté". | `not-found.png`, `not-found.mobile.png` |
| `unlocked.html` | Same screen as `mixed-batch` but with État and Langue left on "À chaque ajout" (nothing locked): the "+ Ajouter" popover is open on MH2 #138 (État NM and Langue FR preselected from the last add). | `unlocked.png`, `unlocked.mobile.png` |
| `unlocked-center.html` | Same state as `unlocked` but with the popover open on the central `+1` target instead of the versions list. | `unlocked-center.png`, `unlocked-center.mobile.png` |
| `resume-session.html` | Unfinished session on open: inert entry bar, session facts, "Reprendre la session…" as primary action. | `resume-session.png`, `resume-session.mobile.png` |

Screenshots are full-page captures (desktop 1280×800, mobile 390×844) taken with Playwright at consolidation.

Design-system extraction (proposals, not applied to the real design system):

- `design-tokens.md` + `design-tokens.json` — colours, typography, spacing, radius/border/shadow and breakpoints, as proposed `--tnt-primitive-*` / `--tnt-*` tokens.
- `design-components.md` — component families, variants, states, implied Tier 3 tokens and responsive behaviour.

## What the direction is (delta against the rejected v1)

- **Palette.** Warm near-black neutrals (`#0e0c0c` base, `#161312` panels) instead of cool blue-grey ink. Garnet brand `#a3182f` instead of amber, used only as a solid fill (primary add target, "Mettre de côté", "Reprendre…", selected-printing tag) plus its on-dark tint `#f27a8e` for current state (nav underline, active entry field, selected printing outline, set-lock chip). A 2px garnet rule tops the top bar and the resume card. Red never fills a panel or a list line.
- **Brand vs error vs condition.** Errors ("Échec", retry) are coral `#ff9a72`, never filled: icon + text + left marker on a neutral tint. A filled dark garnet target and a light coral outline cannot be confused, by luminance as well as hue. PL is tangerine `#f2895e`, PO brick `#d65a45`, and the condition badges always carry the code text. Session line states use a 2px left marker (success, danger, warning).
- **Foil.** Gradient cyan / lavender / pale gold, with no pink, so foil never reads as red.
- **Typography.** **Bricolage Grotesque** (card name, session and resume titles, banner card name, "+1" / "Foil +1" figures, brand) + **IBM Plex Sans** (all UI, set codes, collector numbers and shortcuts with `tabular-nums lining-nums`). Bricolage Grotesque replaced Fraunces, whose serif was rejected in review. Labels are small sentence-case text; uppercase was rejected because Chrome exposes `text-transform` in accessible names ("ÉTAT" instead of "État"). Three weights in the page: 400 / 500 / 600.
- **Surfaces and borders.** Panel radius 5px, hairline borders, a 1px top inner highlight instead of shadows. One shadow only, under the preview card (and the popover). Prices and resume facts sit between hairline rules. Control borders use a dedicated `--tnt-color-border-control` token (≥ 3:1); decorative rules stay subtle.
- **Buttons.** Primary = garnet fill + 1px inner `#e0566a` edge (the fill alone is 2.5:1 against the page; the edge brings the boundary to 5:1). Secondary = neutral control fill + 3:1 border. Foil target = 1px foil-gradient border on a foil-tinted surface.
- **Motion.** Colour changes are instant. The only animation is a `transform: scale()` press feedback on add targets and printings, removed under `prefers-reduced-motion`.
- **Layout-preserving fixes.** At 1366×650 the set-lock preview art height is `100dvh - 16rem`; below 768px the redundant "FR" badge is hidden inside the language selector. Add targets are `flex: none`, so typography can never compress them.

## Change log (folded from v2)

- **Token cleanup pass** (from the open points of the first extraction):
  - Spacing back on the 4px grid: badge, key cap, count and set code inline padding (0.3 / 0.35 / 0.375 / 0.4rem) → `0.25rem`; badge and caption gaps → `0.25rem`; session line row gap (0.2rem) → `0.25rem`; `.se-code` padding → `0 0.5rem`; `+ Ajouter` trigger gap → `0.25rem`.
  - The "Dernier ajout" banner marker uses `--tnt-line-marker-width` (2px) like session lines (was 3px).
  - Condition NM has its own primitive `--tnt-primitive-green-300` (`#9fdc5a`); `status-success` keeps jade `#6ccb8f`. NM green is now close to EX lime (`#b7cf5a`); the code text keeps them distinguishable. Contrast of the new green was not recomputed.
  - `resume-session.html` style block is identical to the other variants (it has no session line in its markup, it only carried stale line CSS).

- **Session line thumbnails** (`mixed-batch`, `set-lock`, `not-found`): each session line shows a 3rem card thumbnail (63:88) in a first grid column. Real illustrations where available in `assets/`, otherwise a neutral placeholder. `--tnt-session-width` is 24rem.
- **Session line layout and hierarchy**: the two info rows next to the thumbnail are packed at the top; reading order is (1) card name semibold with the price (or `Échec`) right-aligned, (2) a quieter meta row with set code and number as muted text, then condition, language and finish badges at weight 400, then `×N` pushed right. Status labels stay semibold.
- **Brand mark**: the top bar shows the shop logo (`assets/logo.png`, 1.85rem tall) before the word `TNT`; `Back-office` tag hidden below 1024px.
- **Global hierarchy pass**: info badges, key caps and add-target summaries at 400; field labels and secondary actions at 500; the thing the user scans for or acts on carries the weight.
- **Atoms share one box model**: badges and key caps `height 1.25rem`, `padding-inline 0.375rem`, `line-height 1`, centred on both axes, radius `sm`, 2xs text, weight 400; key caps use an inset 1px bottom shadow instead of a 2px bottom border. Size ladder: badge 1.25rem (1.125rem in session lines) → small button 1.75rem → medium 2.25rem → large 2.75rem → field 3rem → add targets ≥ 5.25rem (4.5rem on mobile).
- **Panel "Impressions" renamed "Versions"**; each version caption reserves two rows so the `+1` / `Foil +1` row aligns across cards.
- **`À résoudre` session line** has an 8% warning tint, consistent with the success and danger tints.
- **Multi-add (`Plusieurs exemplaires`)**: Normal/Foil segmented control, full-width stepper, then a two-line button `Ajouter ×3` / `Normal · NM · FR`.
- **Locked values model (État, Langue)**: the two top dropdowns lock values for the whole session (lock icon, `À chaque ajout` when empty, full badge with a cross when locked). The `Finition` dropdown is gone: finish is chosen by the button itself. A context strip in the Versions panel says what is added (`Ajout en NM FR · verrouillés`).
- **Unlocked state** (`unlocked`, `unlocked-center`): each version card shows a single `+ Ajouter ⌄` trigger opening an 18rem popover (État chips, Langue chips, `+1` and `Foil +1`); the central targets and the multi-add button get the same popover pattern, with a chevron next to the shortcut hint. On desktop the versions list stops scrolling while a popover is open (`:has(.se-popover)`); below 1024px the popover is fixed to the bottom of the screen. `color-scheme: dark` makes native scrollbars dark.
- **Foil surface**: foil add targets have a 110° gradient fill mixing the three foil colours at 12% into the control background (20% into raised on hover), tokens `--tnt-foil-surface` / `--tnt-foil-surface-hover`.
- **Add targets**: vertical padding 1rem (0.75rem on mobile), min height 5.25rem (4.5rem on mobile), identical box for `+1` and `Foil +1`; their key caps follow the shared atom.
- **Versions grid spacing**: column gap 1rem, compact `+ Ajouter` trigger with an SVG plus icon.
- **Hint above the search field**: mini key caps (1rem) followed by their label.
- **Not-found layout** (quick fixes): the desktop grid is `minmax(16rem, 22rem)` picker / `1fr` preview / session column (this replaced an intermediate fixed 30rem preview column), and the not-found block is centred in the preview panel at max 20rem.

## Verification (carried over from v2)

Checked in Chromium at 1366×650, 768, 390 and 320 px: no horizontal page scroll, no clipped content in overflow containers, no page scroll at 1366×650 (only the session list and the picker scroll). Focus order identical across variants (same DOM). No orphan class, no hard-coded colour outside `:root`, no `var(--tnt-primitive-*)` outside the token tiers.

## Contrast (WCAG 2.1 AA)

Computed from the token hex values (relative luminance, sRGB). Tinted backgrounds are composited over the panel colour (`color-mix` in sRGB).

| Pair | Ratio | Requirement |
| --- | --- | --- |
| Primary text `#f4eee7` on base / elevated / raised / control / sunken | 16.9 / 16.1 / 15.1 / 14.1 / 17.3 | 4.5 |
| Secondary text `#cfc4be` on the same surfaces | 11.4 / 10.8 / 10.2 / 9.5 / 11.7 | 4.5 |
| Muted text `#a39591` on the same surfaces | 6.8 / 6.4 / 6.0 / 5.6 / 6.9 | 4.5 |
| Ivory on garnet `#a3182f` (primary targets, kbd text inside) | 6.7 | 4.5 |
| Ivory on garnet hover `#b51f38` | 5.7 | 4.5 |
| Garnet edge `#e0566a` vs base / elevated (primary boundary) | 5.3 / 5.0 | 3 |
| Garnet fill alone vs base (for reference, not relied upon) | 2.5 | — |
| Brand on dark `#f27a8e` vs base / elevated / sunken (nav marker, field border, selection) | 7.4 / 7.0 / 7.6 | 3 |
| Ivory / brand icon on lock chip `#2a0f14` | 15.5 / 6.8 | 4.5 / 3 |
| Error coral `#ff9a72` on failed line tint / on elevated | 7.8 / 8.9 | 4.5 |
| Primary / muted text on failed line tint | 14.1 / 5.6 | 4.5 |
| Warning amber `#e9b949` on elevated / on "À résoudre" tint | 10.1 / 8.8 | 4.5 |
| Warning border (60 %) vs elevated | 4.4 | 3 |
| Success jade `#6ccb8f` on elevated ("Dernier ajout") | 9.3 | 4.5 |
| Condition code text on its tint — MT / NM / EX / GD / LP / PL / PO | 13.6 / 13.6 / 13.3 / 13.3 / 13.6 / 13.8 / 14.5 | 4.5 |
| Condition swatch on its tint — MT / NM / EX / GD / LP / PL / PO | 7.6 / 7.9 / 8.8 / 9.0 / 7.4 / 6.5 / 4.3 | 3 (swatch is redundant with the code) |
| Foil gradient stops vs control fill (cyan / lavender / gold) | 11.6 / 8.8 / 12.0 | 3 |
| Etched dashed border vs elevated | 12.5 | 3 |
| Control border `#7d706c` vs base / elevated / control / sunken | 4.1 / 3.9 / 3.4 / 4.2 | 3 |
| Focus ring ivory vs base gap / vs elevated | 16.9 / 16.1 | 3 |
| Kbd outline on garnet (ivory 50 %) | 2.6 | decorative, text is 6.7 |

Focus: 2px base-coloured gap + 2px ivory ring on every focusable element. On garnet targets, the ring is added to the inner edge, so it stays visible on dark and on red. Status is never colour-only: "Échec" and "À résoudre" carry text and an icon, conditions carry their code, and foil and etched carry their label.

## Benchmark sources

Throw-away captures at 1440×900, analysed from the images. Blocked: Moxfield and Cardmarket (Cloudflare), Secret Lair and Courtyard (403). Also looked at, not retained: Netflix, Scryfall, Archidekt, Goldin (light theme), Ferrari.

| Family | Source | Palette / type / density / surfaces / product image | Kept | Rejected |
| --- | --- | --- | --- | --- |
| MTG / TCG tool | [17lands card data](https://www.17lands.com/card_data) | Charcoal `#1f1f1f`–`#2b2b2b`, default sans, very dense grid, card tiles with a coloured left stripe | Left stripe as a state marker on session lines | Bootstrap greys, blue links, low hierarchy |
| MTG / TCG tool | [ManaBox](https://manabox.app/) | Warm charcoal, amber accent, rounded tiles with a coloured stripe per binder, right-aligned values | Warm (not blue) dark neutrals, right-aligned tabular prices | Large radii, amber accent (v1's) |
| MTG / TCG shop | [TCGplayer search](https://www.tcgplayer.com/search/magic/product?q=ragavan) | Light, card art in a thin frame, big bold price with small currency, green market price | Price as the strongest figure next to the art | Light theme, electric-blue CTA |
| MTG / TCG game | [MTG Arena](https://magic.wizards.com/en/mtgarena) | Deep black, orange-red reserved for one CTA, display caps | Red reserved for a single primary action per view | Gradient pill button with glow |
| Premium collectibles | [Alt](https://www.alt.xyz/) | Near-black stage for graded cards, serif display headline, small grey caps metadata, hairline dividers | Hairline rules, product on a dark stage | Purple CTA, red used for countdowns (reads as error) |
| Premium collectibles | [Fanatics Collect](https://www.fanaticscollect.com/) | Light page with very dark oxblood feature tiles | Very dark garnet as the "subtle" brand tint (`#2a0f14`, set-lock chip) | Light page, violet gradients |
| Red on dark, game | [Valorant](https://playvalorant.com/en-us/) | `#ff4655` only on CTAs, strict rectangles, condensed caps | Strict, low-radius rectangles; red only where the action is | Condensed caps everywhere |
| Red on dark, game | [Diablo IV](https://diablo4.blizzard.com/en-us/) | Dark blood-red primary with a lighter red hairline, warm brown-black neutrals, bordered dark secondary | Dark red fill + lighter inner edge for the primary; warm blacks | Grunge textures, serif caps in UI |

## Simplified or faked

- Prices, set membership and collector numbers are sample data; selectors, palette, shortcuts panel and user menu are shown closed; no JS.
- Hover and press states exist in CSS but are not frozen in any variant.
- Session lines without a matching illustration in `assets/` use a neutral placeholder thumbnail.

Disposable visual-iteration artifact, outside the spec-driven gates — no story needed, not a production reference. Downstream spec or design skills consume the consolidated output.
