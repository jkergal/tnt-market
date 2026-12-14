# UI Prototype — site mode

One folder per shop, `specs/prototype/<shop>/`, holding several **linked pages** that share one fake data set, one persisted state, the page frames (storefront header, back-office bar) and the assets. The site is built up across calls: the first call creates the shared layer and the first page(s), each later call adds or changes pages and reuses what exists. Continuity lives in the files (the site `README.md` and `shared/`), never in chat memory: every call starts cold and reads them first.

The common rules of `SKILL.md` apply; this file only adds the site-specific steps.

---

## Layout

```
specs/prototype/<shop>/
  index.html               site map: one link per page, grouped by frame, plus the reset control
  README.md                the site's memory (see "Site README" below)
  shared/
    store.js               one persisted state for the whole site, reset, cross-tab sync
    data.js                the fake world: seed data every page reads (one data model)
    frame.js               helpers + renders each frame's header/nav and the mock bar; motion switch (SITE.motion, SITE.tok)
    fx.js                  motion helpers every page uses (SITE.fx), see "Motion"
    base.css               reset, toast, mock bar, tokens shared by every frame, motion tokens and off rules
    frames/<frame>.css     one file per frame (e.g. storefront.css, backoffice.css)
    assets/                images shared by every page (card images, logo, icons)
  <page-path>/
    index.html             the page: links shared CSS/JS, inline <style> for page-only rules
    page.js                the page's views and interactions
```

- **Page paths**: kebab-case English slugs. Storefront pages at the root (`/`, `/search/`, `/card/`, `/cart/`), back-office pages under `/admin/` (`/admin/`, `/admin/stock-entry/`, `/admin/stock/`, `/admin/orders/`). The home page of the storefront is the site root `index.html` only if the request says so; by default the root `index.html` is the site map and the home page lives at `/home/`.
- **Every URL is root-relative** (`/shared/store.js`, `<a href="/card/?id=…">`), so pages at any depth share the same paths. Page parameters go in the query string and are read with `SITE.param('id')`.
- **The site is served, never opened as a file**: browsers do not share `localStorage` between `file://` pages reliably, and root-relative URLs need a server. Run:
  ```powershell
  pnpm dlx serve specs/prototype/<shop> -l 4173
  ```
  then open `http://localhost:4173/`. Nothing is added to the project (no dependency, no config file).

---

## ACTIVATION

1. Resolve the shop from the argument (`site <shop> — …`). If missing and several shops have mockups under `specs/mockup/`, ask.
2. **New site** (`specs/prototype/<shop>/` does not exist): the call creates the whole shared layer, the site map and the page(s) the request names (Step 3a).
3. **Existing site**: the call is an iteration. Read the site `README.md` first, then `shared/data.js`, `shared/store.js`, `shared/frame.js`, `shared/fx.js` and the frame CSS files the new page uses. Add or change only the pages the request names (Step 3b).
4. For each page in scope, find its source: `specs/mockup/<shop>/<page>/consolidated/` (Glob/Grep), a real page under `src/**` / `app/**`, or instructions only.

---

## STEP 1 — Scope (max 4 questions, ask only what can't be inferred)

1. **Pages in scope for this call** — which pages to add or change, and the mockup each one comes from. This is the one question that can't be skipped. Keep a call to **one page, or one tightly linked group of pages from mockups that together fit in context** (rule of thumb: under ~10 000 lines of mockup HTML read per call). If the request asks for more, propose an order and do the first slice; say which pages remain.
2. **States and interactions per page** — the states the page must really go through (e.g. stock entry: search → card picked → +1 → undo; cart: filled → validated → confirmation). Infer them from the mockup README and `.project/ux.md` when they describe them; ask only for what they leave open.
3. **Cross-page effects** — which actions must show up on other pages (e.g. an add in stock entry appears in the stock table and in search; a validated cart creates an order in the back-office order list). Default: every action that changes the fake world is persisted and visible on every page that displays it.
4. **Interaction depth** — what is real vs. faked (search ranking, slow server calls, emails). Default to faking anything server-side and say so.

If the request already answers all applicable questions, skip straight to Step 2.

---

## STEP 2 — Read

- **The site (existing site only):** `README.md` (pages, data model, frames, conventions, faked list), the `shared/` files, and the `index.html` + `page.js` of any existing page the new one links to or whose data it changes. Do not read pages unrelated to this call.
- **The mockup of each page in scope:** consolidated HTML/CSS end-to-end, plus `design-tokens.md` / `design-components.md` / its `README.md` for states and responsive behavior the frozen HTML does not show.
- **The product rules** of the pages in scope, when the repo has them (e.g. the screen section of `.project/ux.md`): they settle behavior the mockup cannot show (keyboard rules, undo, empty/error states).
- **A real page/POC** for the same screen, if one exists (behavior source of truth).

