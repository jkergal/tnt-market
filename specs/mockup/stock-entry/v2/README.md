# Stock entry mockup — v2 "Garnet vault"

## ⚠ Comparison status: PENDING DECISION

This folder is one of two candidate visual directions for `specs/mockup/stock-entry/`: `v1/` (cool ink + amber, Inter) and `v2/` (warm black + garnet, Bricolage Grotesque + IBM Plex Sans). Open both side by side and resolve the comparison with `/ui-mockup consolidate stock-entry v1` or `... v2` before starting new work on either. Nothing is consolidated yet.

responsive: desktop+mobile (768px, 1024px) — inherited from v1; Tailwind default breakpoints (`md`, `lg`), the project defines no custom breakpoint yet.

design system: benchmarked (no design system in the repo yet: `src/app/globals.css` only imports Tailwind, `src/design-system/` holds `cn` only). Sources below.

## Scope of the change

Visual only. The HTML `<body>` of each variant is byte-for-byte the v1 markup: same structure, zones, copy, data, `data-testid`, focus order and layout at the three sizes. Only the `<head>` (fonts, inline `<style>`) differs. Images are the real Scryfall illustrations, copied from `v1/assets/` to `v2/assets/`.

| File | Frozen state (unchanged from v1) |
| --- | --- |
| `mixed-batch.html` | No set lock, query `ragavan`, 5 printings (MH2 #138 preselected, PMH2 #138s with "+1" disabled), session of 412 cards with a failed line, a set-aside line and the "Dernier ajout" banner. |
| `set-lock.html` | Lock chip "MH2 + H2R", input `138`, a single printing, larger preview. |
| `not-found.html` | Input `ragvan`, no match: supported query forms, optional note and "Mettre de côté". |
| `unlocked.html` | Same screen as ``mixed-batch`` but with État and Langue left on "À chaque ajout" (nothing locked): the user has opened the "+ Ajouter" popover on MH2 #138 (État NM and Langue FR preselected from the last add). |
| `unlocked-center.html` | Same state as ``unlocked`` but with the popover open on the central ``+1`` target instead of the versions list. |
| `resume-session.html` | Unfinished session on open: inert entry bar, session facts, "Reprendre la session…" as primary action. |

## Delta against v1

- **Palette.** Cool blue-grey ink → warm near-black neutrals (`#0e0c0c` base, `#161312` panels). Amber accent → garnet brand `#a3182f`, used only as a solid fill (primary add target, "Mettre de côté", "Reprendre…", selected-printing tag) plus its on-dark tint `#f27a8e` for current state (nav underline, active entry field, selected printing outline, set-lock chip). A 2px garnet rule tops the top bar and the resume card. Red never fills a panel or a list line.
- **Brand vs error vs condition.** Errors ("Échec", retry) are coral `#ff9a72`, never filled: icon + text + left marker on a neutral tint. A filled dark garnet target and a light coral outline cannot be confused, by luminance as well as hue. PL is tangerine `#f2895e`, PO brick `#d65a45`, and the condition badges always carry the code text. Session line states now use a 2px left marker (success, danger, warning), which keeps red out of list rows except for errors.
- **Foil.** Gradient changed from cyan / violet / pink to cyan / lavender / pale gold, with no pink, so foil never reads as red.
- **Typography.** Inter + JetBrains Mono → **Bricolage Grotesque** (card name, session and resume titles, banner card name, "+1" / "Foil +1" figures, brand) + **IBM Plex Sans** (all UI, set codes, collector numbers and shortcuts with `tabular-nums lining-nums`). Bricolage Grotesque (semibold/bold, optical size auto) gives titles a distinctive, modern grotesque voice that stays legible in bold on dark; it replaced Fraunces, whose serif was rejected in review. Plex Sans is a sturdy grotesque with true tabular figures and distinct `1/l/I` for codes. Labels are small sentence-case semibold text. Uppercase was tried and rejected because Chrome exposes `text-transform` in accessible names ("ÉTAT" instead of "État").
- **Surfaces and borders.** Panel radius 8px → 5px, hairline borders, a 1px top inner highlight instead of shadows. One shadow only, under the preview card. Prices and resume facts sit between hairline rules. Control borders use a dedicated `--tnt-color-border-control` token (≥ 3:1), and decorative rules stay subtle.
- **Buttons.** Primary = garnet fill + 1px inner `#e0566a` edge (the fill alone is 2.5:1 against the page; the edge brings the boundary to 5:1). Secondary = neutral control fill + 3:1 border. Foil target = 1px foil-gradient border.
- **Motion.** Colour changes are instant. The only animation is a `transform: scale()` press feedback on add targets and printings, removed under `prefers-reduced-motion`.
- **Layout-preserving fixes (CSS only), also present in v1:** at 1366×650 the set-lock preview card touched its panel edge (art height now `100dvh - 16rem`); below 768px the language selector overflowed by 10–33px (the redundant "FR" badge is hidden inside the selector, "Français" stays). Add targets are `flex: none`, so typography can never compress them.

## Verification

Checked in Chromium at 1366×650, 768, 390 and 320 px for all four variants: no horizontal page scroll, no clipped content in overflow containers, no control whose content overflows, no page scroll at 1366×650 (only the session list and the picker scroll). Add target, stepper, selector, lock and field heights are identical to v1 at every width, and the focus order is identical (same DOM). No orphan class, no hard-coded colour outside `:root`, no `var(--tnt-primitive-*)` outside the token tiers.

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

## Tokens

- Tier 1 `--tnt-primitive-*`: warm neutral scale (1000 → 50), garnet (950, 700, 600, 400, 300), coral, amber, jade, condition hues (teal, lime, yellow, orange, tangerine, brick), foil stops (cyan, lavender, gold), etched silver.
- Tier 2 semantic: `--tnt-color-bg-*`, `--tnt-color-text-*`, `--tnt-color-border-{subtle,default,control,focus}`, `--tnt-color-accent{,-hover,-edge,-text,-subtle,-foreground}`, `--tnt-color-status-*`, `--tnt-color-condition-*`, `--tnt-color-foil-*`, `--tnt-color-etched`, `--tnt-color-card-frame`, `--tnt-font-{sans,display}`, `--tnt-type-*` (adds `2xs`), `--tnt-tracking-{caps,label}`, `--tnt-spacing-*`, `--tnt-radius-*` (max 0.5rem = `rounded-lg`), `--tnt-duration-fast`.
- Tier 3 component: control heights, add target heights, session width, `--tnt-topbar-rule`, `--tnt-panel-{bg,border,edge}`, `--tnt-button-primary-{bg,bg-hover,fg,edge}`, `--tnt-foil-border`, `--tnt-card-hero-shadow`, `--tnt-focus-ring`, `--tnt-line-marker-width`.
- Fonts via Google Fonts: Bricolage Grotesque (opsz 12–96, wght 500–800) and IBM Plex Sans (400–700).

## Benchmark sources

Throw-away captures at 1440×900 (`.scratch/benchmark-v2/`, not versioned), analysed from the images. Blocked: Moxfield and Cardmarket (Cloudflare), Secret Lair and Courtyard (403). Also looked at, not retained: Netflix, Scryfall, Archidekt, Goldin (light theme), Ferrari.

| Family | Source | Palette / type / density / surfaces / product image | Kept | Rejected |
| --- | --- | --- | --- | --- |
| MTG / TCG tool | [17lands card data](https://www.17lands.com/card_data) | Charcoal `#1f1f1f`–`#2b2b2b`, default sans, very dense grid, card tiles with a coloured left stripe | Left stripe as a state marker on session lines | Bootstrap greys, blue links, low hierarchy |
| MTG / TCG tool | [ManaBox](https://manabox.app/) | Warm charcoal, amber accent, rounded tiles with a coloured stripe per binder, right-aligned values | Warm (not blue) dark neutrals, right-aligned tabular prices | Large radii, amber accent (already v1's) |
| MTG / TCG shop | [TCGplayer search](https://www.tcgplayer.com/search/magic/product?q=ragavan) | Light, card art in a thin frame, big bold price with small currency, green market price | Price as the strongest figure next to the art | Light theme, electric-blue CTA |
| MTG / TCG game | [MTG Arena](https://magic.wizards.com/en/mtgarena) | Deep black, orange-red reserved for one CTA, display caps | Red reserved for a single primary action per view | Gradient pill button with glow |
| Premium collectibles | [Alt](https://www.alt.xyz/) | Near-black stage for graded cards, serif display headline, small grey caps metadata, hairline dividers | Serif display for titles, hairline rules, product on a dark stage | Purple CTA, red used for countdowns (reads as error) |
| Premium collectibles | [Fanatics Collect](https://www.fanaticscollect.com/) | Light page with very dark oxblood feature tiles | Very dark garnet as the "subtle" brand tint (`#2a0f14`, set-lock chip) | Light page, violet gradients |
| Red on dark, game | [Valorant](https://playvalorant.com/en-us/) | `#ff4655` only on CTAs, strict rectangles, condensed caps | Strict, low-radius rectangles; red only where the action is | Condensed caps everywhere (unreadable on long card names) |
| Red on dark, game | [Diablo IV](https://diablo4.blizzard.com/en-us/) | Dark blood-red primary with a lighter red hairline, warm brown-black neutrals, bordered dark secondary | Dark red fill + lighter inner edge for the primary; warm blacks | Grunge textures, serif caps in UI |

The alternative directions B "Carmin signal" (Geist, graphite, vivid carmine) and C "Rubis sur ardoise" (Manrope + Plex Mono, slate + ruby) were proposed and not built. They are recorded outside the repository for a possible `v3`.

## Simplified or faked

- Same as v1: prices, set membership and collector numbers are sample data; selectors, palette, shortcuts panel and user menu are shown closed; no JS.
- Hover and press states exist in CSS but are not frozen in any variant.

Disposable visual-iteration artifact, outside the spec-driven gates — no story needed, not a production reference. Downstream spec or design skills consume the consolidated output.

## Change log

- **Session line thumbnails** (mixed-batch, set-lock, 
ot-found): each session line now shows a 3rem card thumbnail (63:88) in a new first grid column. Lines have the real MH2 #138 art for Ragavan; every other line uses a neutral dashed placeholder, since only Ragavan illustrations exist in ssets/. The set-aside line also has a placeholder. --tnt-session-width goes from 21rem to 25rem (also in esume-session) so names and badges keep their room; the printings column absorbs the difference and already scrolls/wraps. Applies at all sizes (the thumbnail stays on mobile).
- `set-lock.html` lines (Fury MH2 #126, Dragon's Rage Channeler #130, Urza's Saga #259, Endurance #171, Grief #88) also use the real illustrations in `assets/`.
- **Session line layout**: the two info rows next to the thumbnail are now packed at the top (`grid-template-rows: auto auto 1fr`, `align-items: start`) instead of spreading across the thumbnail height; any spare height stays below. The undo/retry control remains vertically centred. Same at all sizes.
- **Display font**: Fraunces → Bricolage Grotesque (`--tnt-font-display`, Google Fonts `opsz 12..96, wght 500..800`) in all four variants. Fallback stack: IBM Plex Sans, system sans-serif.
- **Brand mark**: the top bar shows the shop logo (`assets/logo.png`, white mark on transparent, 1.85rem tall) immediately before the word `TNT`. The word `Market` is gone; `Back-office` stays. Same in all four variants and at every width (the tag is still hidden below 1024px, the logo stays).
- **Session line hierarchy** (`mixed-batch`, `set-lock`, `not-found`; same markup change in all three). Reading order is now: (1) card name, semibold, primary colour, with the price right-aligned on the same row (or the `Échec` status for a failed line); (2) a quieter meta row: set code and collector number as plain muted text (`DMU · #107`, no box), then the condition, language and finish badges, then the quantity `×N` pushed to the right. Badges inside a session line drop to regular weight (400) at 1.125rem tall, with secondary text colour (the condition keeps its coloured dot, the foil keeps its gradient border); only the card name and the quantity stay semibold. Rationale: the name is what the eye scans to find a line, badges are attributes to verify, so they must stay readable but never compete with it. Status labels (`Échec`, `À résoudre`) stay semibold because they signal a state. Badges outside the session list (preview, banner, printings) are unchanged.
- **Global hierarchy pass** (all four variants; weights only, no layout change). Principle: the thing the user scans for or acts on carries the weight, attributes to verify stay readable but quiet.
  - Shared badges (set code, condition, language, finish) 600 → 500 everywhere (printings, preview, banner, resume facts, selects); in session lines they stay at 400, one step lower, because that list is dense and scanned by name.
  - Printing captions: collector number 600 → 500 (preview meta, picker).
  - Field labels above the entry bar (Set, Carte, État, Langue, Finition) 600 → 500, so they no longer compete with the field values.
  - Resume card: the facts list was inverted (labels 600, values 500). Labels are now 400 muted, values 600.
  - Secondary actions (`Nouvelle session`, `Annuler` in the banner) 600 → 500, so the primary action (garnet fill) is the only heavy button in its group.
  - Status and micro labels (`Échec`, `Dernier ajout`, stepper value, nav counter, quantity `×N`) 700 → 600: three weights remain in the page (400 / 500 / 600), 700 is gone.
  - Deliberately unchanged: display titles, card name, price, `+1` / `Foil +1` add targets, primary buttons, panel titles, `À résoudre` button. They already carry the right level.
- **Info badges and shortcut keys at regular weight** (all four variants). Condition, language, finish, set code and the nav counter now use weight 400 everywhere (was 500 after the previous pass, 600 before). Keyboard shortcut badges (`.se-kbd`: `Ctrl K`, `Alt+S`, `Entrée`, `Maj+Entrée`, `Ctrl+Z`, arrows) are 400 too. The summary line inside the two big add targets (`Normal · NM · FR`, `Foil · NM · FR`) is 400. Buttons keep their weight (add targets, `Foil +1`, `Annuler`, `Réessayer`, etc.). The collector number next to a set code (`#138`) and the quantity `×N` are text, not badges, and are unchanged.
- **Polish pass (consistency, alignment, multi-add UX)**, all four variants unless noted.
  - **Add targets**: both big CTAs now carry the same 1px transparent border, so `+1` and `Foil +1` have identical horizontal padding and their text/shortcut align on the same left and right edges (the foil gradient border had been adding 1px to one only).
  - **Atoms share one box model.** Info badges (set code, condition, language, finish) and key caps use a single rule: `height 1.25rem`, `padding-inline 0.375rem`, `line-height 1`, no letter-spacing (trailing tracking was pulling the text left of centre), centred with flex on both axes, radius `sm`, 2xs text, weight 400. Key caps no longer use a 2px bottom border (it pushed the label up); the pressed look is an inset 1px bottom shadow, so the label is truly centred. Small buttons (`add-mini`, `Réessayer`, `Terminer la session`, `À résoudre`, `Annuler`, `Ajouter`) are flex-centred with `line-height 1`. Size ladder: badge 1.25rem (1.125rem in dense session lines) → small button 1.75rem → medium 2.25rem → large 2.75rem → field 3rem → add targets 3.5rem / 4.5rem; radius `sm` for badges and small buttons, `md` for controls and panels. This is the scale to turn into design-system tokens.
  - **Panel "Impressions" renamed "Versions"** (title, list label, hints, set-lock copy, screen-reader labels).
  - **Versions grid alignment**: each caption reserves two rows (set code + number, then the treatment such as `Borderless`), so the `+1` / `Foil +1` row sits at the same height in every card whether or not a treatment exists. The "Pas de version normale" reason stays below the buttons and no longer shifts them.
  - **`À résoudre` session line** now has a light warning-yellow tint (8%), consistent with the success tint on the last added line and the danger tint on the failed line.
  - **Multi-add (`Plusieurs exemplaires`)** (`mixed-batch`, `set-lock`): the block now says what is added. A two-option segmented control picks the finish (`Normal` selected, `Foil` with the foil border when selected), then the stepper (full width, `−  3  +`), then a full-width button whose label is two lines: `Ajouter ×3` and `Normal · NM · FR`, the same summary pattern as the big CTAs. In the frozen state `Normal` is selected; choosing `Foil` would read `Ajouter ×3` / `Foil · NM · FR`.
- **Add targets, same padding**: `Foil +1` now has the same height (4.5rem, desktop and 3.5rem on mobile) and the same title size as `+1`, so both have identical vertical and horizontal padding (the previous version only matched the border).
- **Locked values model (État, Langue)**. The two top dropdowns are the *locked values* for the whole entry session: they are set once and apply to every add, so the user does not re-pick them. They carry a lock icon in their label (open lock when empty) and an empty one reads `À chaque ajout` instead of a value. The `Finition` dropdown is removed: finish is chosen by the button itself (`+1` = Normal, `Foil +1` = Foil, `Maj+Entrée` = Foil, the Normal/Foil switch for multi-add), so a global finish setting only duplicated that. It is also gone from the resume card (`Valeurs verrouillées`: NM, FR).
- **Say what is added, next to each add area.**
  - Versions panel (`mixed-batch`, `set-lock`): a context strip under the title reads `🔒 Ajout en NM FR · verrouillés`, right above the `+1` / `Foil +1` buttons. Their accessible names also include the locked values (`+1 MH2 #138 Normal, NM, FR`).
  - Preview section: `Ajout en : NM FR` (lock icon), then the finish in each button's summary line as before.
- **When nothing is locked (`unlocked.html`)**: each version card shows a single `+ Ajouter ⌄` trigger instead of `+1` / `Foil +1`. It opens a compact popover anchored under the trigger (18rem wide; fixed to the bottom of the screen on mobile, where the list scrolls horizontally): one row of État chips (MT NM EX GD LP PL PO), one row of Langue chips (FR EN DE ES IT), then `+1` (garnet) and `Foil +1` (foil border) side by side. The last used État and Langue are preselected, so the common case is open, then one click on `+1` or `Foil +1`. If only one of État / Langue is locked, the popover only shows the missing row. No lock hint appears in the Versions panel in this state; the top fields (open lock, `À chaque ajout`) carry that. The popover is anchored to the card 1 trigger in the frozen state; a real one would clamp to the panel edge. In the preview section the add summary reads `Normal · état, langue ?` with dashed `état ?` / `langue ?` badges; clicking those buttons would open the same popover on the button.
- **Locked fields show a full badge**: when État or Langue is locked, the field contains the whole value as a badge (`● NM · Near Mint`, `FR · Français`) with a cross that removes the lock; the chevron at the right edge still opens the list to change it. On mobile the long name is hidden and the badge keeps the code, and the two fields share the row.
- **Add targets (`+1` / `Foil +1`)**: vertical padding is now `1rem` on both (`0.75rem` on mobile) with a `5.25rem` minimum height (`4.5rem` on mobile), instead of a fixed height; the two summary lines are 0.25rem apart.
- **Popover scroll fix**: the `+ Ajouter` popover was clipped by the scrolling versions list (and created a scrollbar). On desktop (≥ 1024px) the list stops scrolling while a popover is open (`:has(.se-popover)`) so the popover floats freely; on tablet and mobile (< 1024px) it is fixed to the bottom of the screen. `color-scheme: dark` is set on the page so native scrollbars match the dark theme (the white scrollbar was the browser default).
- **Foil surface**: the foil add targets (`Foil +1` in the centre, `Foil +1` in the Versions cards and in the popover) now have a dark tinted fill that follows the foil border: a 110° gradient mixing the three foil colours (cyan, lavender, pale gold) at 12% into the control background (20% into the raised background on hover). Tokens `--tnt-foil-surface` / `--tnt-foil-surface-hover`, defined next to `--tnt-foil-border`. Applied in all variants.
- **`+ Ajouter` icon**: the plus is an SVG icon (`#i-plus`, 0.875rem) and the gap to the label is `0.5rem` instead of a typed `+` glued to the text.
- **Unlocked state, centre column** (`unlocked`, `unlocked-center`): the two big targets and the multi-add button get the same popover pattern. A chevron next to the shortcut hint (`Entrée` / `Maj+Entrée`) on `+1` and `Foil +1`, and at the right edge of the `Ajouter ×3` button, shows that a click opens État and Langue first. The popover is anchored under the clicked button and right-aligned to stay inside the centre panel (`unlocked-center` freezes it open on `+1`); it holds the État row, the Langue row (last used preselected) and one full-width confirm button (`+1 · Normal`, `Foil +1` or `Ajouter ×3 · Normal`). The summary line of each target reads `Normal · à préciser` / `Foil · à préciser` instead of a locked State and Language. On tablet and mobile the popover is fixed to the bottom of the screen.
- **Shortcut badge on `Foil +1`**: the key cap inside the Foil add target now follows the shared key cap atom (visible border, bottom inset line) instead of blending into the tinted foil fill: control background, control-strength border and a matching bottom line. The key cap in the garnet `+1` target keeps its transparent look but gets the same bottom line (50% of the button foreground) so both targets read as the same component.
- **Versions grid spacing** (all variants): column gap 0.5rem → 1rem, session column 25rem → 24rem to keep three cards per row, and the `+ Ajouter` trigger is more compact (0.25rem side padding, 0.75rem plus icon) so the buttons no longer touch each other.
- **Hint above the search field**: `Entrée`, `Maj+Entrée` and the four arrows (and `Ctrl+Entrée` in the not-found state) are now mini key caps (1rem high) followed by their label (`ajouter`, `Foil`, `versions`, `mettre de côté`) instead of plain text with colons.
