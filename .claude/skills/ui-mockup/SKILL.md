---
name: ui-mockup
description: >
  Generates a static, self-contained HTML+CSS mockup of one specific state of
  an app page — from an existing app page (following its real markup,
  classnames, and design tokens), from an existing mockup under
  specs/mockup/** (to iterate on its visual style or state), or from
  instructions alone when neither exists yet. For fast UI/UX iteration on
  visual/layout decisions. Not for production code (downstream spec or design
  skills consume the consolidated output).
  Manual invocation only — invoke via /ui-mockup, never triggered
  automatically from natural-language phrasing.
disable-model-invocation: true
argument-hint: "<page/route/mockup path, a description of the state to freeze, or 'consolidate <page-name> [vN]'>"
---

# UI Mockup — Static HTML/CSS snapshot of a page state

## FIRST ACTION — show the user guide link

Before anything else on every invocation (before asking questions or touching files), show the user a link to the guide, as a **markdown link written directly in your reply — not inside a code block**, otherwise terminals will not make it clickable:

> 📖 **How to use this skill:** [Open the guide](file://<REPO_ROOT>/.claude/skills/ui-mockup/guide.html#mockup)

Rules:
- `<REPO_ROOT>` is the absolute path of the git repository root. Build a `file:///` URL (three slashes). On Windows it looks like `file:///C:/Users/.../.claude/skills/ui-mockup/guide.html#mockup`. Percent-encode spaces as `%20` (e.g. `Application Support` → `Application%20Support`); a raw space breaks the link. Keep the anchor `#mockup`.
- On the line right after, repeat the plain path in backticks as a fallback: `<REPO_ROOT>/.claude/skills/ui-mockup/guide.html`.
- Show it once per invocation, then continue normally.
- Template paths below are relative to the repository root: `.claude/skills/ui-mockup/templates/…`.

---

**Goal:** produce a disposable, zero-build HTML file that freezes one exact
visual state of an app page, so UI/UX decisions (layout, spacing, hierarchy,
copy) can be iterated on quickly without the app dev server, without
routing through app state, and without touching real app code.

**How it differs from the neighbouring skill:**

| Skill | Produces | For |
|---|---|---|
| `ui-prototype` | A clickable HTML/CSS/JS flow (one page, several states) or site (linked pages, shared data) | Validating **interaction feel** across a flow or across pages |
| **`ui-mockup` (this one)** | One frozen HTML+CSS snapshot per state | Iterating fast on **visual/UX** decisions for a specific page state |

**What does not change:**
- Output only under `specs/mockup/<shop>/<page-name>/`. Never write app code, never touch the project's application source directory (e.g. `app/` or `src/`).
- **Folder structure is fixed**: `specs/mockup/<shop>/<page-name>/v1/` (then `v2/`, `v3/`, ... for competing directions kept for side-by-side comparison) and `specs/mockup/<shop>/<page-name>/consolidated/` (the winning direction, populated only once a consolidation happens — see "Versioning and consolidation" below). Every state/variant HTML lives inside one of these, never directly under `<page-name>/`, and every page lives under a `<shop>/` folder.
- Each requested state = one static, self-contained HTML file. No state machine, no fetch, no business logic. JS only for purely cosmetic micro-interactions (hover/toggle preview), never required to understand the mockup.
- Never invent a new palette/design system when a real one exists — copy tokens and classnames from the real source.
- **No design system provided:** when the user gives no design-system instruction or input (no source page, no mockup to iterate on, no named design system/tokens file/brand/palette in the request), benchmark reference products and derive `--tnt-*` tokens — see "No design system provided — benchmark" below. Any explicit user instruction or input always wins.
- **Visible copy is French.** Labels, buttons, headings, empty states, notices, and any other text a user would read are French (the app's i18n values). Generated `README.md` files stay in English.
- **Responsive level is a scoping decision, not an afterthought**: one of `desktop-only`, `desktop+mobile`, `mobile-first` (see Step 1.5), recorded in the README as a `responsive:` line. Responsiveness is done in pure CSS (media queries) inside the same single HTML file — never via JS, never as separate per-device files.
- **Showcase page**: whenever a version folder (`v*/` or `consolidated/`) holds **two or more** variant HTML files, it also holds an `index.html` showcase generated from `.claude/skills/ui-mockup/templates/showcase.html` — see "Showcase page" below. `index.html` is tooling, not a variant: never treat it as a mockup to edit, list it as a variant, or screenshot it.
- Never route this through the spec-driven gates — no story required, no formal review. Disposable by design.
- Never commit automatically.

---

## ACTIVATION — detect the mode

**Shop first.** Mockups are grouped per shop: `specs/mockup/<shop>/<page-name>/…` (e.g. `tnt` — the pilot — or `ludotrotter`). Resolve `<shop>` before anything else:
- If the request names a shop, or a mockup path that already contains one, use it.
- Else, if exactly one shop folder exists under `specs/mockup/` (ignoring `.gitkeep`-only folders), say which one you assume.
- Else ask via `AskQuestion` (one option per existing shop folder, plus *other*). Never write directly under `specs/mockup/<page-name>/` (no shop level).
- A new shop is just a new folder under `specs/mockup/`; use a lowercase slug.

Test in this order — consolidation is an explicit command, so it runs first; then the mockup-iteration test is the most specific (a literal path under `specs/mockup/`):

0. **Consolidation mode**: the request starts with `consolidate` (or clearly asks to consolidate / pick a winner / « consolider »), e.g. `consolidate checkout v2`, `consolidate checkout`. Resolve `<page-name>` under `specs/mockup/<shop>/`, then:
   - If a version is named (`v2`), that folder is the winner.
   - If none is named and exactly one `v*/` folder exists, it is the winner — say so.
   - If none is named and several `v*/` folders exist, ask which one wins via `AskQuestion` (one option per `v*/` folder found on disk, plus *cancel*).
   - If no `v*/` folder exists (nothing to consolidate, or already consolidated), say so and stop.

   Skip Steps 1–5 entirely and run the **Consolidation** procedure in "Versioning and consolidation lifecycle" (below) with that winner.
1. **Mockup-iteration mode**: the request names, or resolves via Glob/Grep under `specs/mockup/`, a mockup that already exists (e.g. "improve the style of `specs/mockup/tnt/checkout/v1/step-2-review.html`", "propose another direction for this mockup", "improve the consolidated checkout mockup"). The source of truth is the existing mockup HTML itself, not app code — whether it currently lives under a `v*/` folder or under `consolidated/`.
2. **Source mode**: the request names a real file path (e.g. `app/checkout/page.tsx` or `src/pages/Checkout.tsx`) or route (`/checkout`) that exists in the repo.
3. **Instructions-only mode**: no existing page or mockup is named, or the named one doesn't exist yet — only a description of what should appear.

If unclear which mode applies (e.g. a route-sounding name that doesn't resolve to a file), check with Glob and Grep before asking the user — search `specs/mockup/<shop>/` first, then the project's application source directory (e.g. `app/` or `src/`).

**Ambiguity: multiple version folders already coexist without a consolidation** (e.g. `specs/mockup/tnt/checkout/v1/` and `specs/mockup/tnt/checkout/v2/` both present, `consolidated/` absent or older than both). This is a signal that a prior A/B comparison was never resolved. Do not silently pick one to edit — jump straight to "Versioning and consolidation lifecycle" (below) before doing anything else.

**Editing a mockup that only exists under `consolidated/`** (no `v*/` folder present): `consolidated/` is a generated snapshot, never hand-edited directly — its screenshot and design-system extraction docs would silently go stale otherwise. Start a new `v1/` seeded with a copy of `consolidated/`'s HTML, make the requested change there, and treat it as mockup-iteration mode from that point on. Say explicitly that you're doing this ("this reopens the consolidated checkout mockup as a new `v1/` for editing") so the user isn't surprised `consolidated/` didn't change immediately.

---

## STEP 1 — Scope (max 4 questions, ask only what can't be inferred)

1. **Target** — source page/route (source mode) or feature description (instructions-only mode). Usually already given by the activation; confirm only if genuinely ambiguous.
2. **State to freeze** — which conditional branch, which sub-components visible/hidden, which flags true/false (e.g. "step 2 with the order summary panel expanded and 2 flagged items"). If unspecified in source mode, default to the component's initial/default state and say so explicitly rather than blocking.
3. **Design system base** — source mode: the target page itself. Mockup-iteration mode: the mockup itself. Instructions-only mode: whatever the user named (a tokens file, a section, a brand, a palette); if they named nothing, run **No design system provided — benchmark** (see below) without asking, and say so in the reply.
4. **Output slug** — `<page-name>` for the folder, derived from the route/topic (e.g. `/checkout` → `checkout`). Confirm only if ambiguous.
5. **Responsive level (source and instructions-only modes — never in mockup-iteration mode)** — ask via `AskQuestion` whenever a *new* mockup is being created, i.e. every time the first `v1/` of a `<page-name>` is about to be written. Skip only if the request already states the level explicitly (e.g. "mobile-first", "desktop only"). Like the quick-fix/normal choice below, this is a deliberate design decision, so it does not count against the max-4 budget.

   Question: *"How responsive should this mockup be?"* — options:
   - **Desktop only** — a single desktop layout. Below the desktop breakpoint the page shows a clear *"This page is not available on mobile — please use a larger screen"* notice instead of the content. Fastest; right for back-office/internal tools or when only the desktop look is being decided. The notice text shown in the mockup is the French equivalent.
   - **Desktop + mobile (minimal)** — designed desktop first, then adapted with a real effort: single-column mobile layout *and* a presentable intermediate (tablet) layout, with real care for mobile readability and tap comfort. Not a pixel-perfect mobile redesign, but never a squeezed desktop either.
   - **Mobile first + desktop** — designed from the smallest screen up, with CSS written to current best practice (fluid/intrinsic layouts, flexbox/grid before breakpoints, accessibility rules for touch and small screens, see Step 3). Mobile gets the same design care as desktop.

   Mark one option "(recommended)" from context: in source mode, whatever the real page does (it has `@media` rules → at least `desktop+mobile`; mobile-first CSS → `mobile-first`; neither → `desktop-only`); in instructions-only mode, `desktop+mobile` unless the request points elsewhere (consumer-facing/e-commerce/"mobile app feel" → `mobile-first`; admin/back-office → `desktop-only`). The user decides.

   In mockup-iteration mode this question is **not** asked: the level is inherited from the mockup (see Step 2) and changing it is only done when the user explicitly requests it.
6. **New version or continue the current one? (mockup-iteration mode only)** — always ask explicitly via `AskQuestion`, before touching any file. Never infer this silently from wording alone — degree language ("a bit more", "slightly", "the button should be darker") or direction language ("modernise le look", "propose une autre direction", "benchmark et améliore") is a *hint* for which option to mark "(recommended)", never a substitute for asking.

   Build the options **dynamically from what's actually on disk** for this `<page-name>` — never hardcode `v2`:
   - Find every `specs/mockup/<shop>/<page-name>/v*/` folder and the highest existing version number `N`.
   - *"Continue v{N} — edit in place"*: this call's changes land in the existing `v{N}/`; the quick-fix/normal choice in item 7 follows.
   - *"Start v{N+1} — new version to compare against v{N}"*: creates a new sibling folder; both `v{N}/` and `v{N+1}/` get marked `PENDING DECISION` (see "Versioning and consolidation lifecycle").
   - Mark whichever option the language cues above suggest with "(recommended)", but always offer both — the user decides.

   Skip this question entirely when this is the very first mockup for this `<page-name>` (no `v*/` folder exists yet) — there's nothing to continue or compare against, so Step 3 creates `v1/` directly. This question counts against the max-4 budget above but is usually the only one needed once a mockup already exists.
7. **Quick fix vs normal (mockup-iteration mode, only when item 6's answer was "continue v{N}")** — once the user picks continuing the current version, always ask via `AskQuestion`: **quick fix** (edit in place, skip this call's README update and skip narrating the Step 4 checklist in the reply — just make the change and open the file) or **normal** (edit in place, same as today: full README update explaining what changed and why). Ask this every time, unconditionally — it's a deliberate process choice the user makes per-request, not an ambiguity to infer from wording ("vite fait" doesn't imply skip-the-docs forever), so it does not count against the max-4 budget above. Not asked when item 6's answer was "start v{N+1}" — a brand-new version folder has no prior README to skip updating.

If the initial request already answers all applicable questions, skip straight to Step 2. If multiple version folders already coexist for this `<page-name>` without a consolidation (see Activation), resolve via "Versioning and consolidation lifecycle" (below) before scoping any new change.

---

## STEP 2 — Read the real source of truth

**Source mode:**
- Read the page file end-to-end, then follow imports to read every sub-component actually mounted in the requested branch — not siblings that render in other branches.
- Identify the exact conditional that produces the requested state (e.g. a `step === 2` branch, an `error` overlay, an `open` flag on a panel, an `items.length > 0` check). Read that branch's JSX precisely — do not guess its shape from the component name.
- Read the CSS file(s) that style the target section. Find where the design tokens live: global (`:root`, a theme config, a tokens file) or scoped per section (e.g. a `.checkout-root { --tnt-accent: ...; }` block). Copy that token block and the custom classnames verbatim — never reinvent a palette when one already exists.
- Check how the section loads its fonts (e.g. a framework font loader or a stylesheet) and reproduce the same fonts via standard Google Fonts `<link>` tags, so the mockup stays visually faithful without depending on the app's font pipeline.
- Find the project's **real breakpoints**, in this priority order: (1) a Tailwind config in the project (`tailwind.config.{js,ts,cjs,mjs}`, or the `@theme` / `--breakpoint-*` variables in the Tailwind v4 CSS entry file) — use its **custom** `screens` / breakpoints when it defines any, otherwise Tailwind's defaults (`sm 640px`, `md 768px`, `lg 1024px`, `xl 1280px`, `2xl 1536px`); (2) other theme/token files or existing `@media` rules in the target section's CSS; (3) only if none exist, the defaults below. Note how the target section behaves at each (what collapses, stacks, hides). The mockup reuses those exact values and behaviors, and the README records which source they came from — never invent breakpoints when the project has them.

**Instructions-only mode:**
- If the user pointed to a design anchor (an existing section, a tokens file, a brand/palette), read its CSS the same way as above to inherit real tokens/typography/spacing instead of inventing new ones.
- If the user gave **no** design-system instruction or input, use **No design system provided — benchmark** (next section). Do not go hunting for a "closest section" in the repo to override it.

**Mockup-iteration mode:**
- Read the existing mockup HTML directly end-to-end — it's already self-contained, there are no imports to follow. This file *is* the source of truth, not app code.
- When Step 1.6 resulted in starting a new version folder (`v{N+1}/`) for a broad new direction, benchmark before rewriting. Look at how comparable products solve the same *kind of screen* (the project typology: back-office, dashboard, e-commerce checkout, onboarding, data table, etc.) via `WebSearch` and `WebFetch`. Note concrete takeaways about information architecture, layout structure, navigation, user flow, content hierarchy, interaction patterns (filters, empty/error/loading states, bulk actions, progressive disclosure) and microcopy.
  - **When a design system is in force** (the source's tokens, or an explicit user instruction): benchmark **UI/UX ideas only, not visual style**. Do **not** benchmark or import palette, typography, spacing scale, radius, shadows or component skin — those stay untouched.
  - **When the mockup was built by benchmark** (`design system: benchmarked` in its README, no design system in force): the new direction may also re-benchmark visual style (palette, typography, density, radii, shadows, product-image treatment, component skin) using the same procedure as "No design system provided — benchmark", and record the new sources.
  - Skip this when continuing the current version (`v{N}/`) — there's nothing to benchmark for "make this button darker."
- Read the mockup's own README for prior context (what's faked, which design-system section the tokens came from) so a new variant doesn't drift from that anchor without saying so.
- **Determine the responsive level** from the README's `responsive:` line; if absent (older mockup), infer it from the HTML (no `@media` → `desktop-only`; `max-width` queries → `desktop+mobile`; `min-width` queries on top of mobile base styles → `mobile-first`) and state the inference. A new `v{N+1}/` inherits the level of `v{N}/` unless the user asks otherwise. Raising/lowering the level (e.g. "make it responsive now") is allowed only on explicit request, and is treated as a normal (not quick-fix) change.

---

## No design system provided — benchmark

Use this only when the user gave no design-system instruction or input: no source page, no existing mockup being iterated, and nothing in the request naming another design system, tokens file, brand, palette or style direction. Typically instructions-only mode with a plain feature description. If the user gave any such instruction or input, follow it and do **not** benchmark a new visual system (do not mix the two).

1. **Infer the product type** from the request (for example a trading-card marketplace, a back-office, or a dashboard). Ask once, via `AskQuestion`, if the type is ambiguous. Do not ask when it is already clear.
2. **Study references.** With `WebSearch` and `WebFetch`, look at 3 to 5 reference products of the same type. Note palette, typography, density, radii, shadows, product-image treatment, and component style.
3. **Derive a minimal, coherent token set** in the mockup's inline `<style>`:
   - primitives `--tnt-primitive-*`;
   - semantics `--tnt-*` — components use semantic tokens only, never primitives and never hardcoded hex;
   - maximum radius equivalent to `rounded-lg`;
   - WCAG contrast (4.5:1 text, 3:1 large text and UI);
   - fonts loaded through Google Fonts `<link>` tags.
4. **README.** Write a line `design system: benchmarked`, with the source URLs and what was kept or rejected.

Breakpoints: the benchmark defines none — use the Tailwind defaults / the skill's defaults per Step 2, and say so in the README.

---

## STEP 3 — Generate the HTML

- One self-contained HTML file per requested state/variant: inline `<style>` in `<head>`, no external CSS/JS dependency, no CDN framework.
- Classnames and token values copied verbatim from the source (source mode) or following the same per-section scoping pattern under a new root class derived from `<page-name>` (instructions-only mode).
- Google Fonts `<link>` tags matching the source section's fonts, when applicable.
- **Visible copy is French** (labels, buttons, headings, notices, empty and error text). Do not leave English UI strings in the mockup.
- Realistic example data — never lorem-ipsum-style placeholders, they hide real layout/text problems. For image slots, reuse sample/placeholder images already in the project if any (look for an existing images/assets/fixtures folder) and reference them by relative path; otherwise use a neutral inline SVG or CSS block sized like the real image, labelled with what it stands for — never hotlink random external images.
- **Responsive implementation** (per the level from Step 1.5, or inherited in mockup-iteration mode) — always include `<meta name="viewport" content="width=device-width, initial-scale=1">`, and implement it in pure CSS inside the same file:
  - `desktop-only`: the desktop layout is the only layout. Below the desktop breakpoint (the project's `lg`/`md` equivalent, default `1024px`) hide the page content and show a centered, accessible notice (`role="status"`, readable text, short explanation that this page is not available on mobile and to use a larger screen). The notice is in French. Pure CSS (`@media (max-width: …)` toggling a notice block and the page container). Viewport meta still included.
  - `desktop+mobile`: desktop styles are the base, adapted down in **two steps**, with real effort at each — never a desktop layout merely squeezed. Mobile (below the project's `md`, default `768px`): single column, stacked panels, nav collapsed to a compact bar/menu icon (closed state hardcoded), tables become stacked cards or scroll inside their own container, full-width controls, comfortable tap targets. Intermediate/tablet (about `768px`–`1024px`): a presentable in-between layout (e.g. 2 columns instead of 3–4, narrower side panels or panels moved below, adjusted gutters and type sizes) — it must look intentional, not like broken desktop. Prefer fluid techniques (flex/grid wrapping, `clamp()`) so the in-between sizes hold up without a breakpoint per device.
  - `mobile-first`: base styles are the mobile layout; enhance upward with `@media (min-width: <bp>)` only where the layout *genuinely* changes (tablet, then desktop). CSS must follow current best practice:
    - **Fluid before breakpoints**: let the layout adapt intrinsically first — flexbox (`flex-wrap`, `flex: 1 1 <basis>`, `gap`) and grid (`repeat(auto-fit, minmax(min(100%, 16rem), 1fr))`) — and add a breakpoint only for structural changes (nav pattern, column count, panel placement). Fluid type and spacing with `clamp()`; `min()`/`max()` for widths; `max-width` + `width: 100%` instead of fixed widths; `aspect-ratio` for media; logical properties (`margin-inline`, `padding-block`) where natural. Breakpoints expressed in `em`/`rem`, not device-named; never target specific devices.
    - **Container-aware components**: use container queries (`container-type: inline-size` + `@container`) for components reused in different-width parents (cards, side panels) when it avoids breakpoint hacks.
    - **Touch & ergonomics**: tap targets at least 44×44 CSS px (WCAG 2.5.5 AAA target; 24×24 is the WCAG 2.2 AA floor, 2.5.8) with spacing between adjacent targets; primary actions in the thumb zone (bottom, e.g. a sticky action bar) when relevant; no hover-only information or actions (every hover affordance has a visible/tap equivalent); `touch-action`/`overscroll-behavior` set deliberately for scrollable panels; `:active`/`:focus-visible` states as visible as `:hover`.
    - **Readability**: body text ≥ 16px (`1rem`) with `line-height` ~1.5 and line length ≤ ~75ch; sizes in `rem`/`em` so user font-size preferences and zoom are respected (never block zoom: no `user-scalable=no`, no `maximum-scale`); form inputs ≥ 16px to avoid iOS zoom-on-focus; WCAG contrast (4.5:1 text, 3:1 large text/UI) at every size.
    - **Accessibility**: logical DOM/reading order identical to visual order (do not reorder with `order`/`grid` in a way that desyncs focus order — reorder in markup instead); semantic landmarks (`header`, `nav`, `main`, `footer`) and one `h1`; collapsed navigation uses a real `<button>` with `aria-expanded`/`aria-controls` and an accessible name (closed state hardcoded); visible `:focus-visible` outlines; `<label>` for every input with the right `type`/`inputmode`/`autocomplete`; icons-only controls have `aria-label`; no information conveyed by color alone; respect `prefers-reduced-motion` (and `prefers-color-scheme` if the project supports it); honor safe areas (`env(safe-area-inset-*)`) for fixed bars; use `dvh`/`svh` instead of `100vh` for full-height sections.
    - **Content priority**: order content by mobile priority (the main task first), not just the desktop order stacked; tables, long lists and dense toolbars get an explicit mobile treatment (stacked cards, horizontal scroll *inside* its own container, overflow menu).
    - **Robustness**: images/video `max-width: 100%; height: auto`, `min-width: 0` on flex/grid children that hold long text, `overflow-wrap: anywhere` on user-generated strings, no horizontal page scroll at any width from 320px up.
  - Applies to all levels: both layouts use the same markup and classnames (a responsive-only element, e.g. a mobile menu button, is hidden/shown by CSS, not by JS); any state that only exists on one screen size (e.g. an open mobile menu) is not frozen unless the user asked for it; no horizontal page scroll at any supported width.
  - Never add a device frame/preview chrome inside a mockup HTML file — the file itself stays plain. Device switching (desktop/tablet/mobile) lives only in the separate `index.html` showcase page (see "Showcase page"), or the user resizes the browser window / uses DevTools.
- The requested state is hardcoded directly in the markup (no JS to reach it). Optional cosmetic-only JS is fine (e.g. a hover preview toggle) but must never be required to see the intended state.
- **First mockup ever for this `<page-name>`**: always starts at `specs/mockup/<shop>/<page-name>/v1/<variant-slug>.html` — never write directly under `<page-name>/` or into `consolidated/`. This holds even when there's no comparison in play yet; `v1/` is simply "the current, not-yet-consolidated direction." Step 1.6 is skipped in this case, so there's no "continue vs new version" choice to act on here.
- **If Step 1.6's answer was "continue v{N}"**, edit that file in place in its current `v{N}/` folder according to the new instructions instead of regenerating from scratch — this is what makes rapid iteration actually rapid.
  - **Propagate across screen sizes**: every change is applied to *all* layouts the mockup's responsive level covers, wherever it is relevant — e.g. recolouring a button changes it everywhere; adding a column to a table also decides how that column behaves on mobile (hidden, stacked, moved into a detail row); a spacing change checks the mobile spacing too. If a change is genuinely desktop-only or mobile-only (e.g. "the sidebar should be wider"), apply it to the matching breakpoint only and leave the others untouched. When the right mobile treatment of a requested change is not obvious, pick the simplest sensible one and say so in one line rather than blocking. This also holds for quick fixes.
  - **Quick fix** (see Step 1.7): make the edit, then go straight to Step 4 — skip narrating the verification checklist and skip the Step 5 README update for this call. Still append one line to that `v{N}/` folder's `.quick-fixes.md` scratch log (create it if absent) — timestamp-free, just `- <what changed>` — so it isn't lost.
  - **Normal**: proceed to Step 4 and the full Step 5 README update as usual.
- **If Step 1.6's answer was "start v{N+1}"**, do not overwrite `v{N}/` — create the new sibling `specs/mockup/<shop>/<page-name>/v{N+1}/` containing the new variant, so both can be opened side by side for comparison. See "Versioning and consolidation lifecycle" below for how this folder must be marked and eventually resolved — it is scratch space for a decision in progress, not a permanent parallel version.

---

## STEP 4 — Verify before handing back

```powershell
Start-Process specs/mockup/<shop>/<page-name>/<version-folder>/<variant-slug>.html
```

- Confirm every custom classname used in the markup has a matching rule in the same file's `<style>` block — no orphan classes.
- Confirm the frozen state actually matches what was requested (right branch, right sub-components visible/hidden).
- Confirm visible copy is French.
- Confirm the responsive level is honoured, at representative widths: mobile ≈ 390px (and 320px for `mobile-first`), tablet ≈ 768px (`desktop+mobile` and `mobile-first`), desktop ≈ 1280px. `desktop-only`: the "not available on mobile" notice shows at mobile/tablet widths and the desktop layout is untouched. Other levels: no horizontal overflow, nothing clipped or overlapping, the intermediate tablet layout looks intentional. When Playwright is available (`pnpm dlx playwright --version`), check with throw-away screenshots, e.g. `pnpm dlx playwright screenshot --viewport-size=390,844 --full-page "file:///$((Get-Location).Path -replace '\\','/')/<file>.html" .scratch/<name>-mobile.png`, and look at them; otherwise reason from the CSS. Fix problems before handing back (the quick-fix reply stays short, but the check still applies to the part that was changed).
- **Showcase refresh**: if the version folder now holds two or more variant HTML files, create or update its `index.html` per "Showcase page" before opening anything. When a showcase exists, open `index.html` (deep-linked to the variant just touched with `#<variant-slug>`) instead of the bare variant file; a single-variant folder has no showcase and opens the variant directly.
- **Always open the file(s) just written or edited** — the one just produced in Step 3, whichever mode was used (source, instructions-only, mockup-iteration in place, or the new sibling version folder). If a new version folder was created for comparison, open both the new variant and the prior version so they land side by side for the user to judge. Do this as the last action before handing back — the user should never have to ask "can you open it." This applies unconditionally, including in **quick fix** calls — opening the file is never skipped, only the checklist narration and the README update are.
- **Quick fix**: don't narrate this checklist in the reply — just confirm the edit happened and open the file. Keep the response to a sentence or two.