---

## STEP 3a — First call: create the shared layer

Copy the templates of `.claude/skills/ui-prototype/templates/site/`, replacing `{{SHOP}}` (shop slug), `{{SITE_TITLE}}` and `{{TODAY}}`:

- `index.html` → `specs/prototype/<shop>/index.html` (site map).
- `README.md` → `specs/prototype/<shop>/README.md`.
- `shared/*` → `specs/prototype/<shop>/shared/` (`store.js`, `data.js`, `frame.js`, `fx.js`, `base.css`).

Then fill them:

1. **Data model, complete from day one.** Write the whole fake world in `shared/data.js` now, not just what the first page needs, so later calls almost never change its shape. Derive the entities from the product docs (glossary and screens of `.project/ux.md`, the consolidated mockups' sample data). For a card shop that typically means: cards and printings (set, collector number, finishes, image), reference prices per printing and finish, 8 daily price snapshots per printing and finish, stock lines (printing, condition, language, finish, quantity, price, added at), entry sessions, customers, cart, orders (short number, lines, status and one timestamp per status change), sales, the current user and role. Realistic values, French display strings, a volume big enough to exercise search, filters and pagination.
2. **Frames.** For each frame (e.g. storefront, back-office): copy its header/nav markup verbatim from the mockup that defines it best into the frame's function in `FRAMES` (`shared/frame.js`), with real page paths and a `data-nav` id per entry, and its CSS (with its `@media` rules) verbatim into `shared/frames/<frame>.css`. Tokens identical across every frame's mockups go into `shared/base.css`; tokens that differ stay in the frame file. Record in the README which mockup each frame was copied from.
3. **Motion layer.** Keep the motion tokens, the off rules of `base.css`, `SITE.motion()` / `SITE.tok()` and the « Animations » switch of `frame.js`, and `fx.js`, as the templates ship them. When the mockups define durations or easings, map the template tokens onto them (verbatim values) instead of the defaults. The README's "Motion" section starts from the template catalogue.
4. **Site map.** One link per page, grouped by frame, with a short French description. Pages planned but not built yet are listed without a link (« à venir »).
5. Then build the page(s) in scope as in Step 3b.

## STEP 3b — Add or change a page

1. Copy `templates/site/page/index.html` and `page.js` into `specs/prototype/<shop>/<page-path>/`, replacing `{{PAGE_TITLE}}`, `{{SITE_TITLE}}`, `{{FRAME}}` (the frame, which also names its CSS file), `{{PAGE_ID}}` (the id of its `data-nav` entry, for the active nav link) and `{{MOCKUP_PATH}}`.
2. **Style:** the page's inline `<style>` holds only the rules of its mockup that are not already in `shared/base.css` or its frame CSS, copied verbatim with their `@media` rules. Never restyle the frame from a page.
3. **Views and interactions** in `page.js`: render from `SITE.state()` (never from a page-local copy of the data), change the world only through `SITE.update(fn)`, and re-render on `SITE.subscribe()` so an action in another tab shows up live. A page may still have internal states (views switched in place, like flow mode) for steps that share one URL.
4. **Motion** (`SKILL.md`, "Motion is part of every page"): apply the README's "Motion" catalogue to every state change of the page, with `SITE.fx`; nobody has to ask for it. See "Motion" below for how. A pattern the catalogue lacks goes into `shared/fx.js` and the catalogue in the same call; a page-only twist goes in the README's section of that page.
5. **Links:** every link to another page uses its real path, built with `SITE.link(path, params)`. A link to a page not built yet points to the site map entry and the README lists it.
6. **Shared layer changes** — only when the page needs them:
   - `data.js`: **add** entities or fields; never rename or remove one an existing page uses unless you update that page in the same call. When the stored shape changes incompatibly, bump `STORE_VERSION` in `store.js` (the old key is purged automatically).
   - frame header/nav: add the new page's nav entry; any other change to a frame affects every page, so check them all (Step 4).
   - new shared images go to `shared/assets/`; page-only images may stay in `<page-path>/assets/`.
7. **README:** add the page to the pages table, update the data model section for any added field (with which pages read or write it), the cross-page effects, the faked list and the page's motion (what it adds to the catalogue, if anything), and refresh `consolidated_on:`.
8. **Site map:** turn the page's « à venir » entry into a link.

---

## Motion

The site's motion lives in three places, so no page starts from zero and no call has to be asked for it:

- **Tokens and switch** — `shared/base.css` (durations, easings, the success tint, the off rules) and `shared/frame.js` (`SITE.motion()`: false under `prefers-reduced-motion` or when the « Animations » switch of the prototype controls is off; `SITE.tok()`: the tokens for the Web Animations API).
- **Helpers** — `shared/fx.js` (`SITE.fx`): `enter`, `pop`, `grow`, `bump`, `fade`, `shake`, `stagger`, `flash`, `grab` + `leave`, `exit`, `run`. Every page loads it after `frame.js` and uses it instead of writing its own animations.
- **Catalogue** — the README's "Motion" section: which change gets which motion, and which helper plays it. It is the reference; the template README seeds it.

How a page applies it:

1. **Press and hover feedback in CSS** (`:active` scale, eased colour transitions), in the page's `<style>` or the frame CSS for frame controls.
2. **Entrances after a render, from a diff.** Pages re-render with `innerHTML`, so a CSS entrance would replay on every keystroke. Before a render, snapshot what the catalogue compares (row ids, pressed toggles, chip keys, counts and numbers, which layers are open, and `SITE.fx.grab(layer)` for each open layer); after it, animate only the differences (new rows → `stagger`, new chip → `grow`, changed number → `bump`, opened layer → `enter`, closed layer → `leave` on its grabbed node).
3. **Every opening has its closing**, for every way of closing (button, Escape, click outside, validation), and focus moves before the exit plays.
4. **Nothing waits**: data, URL and focus are updated first; animations never delay an action or block input. Skip search-side effects during a burst of typing.

---

## Site README

The README is the site's memory for the next call. Keep these sections (English), short and current:

- `consolidated_on: YYYY-MM-DD` (first line).
- **How to open** — the `pnpm dlx serve` command and the URL.
- **Pages** — table: path, frame, source mockup (or "no anchor"), `responsive:` level, status (built / planned), states covered.
- **Frames** — each frame, the mockup its markup and CSS were copied from, its CSS file.
- **Data model** — each entity and its fields, which pages read it and which write it; the current `STORE_VERSION`.
- **Cross-page effects** — what an action on one page changes on others.
- **Faked** — every faked behavior and where.
- **Motion** — tokens, helpers, rules, the catalogue (applies to every page), then what each page adds beyond it.
- **Reminder** — disposable interaction-validation artifact, outside the spec-driven gates; never promoted as-is.

---

## STEP 4 — Verify before handing back

Start the server in the background (`pnpm dlx serve specs/prototype/<shop> -l 4173`), then open `http://localhost:4173/`.

- **The pages in scope:** walk through every scoped state and interaction once, at desktop width and, unless `desktop-only`, again at ~390px (no horizontal overflow, everything reachable by tap, nothing hover-only). Playwright screenshots (`pnpm dlx playwright screenshot --viewport-size=390,844 <url> <throw-away folder>/<name>.png`) are fine for the static checks; scripts, screenshots and logs all go into the throw-away folder of `SKILL.md` (Constraints, "Verification leaves nothing behind").
- **Cross-page effects:** perform each action listed for this call and open the pages that must reflect it (e.g. add a copy in stock entry, then open the stock table and search). Reload once to prove the state persists, then use « Réinitialiser » to prove the reset returns to the seed.
- **Links:** every link of the pages in scope, and every nav entry of their frame, leads to a page or to the site map; none is broken.
- **Motion pass:** walk through every scoped state again, watching only the transitions: each one plays its catalogue entry, every layer animates on close as well as on open, typing and a live update from another tab replay nothing, and with the « Animations » switch off (and `prefers-reduced-motion` emulated) the page works the same without motion. Add what is missing before handing back.
- **Regression:** if this call changed `shared/` (data shape, frame markup or CSS), open every existing page once and check it still renders and its main interaction still works.
- Every custom classname used has a matching rule (no orphan classes); visible copy is French.
- **Clean up:** stop the server, then delete the throw-away verification folder (scripts, screenshots, logs, any locally installed driver) and check it is gone. Never delete files that existed before the call.

---

## STEP 5 — Present

- How to open: the `pnpm dlx serve` command and `http://localhost:4173/`.
- Pages added or changed in this call, the cross-page effects they demonstrate, and what is faked.
- Shared-layer changes (data fields added, `STORE_VERSION` bumped, frame changes, motion patterns added to `fx.js` and the catalogue), if any.
- Pages still planned, in the suggested order, with the command for the next call (e.g. `/ui-prototype site tnt — add the stock page (mockup stock-management)`).
- Reminder: never promoted as-is; never committed automatically.
