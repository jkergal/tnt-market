# UI Prototype — flow mode

One folder `specs/prototype/<flow-name>/`, one `index.html`, every state of one flow (or one rich screen) rendered once and switched with `goTo()`. The common rules of `SKILL.md` apply; this file only adds the flow-specific steps.

---

## ACTIVATION

Identify the flow from the request. Then resolve inputs:

- Search `specs/mockup/*/*/consolidated/` (shop level, then page) with Glob and Grep for a mockup matching the named page/flow.
- Search the application source and POC folders (`app/**`, `src/**`, `poc/**`) for a real page/POC matching it.
- If neither resolves and the request doesn't fully describe the flow either, ask (Step 1) rather than guessing.

If `specs/prototype/<flow-name>/` already exists, treat this as an iteration on it (edit in place) rather than starting over, unless the request is clearly a different flow reusing a similar name.

A flow slug must never equal a shop name that has a site prototype (`specs/prototype/<shop>/shared/` exists): pick another slug.

---

## STEP 1 — Scope (max 4 questions, ask only what can't be inferred)

1. **Flow name** — kebab-case slug for `specs/prototype/<flow-name>/` (derive from the page/route/topic, confirm only if ambiguous).
2. **States/screens in the flow** — the ordered list of steps or the single screen's interactive states (e.g. "upload dropzone: idle → dragging → uploading → success/error"; or "step 1 → step 2 → step 3 of the checkout wizard"). This is the one question that can't be skipped — it defines what "interactive" means for this prototype.
3. **Inputs to use** — confirm which mockup/real POC this builds from, if more than one candidate resolves ambiguously.
4. **Interaction depth** — which behaviors actually need to be real vs. can stay a static placeholder (e.g. "the drag & drop needs real dragover/drop feedback; the upload can fake a 1.5 s progress bar and succeed").

If the request already answers all applicable questions, skip straight to Step 2.

---

## STEP 2 — Read the source(s) of truth

- **Mockup (style):** read its consolidated HTML/CSS end-to-end; its classnames/tokens are copied verbatim. If several screens of the flow were mocked separately, each contributes its own screen's markup/style.
- **Real POC/page (behavior):** read the page file end-to-end, follow imports, identify the exact state transitions of the scoped flow and the real event handlers that trigger them.
- **Responsive:** note the mockup's breakpoints and per-component responsive behavior (`design-tokens.md` §Breakpoints, `design-components.md` §Responsive behavior when present). A mockup only freezes layouts; decide explicitly what each interaction does at each size (Step 3).

---

## STEP 3 — Scaffold

```
specs/prototype/<flow-name>/
  index.html
  data.js
  app.js
  assets/
  README.md
```

Copy the three templates from `.claude/skills/ui-prototype/templates/flow/` (`index.html`, `data.js`, `app.js`), replacing `{{PROTOTYPE_TITLE}}` and `{{FLOW_SLUG}}`. Their plumbing is reused as-is:

- **Loader** (`index.html`, bottom of `<body>`): cache-busts `data.js`/`app.js` with `?v=<timestamp>`, `async = false` to keep execution order.
- **Persistence** (`data.js`): one versioned `STORE_KEY` (bump the suffix when the stored shape changes) plus an `OBSOLETE_KEYS` purge list.
- **Reset**: `?reset` in the URL clears storage and strips itself; a visible French control (« Réinitialiser ») does the same.
- **Styling**: inline `<style>` in `<head>` — the token block, relevant rules and `@media` rules copied verbatim from the mockup/real page, under the same scoping convention it uses.
- **Multi-state flow**: `app.js` declares one view function per scoped state (`viewStep0()`, `viewStep1()`, …) in the ordered `VIEWS` list, renders them all once into `#app`, wires each view in `wire()`, and `goTo(step)` shows only the active one.
- **Responsive behavior**: add the size-specific behavior the static mockup could not show (a collapsed nav that really opens, a side panel that becomes a bottom sheet, a row detail that expands inline).

`README.md` (English, 3-8 lines, after the `consolidated_on:` line):
- which flow/states this prototypes, in what order;
- which mockup and/or real POC/page it was built from (or "no anchor");
- what's faked vs. real-feeling;
- `responsive:` line (same value as the source mockup) and the breakpoints;
- reminder: disposable interaction-validation artifact, outside the spec-driven gates.

---

## STEP 4 — Verify before handing back

```powershell
Start-Process specs/prototype/<flow-name>/index.html
```

- Walk through every scoped state/transition once (click through, trigger the drag/drop or submission, watch loading/error paths). Fix anything that doesn't fire or render: a prototype that doesn't demonstrate the interaction has failed at its one job.
- If the level is not `desktop-only`, walk through the flow **again at ~390px** (browser resize, or `pnpm dlx playwright screenshot --viewport-size=390,844 …` with throw-away images in the throw-away folder of `SKILL.md`, Constraints, "Verification leaves nothing behind"; delete that folder once verification is done): no horizontal overflow, every transition reachable by tap, nothing hover-only.
- **Motion pass** (`SKILL.md`, Constraints, "Motion is part of every page"): walk through the states once more watching only the transitions. Every state change animates (press, content after loading, layers opening and closing, changed values, success and error feedback), typing never replays an entrance, and with `prefers-reduced-motion` emulated everything still works without motion. Add what is missing before handing back.
- Every custom classname used has a matching rule (no orphan classes).
- Visible copy is French; the flow matches Step 1 (states, order, faked-vs-real split).

---

## STEP 5 — Present

- Path to open: `specs/prototype/<flow-name>/index.html`
- One-line summary of the flow and what's faked vs. interaction-real.
- Reminder: never promoted as-is; never committed automatically.