---

## STEP 5 — Output and README

- Path: `specs/mockup/<shop>/<page-name>/<version-folder>/<variant-slug>.html` — one file per variant (`variant-slug` defaults to `default` when nothing specific was requested), `<version-folder>` is `v1/`, `v2/`, ... while a direction is being iterated on, or `consolidated/` once a decision has been made (see "Versioning and consolidation lifecycle" below). Never write a variant HTML directly under `specs/mockup/<shop>/<page-name>/`.
- `specs/mockup/<shop>/<page-name>/<version-folder>/README.md` — one README per version folder (including `consolidated/`), in English, created on first call into that folder, updated on later calls into the same folder **except quick fix calls** (see Step 3 quick-fix branch), which log to that folder's `.quick-fixes.md` instead:
  - list of variants present in this folder and what each one freezes (plus a line noting `index.html` is the showcase page, when present)
  - `responsive:` line near the top — one of `desktop-only` | `desktop+mobile` | `mobile-first` — plus the breakpoint(s) used (e.g. `responsive: mobile-first (768px, 1024px)`) and where they came from (project's real breakpoints vs. defaults). Later calls and the `ui-prototype` / `ui-prototype-style-sync` skills read this line.
  - which page/section the design tokens were copied from (or, when the mockup was benchmarked, a `design system: benchmarked` line with the source URLs and what was kept or rejected; or note if no anchor existed)
  - what was simplified or faked (e.g. "upload not wired, static thumbnails instead")
  - reminder: disposable visual-iteration artifact, outside the spec-driven gates — no story needed, not a production reference. Downstream spec or design skills consume the consolidated output.
  - `consolidated/README.md` only: the `consolidated_on:` line, written at consolidation (see "Versioning and consolidation lifecycle")
- **On a normal call, before writing a `v*/` folder's README**: check for that folder's `.quick-fixes.md`. If present, fold each logged line into the README update as part of this call's "what changed" record (so nothing quick-fixed is lost), then delete `.quick-fixes.md` — it's a scratch buffer, not a permanent artifact alongside the README.
- **If a new version folder (`v2/`, `v3/`, ...) was created this call for comparison**, its README must lead with a `⚠ Comparison status: PENDING DECISION` section (see below) plus a delta summary against the prior version folder (what changed and why — UI/UX ideas benchmarked and their sources, trade-offs), not just the variant list.
- Never commit automatically. If asked to commit, treat `specs/mockup/**` like any other change — check `git status` first, stage only the relevant mockup files.
- `consolidated/` (populated only once a consolidation happens) also holds `<variant-slug>.png` (full-page desktop screenshot; plus `<variant-slug>.mobile.png` when the level is not `desktop-only`), `design-tokens.md` + `design-tokens.json`, and `design-components.md` (see "Design-system extraction" below). Mention all of these next to the corresponding variant in `consolidated/README.md`'s variant list so none is mistaken for stray output. Also list `index.html` (showcase) there when present.

---

## Showcase page

A browsable `index.html` that lets the user flip through every variant of a folder quickly. It applies to **every version folder** (`v1/`, `v2/`, ... and `consolidated/`) that holds **two or more variant HTML files**. A folder with a single variant gets none (delete a stale `index.html` if the folder drops back to one variant).

**What it provides** (all already implemented in the template, do not rewrite it):
- a sidebar listing the variants; ← / → keys and buttons to switch; `F` toggles fullscreen, `Esc` exits;
- desktop / tablet (820px) / mobile (390px) icon buttons, desktop by default;
- an in-page "fullscreen" (fills the browser viewport, never the browser's own fullscreen API) with an opaque, accent-bordered overlay bar: previous/next, variant picker, device icons, screenshot, exit, collapse;
- on narrow screens (≤560px, down to 320px) the picker is replaced by the variant name above the tools, and the buttons shrink to fit;
- the bar collapses to a single eye icon (crossed-out eye to collapse, eye to expand); state remembered in `localStorage`;
- drag and dock: the expanded bar is dragged by its grip/background and snaps to the top or bottom edge; the collapsed icon snaps to any of the four corners; positions remembered in `localStorage`;
- a screenshot button (overlay and top bar) that copies a PNG of the current variant, without overlay or showcase chrome, to the clipboard (tab capture, Chromium browsers; the browser asks for permission on each click);
- flash-free switching through two stacked iframes; URL hash deep-linking (`index.html#<variant-slug>`); an "open in new tab" link.

**How to generate or refresh it**:
1. Copy `.claude/skills/ui-mockup/templates/showcase.html` to `<version-folder>/index.html` (only when absent; otherwise just update the list below).
2. Replace both `SHOWCASE_TITLE` occurrences with `<Page name> · <version-folder>` (e.g. `Saisie de stock · v1`).
3. Fill the `screens` array in the inline script: one `{ file: '<variant-slug>.html', label: '<French state name>' }` per variant HTML in the folder (everything except `index.html`), in a sensible reading order (default/happy path first, then edge states). Take the label from the variant's `<title>` without the page/shop suffix.
4. Touch nothing else in the template. If a feature must change, change `templates/showcase.html` itself and note it, so all showcases stay consistent.

**When to refresh**: whenever a variant HTML is added, removed or renamed in the folder (Step 3/4), and at consolidation (the `consolidated/` folder gets its own freshly generated `index.html`, not a copy of the winner's — the `v*/` folders are deleted). Quick fixes that only edit an existing variant don't require a refresh.

**Notes**: the showcase is a dev-only viewer, outside the design-system extraction and not part of the screenshots. It loads variants via iframes with relative paths, so it works from `file://`; keyboard shortcuts while focus is inside a variant only work when served over HTTP (same-origin).

---

## Versioning and consolidation lifecycle

Every `<page-name>` mockup lives under version folders — `v1/`, `v2/`, `v3/`, ... for directions still being iterated on or compared, and `consolidated/` for the one direction that's been picked. `consolidated/` is the only folder considered "done"; everything else is working state. git already covers history/diff/rollback for superseded content, so `v*/` folders are not a permanent parallel versioning scheme and must never accumulate indefinitely (the `final_v2_FINAL` anti-pattern) — they exist to let two or more visual directions be iterated on and, when there's more than one, compared side by side before a decision.

- **Marking a comparison in progress**: as soon as a second version folder (`v2/`, `v3/`, ...) exists for the same `<page-name>` without a `consolidated/` newer than both, each `v*/` folder's README must open with a `⚠ Comparison status: PENDING DECISION` block, stating plainly that it's one of several candidate directions for `specs/mockup/<shop>/<page-name>/` awaiting resolution via consolidation. A lone `v1/` with nothing to compare against does not need this marker.
- **Detecting an unresolved comparison on a later call**: when Activation finds more than one `v*/` folder under `specs/mockup/<shop>/<page-name>/` and no `consolidated/` (or a `consolidated/` older than the newest `v*/`), read each `v*/` folder's README for the `PENDING DECISION` marker. If present, do not start new work on any of them — surface the pending decision to the user first (e.g. "you have an unresolved comparison between `checkout/v1/` and `checkout/v2/` — which direction do you want to keep before we continue?").
- **Consolidation** (once the user picks a winner, including the simple case of a lone `v1/` with no comparison — every mockup gets consolidated eventually, not just A/B ones):
  1. Create or replace `specs/mockup/<shop>/<page-name>/consolidated/` with the winning version folder's HTML, and fold its README content into `consolidated/README.md` (drop the `PENDING DECISION` block if present, keep any delta explanation as the new "what changed" record). Set `consolidated_on: <today, YYYY-MM-DD>` on its own line at the top of `consolidated/README.md`, replacing any earlier one — anything that read the mockup before that date is stale.
  2. **Check that deleting the `v*/` folders is recoverable before deleting anything.** Run `git status --porcelain -- specs/mockup/<shop>/<page-name>/` (and check the folder is inside a git repo at all). git is what makes deletion safe, so:
     - If every `v*/` folder is committed and clean, proceed to delete them.
     - If any `v*/` folder is untracked, has uncommitted changes, or the project isn't a git repo, **do not delete yet**. List the affected folders and ask via `AskQuestion`: *commit the `v*/` folders first, then delete* (stage only those folders, show the proposed commit message, e.g. `style(mockup): snapshot checkout directions before consolidation`) / *keep the `v*/` folders* (consolidate without deleting; the user cleans up later) / *delete anyway — the non-committed versions will be lost for good*. Committing here is allowed only because the user picked that option explicitly — it is not an automatic commit.

     Then delete every `v*/` folder for this `<page-name>` (winner and losers alike), unless the user chose to keep them — `consolidated/` is now the sole source of truth on disk.
  3. Do **not** commit the consolidation automatically (same rule as Step 5) — but suggest a ready-to-use commit message capturing the decision (e.g. `style(mockup): adopt flat-dark direction for checkout review mockup`), so the decision itself becomes the durable git history instead of a folder.
  4. If `consolidated/` holds two or more variant HTML files, generate its `index.html` showcase (see "Showcase page"). Then open per Step 4 (the showcase when present).
  5. **Capture a full-page screenshot of the consolidated file**, next to it (`specs/mockup/<shop>/<page-name>/consolidated/<variant-slug>.png`, same basename as the HTML) — overwrite any existing screenshot at that path. This applies after every consolidation, regardless of which mode (source, instructions-only, mockup-iteration) produced the winning variant. Use Playwright's CLI via `pnpm dlx` (do not add a project dependency). If it is already available (`pnpm dlx playwright --version` succeeds), use it directly:
     ```powershell
     pnpm dlx playwright screenshot --full-page --viewport-size=1280,800 "file:///$((Get-Location).Path -replace '\\','/')/specs/mockup/<shop>/<page-name>/consolidated/<variant-slug>.html" specs/mockup/<shop>/<page-name>/consolidated/<variant-slug>.png
     ```
     Otherwise, install the browser once (the download is cached outside the project) and retry:
     ```powershell
     pnpm dlx playwright install chromium
     pnpm dlx playwright screenshot --full-page --viewport-size=1280,800 "file:///$((Get-Location).Path -replace '\\','/')/specs/mockup/<shop>/<page-name>/consolidated/<variant-slug>.html" specs/mockup/<shop>/<page-name>/consolidated/<variant-slug>.png
     ```
     If that fails too (no Node/`pnpm`, no network), do not block the consolidation: skip the screenshot, say so explicitly in the reply, and note "screenshot not generated — Playwright unavailable" in `consolidated/README.md`.
     **Responsive mockups** (level other than `desktop-only`, whose mobile view is only the notice): also capture a mobile screenshot next to it, same basename plus `.mobile`, using a phone-sized viewport (overwrite any existing one):
     ```powershell
     pnpm dlx playwright screenshot --full-page --viewport-size=390,844 "file:///$((Get-Location).Path -replace '\\','/')/specs/mockup/<shop>/<page-name>/consolidated/<variant-slug>.html" specs/mockup/<shop>/<page-name>/consolidated/<variant-slug>.mobile.png
     ```
     The desktop one uses a desktop-sized viewport (`--viewport-size=1280,800`) so it is not accidentally captured at Playwright's default size. If the mobile capture fails, say so and note it in `consolidated/README.md`, same as the desktop one.
     `--full-page` captures the entire scrollable page in one shot, no manual scrolling or viewport cropping needed. If the mockup relies on hover/toggle micro-interactions to reveal content, capture the default state only — the screenshot documents the frozen state, not every interactive permutation.
  6. **Generate the design-system extraction docs** from the consolidated HTML/CSS — see "Design-system extraction" below. This is the step that turns a validated visual direction into raw material for the real design system (tokens + component library), not an optional add-on.
- **Reopening a consolidated mockup for further edits**: see the Activation note above — start a fresh `v1/` seeded from `consolidated/`, never edit `consolidated/` in place.

---

## Design-system extraction (on consolidation)

**Why**: this mockup's whole purpose is to validate a visual direction *before* it lands in the real design system (tokens + component library, per the project's design-system ADRs if any). Once a direction is picked, capture every reusable value and component characteristic before the mockup's HTML/CSS is forgotten — otherwise the decision only lives in a screenshot.

**When**: only at consolidation (see Step above) — not on every incremental edit or quick fix. Regular iteration calls do not touch these files; re-running consolidation later regenerates them from scratch against the then-current consolidated HTML.

**What gets generated**, all next to the consolidated HTML under `specs/mockup/<shop>/<page-name>/consolidated/`:

- `design-tokens.md` — colors, typography, spacing, radius/border/shadow, and **breakpoints** (every `@media` condition used, with what changes at each), each as a proposed `--tnt-primitive-*` / `--tnt-*` candidate (or the project's own token prefix). Copy the skeleton from `.claude/skills/ui-mockup/templates/design-tokens.md` and fill every section from the actual `<style>` block — never invent values not present in the mockup.
- `design-tokens.json` — the same extraction in structured form, shaped per `.claude/skills/ui-mockup/templates/design-tokens.schema.json`, for future semi-automated ingestion into the project's token files. Keep it in exact sync with `design-tokens.md` — same rows, same proposed names.
- `design-components.md` — per-component-family anatomy, variants, states, implied Tier 3 tokens, **responsive behavior per component** (what each family does at each breakpoint), and class-composition notes. Copy the skeleton from `.claude/skills/ui-mockup/templates/design-components.md`.

**Before filling either doc, check for an existing design system in this repo**: compare with `src/app/globals.css` (and a future `tokens.css` if one exists) and `src/design-system/`. If either exists, Section 0 of both docs must diff the mockup's values/components against what's already there — mark each as *reuse* (already covered, same or renamed) or *new* (propose adding). If neither exists yet, say so explicitly in Section 0 rather than leaving it blank ("No design system implemented in this repo yet — every token/component below is new.").

**These documents are proposals, not edits to the real design system.** Never write to the project's token files or component library from this skill — downstream spec or design skills consume the consolidated output, using this extraction as their input. Say this explicitly in the generated docs (the templates already state it).

**README**: list `design-tokens.md`, `design-tokens.json`, and `design-components.md` alongside the screenshot(s) in the consolidated folder's README artifact list (see Step 5).

---

## Related Skills

- **ui-prototype** — interactive HTML/CSS/JS flow prototype, usually built from this skill's consolidated output as its style source.
- **ui-prototype-style-sync** — if a consolidated mockup gets iterated on again *after* a `ui-prototype` was already built from it, run this to catch the prototype's style up rather than leaving it silently stale.
