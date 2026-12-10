---
name: ui-prototype-style-sync
description: >
  Detects and applies style drift between a consolidated mockup and the
  prototype(s) built from it — the consolidated mockup is the style source
  of truth, but ui-prototype only pulls its CSS once, at scaffold time.
  When the mockup gets further iterated on (new v1/ → consolidation) after
  a prototype already exists, the prototype's CSS silently goes stale.
  Handles both ui-prototype modes (flow prototypes and multi-page site
  prototypes). Reports the diff first, applies only after confirmation. Manual
  invocation only — invoke via /ui-prototype-style-sync, never triggered
  automatically from natural-language phrasing.
disable-model-invocation: true
argument-hint: "<flow name, site <shop> [page], or mockup name>"
---

# UI Prototype Style Sync — catch up a prototype's CSS with its mockup

## FIRST ACTION — show the user guide link

Before anything else on every invocation (before asking questions or touching files), show the user a link to the guide, as a **markdown link written directly in your reply — not inside a code block**, otherwise terminals will not make it clickable:

> 📖 **How to use this skill:** [Open the guide](file://<REPO_ROOT>/.claude/skills/ui-mockup/guide.html#sync)

Rules:
- `<REPO_ROOT>` is the absolute path of the git repository root. Build a `file:///` URL (three slashes). On Windows it looks like `file:///C:/Users/.../.claude/skills/ui-mockup/guide.html#sync`. Percent-encode spaces as `%20` (e.g. `Application Support` → `Application%20Support`); a raw space breaks the link. Keep the anchor `#sync`.
- On the line right after, repeat the plain path in backticks as a fallback: `<REPO_ROOT>/.claude/skills/ui-mockup/guide.html`.
- Show it once per invocation, then continue normally.

---

**Goal:** find prototypes whose `<style>` block has drifted from the
consolidated mockup it was built from, show exactly what changed, and
— once confirmed — reapply the mockup's current tokens/rules without
touching the prototype's markup, JS, or fake data.

**Why this exists:** `ui-prototype` Step 2/3 reads a consolidated mockup's
CSS *once*, at scaffold time. If someone later reopens that mockup (new
`v1/` seeded from `consolidated/`, per `ui-mockup`'s reopening rule),
iterates on it, and consolidates again, nothing tells the prototype its
style anchor moved — the two files just quietly diverge. This skill is the
catch-up step, not a continuous sync (there is no watcher; run it when you
suspect drift or before a review session).

**What does not change:**
- Never touch `app.js`, `data.js`, `page.js`, `shared/*.js`, or any markup/interaction logic in the prototype — style only (`<style>` blocks, CSS files, token values, shared classname rules). In a site prototype, the frame markup inside `shared/frame.js` counts as markup: out of scope.
- Never touch the mockup — this is one-directional, mockup → prototype, matching `ui-prototype`'s own "style comes from the mockup" rule.
- Never apply a change without first showing the diff and getting explicit confirmation.
- Never commit automatically.
- Generated README notes stay in English. Do not rewrite the prototype's visible French copy while syncing style.

---

## ACTIVATION

Identify the target prototype from the request (e.g. "sync the checkout prototype's style", "check if the upload prototype's style is stale"). If ambiguous or unspecified, list every folder under `specs/prototype/*/` (Glob) and ask which one via `AskQuestion`.

If the request instead names a mockup ("did the checkout mockup change since the prototype was built?"), resolve the same way, just from the other direction — find the prototype(s) whose README names that mockup as their style source (see Step 1). Use Grep under `specs/prototype/` when the pairing is not obvious.

A folder `specs/prototype/<shop>/` that contains `shared/` is a **site prototype**: follow the "Site prototypes" section below on top of Steps 1–6.

---

## Site prototypes (ui-prototype site mode)

A site spreads its style over several files, each paired with one mockup. Read the site `README.md` (tables **Pages** and **Frames**) to build the pairings, then run Steps 2–5 once per pairing, one at a time:

| Prototype file | Paired with |
|---|---|
| `shared/frames/<frame>.css` | the mockup the README's Frames table names for that frame |
| `<page-path>/index.html` `<style>` block | the page's source mockup (Pages table) |
| `shared/base.css` tokens | every frame's mockup: a token stays in `base.css` only while its value is identical in all of them |

- Scope: when the request names a page, sync that page's `<style>` and its frame's CSS only; when it names the site, every pairing; when it names a mockup, every file paired with it (it may be both a frame source and a page source).
- Step 2 bucket 4 ("new mockup rules not yet in the prototype") looks at the classnames used in the page's markup (`page.js`) or in the frame's markup (`shared/frame.js`), and adds a missing rule to the file that owns it: frame rules to the frame CSS, page rules to the page `<style>`. Never put a frame rule in a page.
- A token whose value now differs between frame mockups moves out of `base.css` into each frame file: report it as such in Step 3.
- Step 4: update the site README instead of a per-flow README — a dated sync line per synced pairing, the `responsive:` column of the Pages table if a mockup's level changed, and `consolidated_on:`.
- Step 5: serve the site (`pnpm dlx serve specs/prototype/<shop> -l 4173`) instead of `Start-Process`, and check every page using a synced frame CSS, not just the page named in the request.

---

## STEP 1 — Resolve the mockup ↔ prototype pairing

1. Read `specs/prototype/<flow-name>/README.md` for the line recording which mockup it was built from (`ui-prototype` Step 3 requires this to be stated). If it says "no anchor" / instructions-only, stop — there is nothing to sync against; say so and exit.
2. Resolve that reference to `specs/mockup/<shop>/<page-name>/consolidated/<variant-slug>.html`. If the named mockup folder no longer exists (e.g. renamed, or never consolidated and still sitting in a `v*/` folder), say so explicitly and stop rather than guessing a different mockup to sync against.
3. If more than one prototype references the same mockup, handle them one at a time — a confirmed change to one should not be silently fanned out to siblings without the same review.

---

## STEP 2 — Diff style, not markup

Read both files' `<style>` blocks and compare in four buckets. Never diff the full HTML — markup, JS, and fake data are out of scope by design.

1. **Token block drift**: the mockup's root/scoped custom-property declaration (e.g. `.checkout-root { --tnt-*: ...; }`) vs. the same block as currently pasted into the prototype's `index.html`. List every token whose value differs, plus any token present in one file and missing in the other.
2. **Shared classname rule drift**: for every classname that appears in *both* files' CSS (the prototype only ever pastes a subset of the mockup's rules — see `ui-prototype` Step 3), compare the ruleset text. List any that differ.
3. **Responsive drift**: compare the two files' `@media` blocks as part of buckets 1–2, matching rules *with their condition*. Report: a breakpoint value that changed (e.g. `max-width: 768px` → `min-width: 768px`/`640px`), rules inside a media query that differ, and media-query rules missing on one side for classnames the prototype uses. Also compare the `responsive:` line of the mockup's `consolidated/README.md` with the prototype README's: if the mockup's level changed (e.g. `desktop-only` → `mobile-first`), say so prominently.
4. **New mockup rules not yet in the prototype**: classnames used in the prototype's *markup* that reference a mockup rule not present in the prototype's `<style>` at all (this catches drift where a mockup iteration added a new visual state — e.g. an error/hover variant — for markup the prototype already has but never pulled the styling for). Do not flag mockup rules for classnames the prototype's markup never uses — those are out of scope, not drift.

If all four buckets are empty, report "no drift — style already in sync" and stop; do not proceed to Step 3.

---

## STEP 3 — Report and confirm

Present the diff from Step 2 as a short, scannable list (token: old → new; classname: what changed), grouped by bucket. Do not apply anything yet.

Ask for explicit confirmation before proceeding — via `AskQuestion` with options *apply all*, *pick which changes to apply*, or *cancel*. If the user picks specific changes only, apply exactly those and say clearly which ones were skipped and why (e.g. "skipped the `--tnt-radius-md` change — you chose to keep the prototype's sharper corners").

---

## STEP 4 — Apply

- Update the prototype's `index.html` `<style>` block: replace drifted token values, replace drifted shared-classname rulesets, add missing rules identified in Step 2.4 — verbatim from the mockup, same as `ui-prototype` Step 3's original copy rule (never reinterpret, never invent a value).
- Media queries are synced as style like any other rule (breakpoint values and rules inside them), with the same verbatim rule. Update the prototype README's `responsive:` line to match the mockup's, and note it in the sync line.
- **Out of scope when the mockup's responsive level went up** (e.g. `desktop-only` → `desktop+mobile`): the new layouts may need markup (a mobile menu button, reordered blocks) or JS behavior (a toggle that really opens) that this skill never touches. Sync the CSS anyway, but report explicitly that markup/interaction work for the new sizes is needed and suggest re-running `ui-prototype` to iterate on the flow — do not edit markup or JS here.
- Do not reorder or reformat rules beyond what the diff required — this stays a minimal, reviewable patch, not a rewrite.
- Update `specs/prototype/<flow-name>/README.md` (English): add or refresh a line noting the sync (what changed, dated) so a later run of this same skill — or a human — can see the prototype's style was deliberately caught up, not just accidentally different from history. Set its `consolidated_on:` line to today, as `ui-prototype` does on every change.

---

## STEP 5 — Verify before handing back

```powershell
Start-Process specs/prototype/<flow-name>/index.html
```

Walk through the prototype's existing states once — the same verification `ui-prototype` Step 4 already requires, at desktop width **and** at mobile width (~390px) when the responsive level is not `desktop-only` — to confirm the style update didn't break a layout that depended on the old values (e.g. a fixed height tuned to the old radius/spacing). Fix forward if something visibly breaks; do not silently revert without telling the user.

---

## STEP 6 — Present

- One-line summary: what was synced, what was skipped (if a partial apply), and the path to the reopened prototype.
- Never commit automatically. If asked to commit, treat this like any other change under `specs/prototype/**` — check `git status` first, stage only the affected files.

---

## Related Skills

- **ui-mockup** — the style source of truth this skill syncs *from*. A mockup consolidated after a prototype already exists is exactly the situation this skill catches.
- **ui-prototype** — the style sync *target*. Building a new prototype already pulls current mockup style once; this skill is only needed when the mockup moves again afterward.
