---
name: html-report
description: Writes a self-contained, styled HTML report for a human reader from a free-text request (an analysis, an audit, a status summary, a comparison, an investigation result). Use when the user asks for an HTML report or invokes "/html-report <subject>". Output goes to .scratch/report/.
disable-model-invocation: true
---

# HTML Report

Produces one HTML file that a human can read and understand in under 3 minutes.

## Activation

The argument is a free-text description of what the report must cover.

If no argument is given, ask what the report should cover and who it is for. Wait for the answer.

## Step 1: Gather the facts

- Investigate the subject with read-only tools (code, git, specs, follow-ups, test output) before writing.
- Every claim must be backed by something you read or ran. If a point cannot be verified, say so explicitly in the report instead of guessing.
- Collect the exact file paths, figures and command results you will cite.

## Step 2: Decide the structure

Answer these before writing:

1. What is the one-sentence conclusion? It opens the report.
2. What must the reader decide or do next? That is the "Next steps" section.
3. Which 3 to 6 sections carry the evidence? Drop everything that does not change the reader's understanding or decision.

## Step 3: Write the content

Mandatory order:

1. **Title** and a metadata line (date, subject, branch if relevant).
2. **TL;DR box**: 2 to 4 sentences. The conclusion, its confidence, and the main action.
3. **Key figures** (optional): 2 to 4 metric cards, only when numbers matter.
4. **Body sections**: one `<h2>` per section, each opening with its takeaway in one sentence.
5. **Next steps**: a numbered, actionable list. Omit only if there is truly nothing to do.
6. **Details** (optional): long evidence, logs and full lists go in `<details>` blocks, collapsed by default.

Writing rules:

- Complete sentences, plain words. No arrow chains, no invented abbreviations, no internal codenames.
- Short paragraphs (3 sentences max). Bullets for parallel items only.
- Tables only for short enumerable facts (comparisons, inventories). Explanations go in prose, not in cells.
- Status uses the badge classes `ok`, `warn`, `risk`, `info`. Never rely on colour alone; the badge carries a word.
- Target: the visible part (excluding `<details>`) fits in about 2 screens. Cut before you add.
- Paths and code in `<code>`; multi-line code in `<pre><code>`.
- Diagrams: inline SVG or a styled HTML layout only. No external scripts or libraries.

## Step 4: Build the file

- Start from [template.html](template.html): copy its `<head>` and CSS verbatim, then replace every placeholder (title, labels, body). Do not add external resources (fonts, CDN, scripts, remote images).
- Set the `lang` attribute of `<html>` to the language the report is written in, and a meaningful `<title>`.
- File name: `{id}-{slug}.html`
  - `id`: local timestamp from `Get-Date -Format yyyyMMdd-HHmmss` (unique and sortable).
  - `slug`: kebab-case, ASCII only, 5 words max, summarising the subject.
- Path: `.scratch/report/{id}-{slug}.html`. Create `.scratch/report/` if missing.

Example: `.scratch/report/20261202-112500-feature-003-merge-readiness.html`

## Step 5: Check and hand over

Before replying, check that:

- [ ] The TL;DR alone answers the request.
- [ ] Every section starts with its takeaway.
- [ ] No unverified claim is presented as fact.
- [ ] No empty section or placeholder remains.
- [ ] The file has no external dependency.

Reply with the file path and the TL;DR in one or two sentences. Do not paste the HTML into the chat. Never commit (`.scratch/` is git-ignored).
