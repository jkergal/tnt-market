---
name: create-follow-up
description: Creates a follow-up tracking file in .project/follow-up/open/ from a plain-text context description. Use when an implementation or discussion leaves something deferred (a test, a decision, a known debt item, a setup step) that must stay traceable. Triggered by "create a follow-up for X", "add a follow-up about Y", "/create-follow-up <context>". Infers metadata from the current git branch, asks only what it cannot derive, and writes English markdown.
---

# Create Follow-up

Creates one markdown file in `.project/follow-up/open/` describing deferred work, so that a future agent or developer can pick it up without reading the original conversation.

## Activation

The context text is a free-form description of what is deferred and why. It may be written in French; the file is always written in English (see `.cursor/rules/language.mdc`).

If no context is given, use `AskQuestion` or ask in chat: what should the follow-up track (what is deferred, why, what needs to be done)? Wait for the answer.

## Step 1: Gather metadata

### Date

Today's date, `YYYY-MM-DD` (from the system date; run `Get-Date -Format yyyy-MM-dd` if unsure).

### Origin

Run `git branch --show-current`.

- Spec Kit feature branch `NNN-feature-name` (or a branch containing such a prefix): `origin` is that value, e.g. `003-card-search`.
- `main`, `develop`, or any branch without a feature reference (for example `chore/agentic-setup`): `origin` is `NOKEY`.
- If the context explicitly names a feature or spec, use it and override the branch inference.

### Priority

| Signal in the context | Priority |
|---|---|
| Blocks a feature, causes a visible regression, security or legal requirement | `high` |
| Deferred test, deferred migration, postponed clean-up that affects quality | `medium` |
| Nice-to-have, style, naming, future optimisation | `low` |

If ambiguous, ask with `AskQuestion` (low / medium / high) and wait.

### Slug

Kebab-case, 5 words max, summarising the subject. Example: "rename DB tables to snake_case" gives `db-table-naming-snake-case`.

## Step 2: Build the content

English only. `status` is `open | done` and the folder follows it; if they disagree, the field is right.

```markdown
---
origin: {origin}
date: {YYYY-MM-DD}
priority: {low|medium|high}
status: open
---

# Follow-up: {concise imperative title, 10 words max}

## Context

{2 to 4 sentences: what exists today, why it is a gap or a problem, why it was deferred. Name files, components or documents.}

## What remains to be done

{Actionable description. Sub-sections, bullets, code blocks or tables as needed. Concrete enough to be picked up cold. Include an effort estimate when it helps.}

## Points of attention

{Only if there are non-obvious risks, dependencies or gotchas. Omit the section otherwise.}
```

Rules:
- Direct, imperative tone, written for a future developer.
- No empty sections.
- Code blocks carry the right language tag.
- Do not invent scope: if the context is vague, write what was given and note the gap in `## Context`.

## Step 3: Output path

`.project/follow-up/open/{YYYY-MM-DD}-{origin}-{slug}.md`

Examples:
- `.project/follow-up/open/2026-12-02-003-card-search-trigram-index-benchmark.md`
- `.project/follow-up/open/2026-11-30-NOKEY-standards-speckit-wiring.md`

Create `.project/follow-up/open/` if missing. If the slug clashes with an existing file, append `-2` and tell the user. If the exact file already exists, stop and ask whether to overwrite or use another slug.

## Step 4: Write and confirm

Write the file, then reply to the user (in French, per the language policy) with: path, origin, priority, status `open`.

## Closing a follow-up

One act: set `status: done` and move the file to `.project/follow-up/done/`.

## Behaviour rules

- Never commit. Writing the file is the only filesystem action; the user reviews and commits.
- Keep the slug stable once chosen.
