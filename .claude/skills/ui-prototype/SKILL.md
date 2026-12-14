---
name: ui-prototype
description: >
  Builds an interactive, zero-build HTML/CSS/JS prototype driven by
  consolidated mockups (for style) and/or a real POC (for real data shape
  and behavior), to validate *interaction feel* before real code is
  written. Two modes: "flow" (one folder, one page, several states of one
  flow) and "site" (one folder per shop, several linked pages sharing fake
  data, state, frames and assets, built up one page per call). Not for
  freezing one static state (see ui-mockup) and not for production code.
  Manual invocation only — invoke via /ui-prototype, never triggered
  automatically from natural-language phrasing.
disable-model-invocation: true
argument-hint: "<flow name and its states> | site <shop> — <pages to add or change>"
---

# UI Prototype — Interactive HTML/CSS/JS prototype

## FIRST ACTION — show the user guide link

Before anything else on every invocation (before asking questions or touching files), show the user a link to the guide, as a **markdown link written directly in your reply — not inside a code block**, otherwise terminals will not make it clickable:

> 📖 **How to use this skill:** [Open the guide](file://<REPO_ROOT>/.claude/skills/ui-mockup/guide.html#prototype)

Rules:
- `<REPO_ROOT>` is the absolute path of the git repository root. Build a `file:///` URL (three slashes). On Windows it looks like `file:///C:/Users/.../.claude/skills/ui-mockup/guide.html#prototype`. Percent-encode spaces as `%20` (e.g. `Application Support` → `Application%20Support`); a raw space breaks the link. Keep the anchor `#prototype`.
- On the line right after, repeat the plain path in backticks as a fallback: `<REPO_ROOT>/.claude/skills/ui-mockup/guide.html`.
- Show it once per invocation, then continue normally.
- Paths below are relative to the repository root.

---

**Goal:** a disposable, zero-build prototype that lets screens be *experienced* — clicked through, typed into, dragged, submitted, watched loading/erroring — so interaction decisions (transitions, feedback, timing, keyboard flow, error handling) are validated before real code is written.

| Skill | Produces | For |
|---|---|---|
| `ui-mockup` | One frozen HTML+CSS snapshot per state | Iterating on **visual/UX** decisions for one page state |
| **`ui-prototype` flow mode** | One clickable page holding the states of one flow | Validating the **interaction feel** of one flow or one rich screen |
| **`ui-prototype` site mode** | Several linked pages sharing data, state, frames and assets | Validating **cross-page journeys** (an add in one screen shows up in another) across the whole product |

## Choose the mode, then read only that mode's file

1. **Site mode** when the argument starts with `site <shop>` (e.g. `site tnt — add the stock entry page`), or when `specs/prototype/<shop>/shared/` already exists for a shop the request names. → Read `.claude/skills/ui-prototype/site.md` and follow it.
2. **Flow mode** otherwise. → Read `.claude/skills/ui-prototype/flow.md` and follow it.
3. If the request is ambiguous (e.g. it names several pages of a shop but no `site` keyword), ask once with `AskQuestion`: *Site mode (linked pages, shared data)* / *Flow mode (one page, several states)*.

Never read the other mode's file: it is not needed and only costs context.

---

## Rules common to both modes

**Inputs** (at least one; several may apply):
1. **A consolidated mockup** (`specs/mockup/<shop>/<page-name>/consolidated/*.html`) — the style source of truth. CSS (tokens, classnames, typography, spacing, `@media` rules) is copied verbatim, never reinvented. If `design-tokens.md` / `design-components.md` sit next to it, skim them for states the frozen HTML does not show (hover, error, loading variants).
2. **A real POC or app page** for the same screen (`src/**`, `app/**`, a `poc/`-like folder) — the behavior source of truth: real data shapes, field names, validation rules, state transitions. Read the page end-to-end and follow imports; never guess behavior from component names.
3. **Instructions alone** when neither exists — avoid the generic "AI aesthetic" and state "no anchor" in the README for that part.

If a mockup exists but no real page, style comes from the mockup and behavior is invented from the request (and from the mockup README / `.project/ux.md` when they describe it) — say so in the README.

**Constraints:**
- Output only under `specs/prototype/`. Never write app code, never touch `src/` or `app/`, never edit `specs/mockup/**`.
- Zero new dependency, zero build step. Plain HTML/CSS/JS. (Site mode is served by a throw-away static server run through `pnpm dlx`, which adds nothing to the project.)
- **Visible copy is French** (labels, buttons, headings, empty/error/loading text, toasts, the reset control). READMEs stay in English.
- **Responsive level is inherited**, not re-decided: same level (`desktop-only` | `desktop+mobile` | `mobile-first`, from the mockup README's `responsive:` line) and same breakpoints as the source mockup. Interactions work at every supported width: touch-friendly (no hover-only affordance, pointer events or a tap alternative for drag/drop), size-specific behavior CSS-first with JS only toggling state classes, focus management / `aria-expanded` / Escape / `prefers-reduced-motion` respected. `desktop-only` keeps the mockup's French "not available on mobile" notice. Only when no mockup supplies a level, ask with `AskQuestion` (*Desktop only* / *Desktop + mobile (minimal)* / *Mobile first + desktop*; recommended = what the real page does, or `desktop+mobile`). This question never counts against a question budget.
- **Motion is part of every page, never an extra to ask for.** A prototype validates interaction feel, and a screen that jumps from one state to the next does not show it. Every state change a page goes through gets its motion in the same call that builds or changes the page: press feedback, lists and content replacing a skeleton, layers opening *and* closing, changed values, success and refusal feedback, in-place navigation (see the catalogue of the mode file). Rules: only `transform` and `opacity` move (paint-only exceptions are named in the README); only what changed animates, so re-renders and typing never replay an entrance; nothing waits for an animation (state, focus and data are updated first); closing is the reverse of opening, a little faster; everything turns off under `prefers-reduced-motion` and with an « Animations » switch in the prototype controls. Motion that has no anchor in the mockup is a proposal: say so in the README.
- **The prototype controls can always be closed.** The mock bar (site map, reset, role switch, page mocks) stays outside the designed UI. When it becomes a collapsible panel (a « Proto » tab that opens it), the open panel always has a visible « Fermer » button, and Escape and a click outside also close it; closing returns focus to the tab. Never rely on the opening tab alone to close it.
- **Verification leaves nothing behind.** Everything created only to verify (test scripts, screenshots, server logs, a locally installed browser driver) goes into one throw-away folder: the session scratchpad when the session has one, otherwise `.scratch/ui-prototype/`. Never write it under `specs/` or anywhere else in the repo. At the end of Step 4, stop the server and delete that folder, then check it is gone; say so in the hand-back. Files that already existed before the call are never deleted.
- **Fake data is realistic** (real card names, sets, prices, French display strings) — never lorem ipsum. Mirror real field names when a real page was read.
- **Faked behavior is visible**: anything faked (timers, always-succeeds paths, fake server calls) carries a short code comment and is named in the README. Default to faking anything server-side or slow.
- `README.md` starts with a `consolidated_on: <today, YYYY-MM-DD>` line, refreshed on every call that changes the prototype.
- No spec-driven gates (no story, no formal review), same posture as `ui-mockup`.
- **Never commit automatically.** If asked to commit, check `git status` and stage only `specs/prototype/**` files.
- Once validated, downstream spec or design skills consume the decisions; prototype code is never promoted as-is.

---

## Related Skills

- **ui-mockup** — one frozen HTML+CSS snapshot per state; the usual style input of both modes.
- **ui-prototype-style-sync** — when a source mockup is consolidated again after the prototype exists, catches the prototype's style up (handles both modes).
