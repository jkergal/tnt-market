---
name: ui-prototype
description: >
  Builds an interactive, zero-build HTML/CSS/JS prototype of a flow or a
  single rich screen — driven by a consolidated mockup (for style) and/or
  a real POC (for real data shape and behavior), to validate
  *interaction feel* (transitions, drag/drop, form feedback, loading/error
  states) before real code is written. Not for freezing one static state
  (see ui-mockup) and not for production code. Manual invocation only —
  invoke via /ui-prototype, never triggered automatically from
  natural-language phrasing.
disable-model-invocation: true
argument-hint: "<flow name, or a description of the states/transitions to prototype>"
---

# UI Prototype — Interactive HTML/CSS/JS flow prototype

## FIRST ACTION — show the user guide link

Before anything else on every invocation (before asking questions or touching files), show the user a link to the guide, as a **markdown link written directly in your reply — not inside a code block**, otherwise terminals will not make it clickable:

> 📖 **How to use this skill:** [Open the guide](file://<REPO_ROOT>/.claude/skills/ui-mockup/guide.html#prototype)

Rules:
- `<REPO_ROOT>` is the absolute path of the git repository root. Build a `file:///` URL (three slashes). On Windows it looks like `file:///C:/Users/.../.claude/skills/ui-mockup/guide.html#prototype`. Percent-encode spaces as `%20` (e.g. `Application Support` → `Application%20Support`); a raw space breaks the link. Keep the anchor `#prototype`.
- On the line right after, repeat the plain path in backticks as a fallback: `<REPO_ROOT>/.claude/skills/ui-mockup/guide.html`.
- Show it once per invocation, then continue normally.
- Template paths below are relative to the repository root: `.claude/skills/ui-prototype/templates/…`.

---

**Goal:** produce a disposable, zero-build prototype that lets several
states/screens be *experienced* — clicked through, dragged, submitted,
watched loading/erroring — so interaction decisions (transitions, feedback,
timing, error handling) can be validated before writing real
code.

**How it differs from the neighbouring skill:**

| Skill | Produces | For |
|---|---|---|
| `ui-mockup` | One frozen HTML+CSS snapshot per state | Iterating on **visual/UX** decisions for a specific page state |
| **`ui-prototype` (this one)** | A clickable HTML/CSS/JS flow across several states/screens | Validating **interaction feel** — transitions, drag/drop, form feedback, loading/error/empty states |

A `ui-prototype` builds on `ui-mockup` (no interaction): it reuses a
consolidated mockup as its style source rather than starting from scratch.

**What does not change:**
- Output only under `specs/prototype/<flow-name>/`. Never write app code, never touch the project's application source directory (e.g. `app/` or `src/`).
- Zero new dependency, zero build step. Plain HTML/CSS/JS, openable as a static file.
- Never invent a new palette/design system when a `ui-mockup` or real page exists — inherit their tokens/classnames.
- **Visible copy is French.** Labels, buttons, headings, empty states, notices, toasts, and any other text a user would read are French (the app's i18n values). Generated `README.md` files stay in English.
- **Responsive level is inherited, not re-decided**: the prototype supports the same level as its source mockup (`desktop-only` | `desktop+mobile` | `mobile-first`, read from the mockup README's `responsive:` line), with the same breakpoints. Interactions must work at every supported width.
- Never route this through the spec-driven gates — no story required, no formal review, same posture as `ui-mockup`.
- Never commit automatically.

---

## Inputs — what this skill builds from

At least one is required; both may apply at once:

1. **A consolidated mockup** (`specs/mockup/<shop>/<page-name>/consolidated/*.html`) — the style source of truth: tokens, classnames, typography, spacing. The prototype's CSS is lifted from this file, not reinvented. If several screens/states of the same flow were mocked separately (e.g. one mockup per step), each contributes its own screen's markup/style.
2. **A real POC or app page**, if one exists for this flow (e.g. `app/**/page.tsx` or `src/**`, or a technical POC under a `poc/`-like folder) — the behavior source of truth: real data shape, real validation rules, real state transitions, real prop/field names. Read it the same way `ui-mockup`'s source mode does (follow imports, read the exact conditional branches), so the prototype's *fake* logic still mirrors the *real* one closely enough to be a trustworthy interaction test.
3. **Instructions alone**, if neither exists yet — describe the flow's steps/states and avoid the generic "AI aesthetic" for any part with no design anchor.

If a mockup exists but no real POC/page, style comes from the mockup and behavior is invented from the request — say so explicitly in the README. If a real POC/page exists but no mockup, style is read from that page's own CSS (same convention as `ui-mockup`'s source mode) — do not invent a mockup first just to satisfy this skill; that's a separate, optional step the user can request with `ui-mockup` if they also want the frozen-state artifact.

---

## ACTIVATION

Identify the flow from the request. Then resolve inputs:

- Search `specs/mockup/*/*/consolidated/` (shop level, then page) with Glob and Grep for a mockup matching the named page/flow.
- Search the project's application source and POC folders (e.g. `app/**`, `src/**`, `poc/**`) for a real page/POC matching it.
- If neither resolves and the request doesn't fully describe the flow either, ask (max 4 questions, Step 1) rather than guessing.

If a `specs/prototype/<flow-name>/` folder already exists, treat this as an iteration on it (edit in place) rather than starting over, unless the request is clearly a different flow reusing a similar name.

---

## STEP 1 — Scope (max 4 questions, ask only what can't be inferred)

1. **Flow name** — kebab-case slug for `specs/prototype/<flow-name>/` (derive from the page/route/topic, confirm only if ambiguous).
2. **States/screens in the flow** — the ordered list of steps or the single screen's interactive states (e.g. "upload dropzone: idle → dragging → uploading → success/error"; or "step 1 → step 2 → step 3 of the checkout wizard"). This is the one question that can't be skipped — it defines what "interactive" means for this prototype.
3. **Inputs to use** — confirm which mockup/real POC (see "Inputs" above) this builds from, if more than one candidate resolves ambiguously (e.g. both `checkout/consolidated/` and an in-progress `app/checkout/page.tsx` exist and might diverge).
4. **Interaction depth** — which behaviors actually need to be real vs. can stay a static placeholder (e.g. "the drag & drop needs real dragover/drop feedback; the actual file upload can just fake a 1.5s progress bar and succeed"). Default to faking anything server-side or slow, and say so explicitly.

5. **Responsive level (only when no consolidated mockup supplies one)** — the level normally comes from the source mockup's README (`responsive:` line; if absent, infer it from the mockup's `@media` rules and say so). Only when the style source is a real POC/page or instructions alone, ask via `AskQuestion`, same options as `ui-mockup` Step 1.5: *Desktop only* / *Desktop + mobile (minimal)* / *Mobile first + desktop* — recommended = what the real page does (or `desktop+mobile` for instructions-only). Like `ui-mockup`, this does not count against the max-4 budget.

If the initial request already answers all applicable questions, skip straight to Step 2.

---

## STEP 2 — Read the source(s) of truth

**From a mockup** (style): read its consolidated HTML/CSS end-to-end, same as `ui-mockup`'s own mockup-iteration mode — this file's classnames/tokens are copied verbatim, not reinterpreted. If `design-tokens.md`/`design-components.md` exist alongside it, skim them for anything relevant to the states being prototyped that the frozen HTML doesn't show (e.g. a hover/error variant documented but not visible in the static snapshot).

**From a real POC/page** (behavior): read the page file end-to-end, follow imports for mounted sub-components, and identify the exact state transitions relevant to the scoped flow (e.g. `useState` step index, upload status enum, form validation errors). Read the real event handlers to understand what actually triggers each transition — do not guess the flow from component names alone.

**Responsive source**: note the mockup's breakpoints and per-component responsive behavior (also in `design-tokens.md` §Breakpoints and `design-components.md` §Responsive behavior when present). A mockup only freezes layouts — it does not show what an interaction *does* at each size, so decide those explicitly (see Step 3).

**Instructions-only parts**: for any screen/state with no mockup and no real page to anchor to, avoid the generic "AI aesthetic" and say explicitly in the README that this part has no design/behavior anchor.

---

## STEP 3 — Scaffold

Create `specs/prototype/<flow-name>/` with:

```
specs/prototype/<flow-name>/
  index.html
  data.js
  app.js
  assets/
  README.md
```

Copy the three templates from `.claude/skills/ui-prototype/templates/` (`index.html`, `data.js`,
`app.js`), replacing the `{{PROTOTYPE_TITLE}}` and `{{FLOW_SLUG}}` placeholders — loader/persistence/reset plumbing
provided as-is, reused rather than reinvented:

- **Loader** (`index.html`, bottom of `<body>`): cache-busts `data.js`/`app.js` with `?v=<timestamp>` on every load, `async = false` to preserve execution order.
- **Persistence** (`data.js`): a single versioned `STORE_KEY` (bump the version suffix whenever the stored shape changes) plus an `OBSOLETE_KEYS` purge list, so re-opening the prototype across a review session doesn't carry forward incompatible state.
- **Reset path**: `?reset` in the URL clears storage and strips itself from the URL; a visible "Reset" control does the same from the UI. The visible control label is French (for example « Réinitialiser »).
- **Styling**: inline `<style>` in `index.html`'s `<head>` — paste the token block and relevant rules copied verbatim from the mockup/real page identified in Step 2, under the same scoping convention already used there (e.g. `.checkout-root { --tnt-*: ...; }`). Do not invent a generic placeholder palette if a real style source exists.
- **Multi-screen flow**: `app.js` declares one view function per scoped state/screen (`viewStep0()`, `viewStep1()`, ...) in the ordered `VIEWS` map, renders them all once into `#app`, wires each view's interactions in `wire()`, and a `goTo(step)` transition function shows only the active one — this is the part `ui-mockup` structurally cannot do (one static file per state) and the reason this skill exists.
- **Responsive behavior**: keep the viewport meta from the template; paste the mockup's `@media` rules verbatim with the rest of the style. For every interaction in scope, make sure it works at each supported width, and add the size-specific behavior the static mockup could not show: e.g. a collapsed nav that really opens/closes on mobile, a side panel that becomes a bottom sheet or full-screen step, a table whose row detail expands inline. Inputs must work by touch (no hover-only affordances; use pointer events rather than mouse-only for drag/drop, or provide a tap alternative on mobile). Size-specific behavior is CSS-first; JS only toggles state classes. `desktop-only` prototypes skip all of this but keep the same "not available on mobile" notice as the mockup (French copy). For `mobile-first` ones, keep the mockup's accessibility conventions (focus management when a menu/sheet opens, `aria-expanded` kept in sync, Escape closes, `prefers-reduced-motion` respected).
- **Visible copy is French** in every view (labels, buttons, headings, empty/error/loading text, toasts).
- **Fake data**: realistic values for whatever the flow operates on — never lorem-ipsum. If a real POC/page was read in Step 2, mirror its actual field names/shapes in the fake data, not invented ones — this is what keeps the prototype's interactions honest. Display strings the user reads are French.
- **Faked interaction depth** (per Step 1.4): anything faked (e.g. an upload that always succeeds after a timer) must be visibly faked in the code with a short comment and named in the README — never silently pass off a fake success path as real behavior.

Populate `README.md` in English (short, 3-8 lines):
- which flow/states this prototypes, and in what order
- which mockup and/or real POC/page it was built from (or "no anchor" if instructions-only)
- what's faked vs. real-feeling (timers, always-succeeds paths, etc.)
- `responsive:` line (same value as the source mockup, or the level chosen in Step 1.5 when there is none) and the breakpoints
- reminder: disposable interaction-validation artifact, outside the spec-driven gates. Downstream spec or design skills consume the consolidated output.

and set `consolidated_on: <today, YYYY-MM-DD>` on its own line at the top of `README.md`, replacing any earlier one — on every call that changes the prototype, an iteration in place included. Anything that read the prototype before that date is stale.

---

## STEP 4 — Verify before handing back

```powershell
Start-Process specs/prototype/<flow-name>/index.html
```

Walk through every scoped state/transition once — click through the flow, trigger the drag/drop or form submission, watch the loading/error paths. If a transition doesn't fire or a state doesn't render, fix it before reporting done: a prototype that doesn't actually demonstrate the interaction has failed at its one job.

- If the level is not `desktop-only`, walk through the full flow **again at mobile width (~390px)** (browser resize/DevTools, or Playwright screenshots with `--viewport-size` via `pnpm dlx playwright screenshot`, writing throw-away images under `.scratch/`): no horizontal overflow, every transition still reachable and usable by tap, nothing hover-only. Fix before reporting done.
- Confirm every custom classname used has a matching rule (no orphan classes) — the same discipline as `ui-mockup` Step 4.
- Confirm visible copy is French.
- Confirm the flow matches what was scoped in Step 1 (right states, right order, right faked-vs-real split).

---

## STEP 5 — Present

- Path to open: `specs/prototype/<flow-name>/index.html`
- One-line summary of the flow and what's faked vs. interaction-real
- Reminder: once the interaction is validated, downstream spec or design skills consume the consolidated output — this code is never promoted as-is.
- Never commit automatically. If asked to commit, treat `specs/prototype/**` like any other change — check `git status` first, stage only the relevant files.

---

## Related Skills

- **ui-mockup** — one frozen HTML+CSS snapshot per state; the usual style input to this skill when validating a flow that already has a consolidated visual direction.
- **ui-prototype-style-sync** — if the mockup this prototype was built from gets consolidated again later (a new visual iteration), run this to catch the prototype's style up rather than letting it silently drift.
