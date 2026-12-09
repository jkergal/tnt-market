---
name: create-pr
description: Push the current branch and open a GitHub pull request against main, with a Conventional Commits title and a body that follows .github/pull_request_template.md. Cheap on tokens (reads only git metadata, no code files). Use when the user says "create a PR", "open a PR", "push and PR", or "/create-pr".
---

# Create PR

Push the branch and open the PR in as few tool calls as possible. Do not read source files: git metadata is enough.

## Hard rules

- Never commit, never stage. Commits must already exist.
- Never use `--no-verify`, never force-push.
- Base branch is always `main`.
- Title and body are in English, even if the user writes in French. Chat replies are in French.
- Open as **draft** unless the user said "ready" / "prête pour review".
- Do not ask questions unless a stop condition below applies.

## Step 1: Collect context (one shell call)

Run in a single PowerShell call:

```powershell
git branch --show-current; git status --short; git log origin/main..HEAD --format="%s%n%b---"; git diff origin/main...HEAD --stat; git ls-remote --heads origin (git branch --show-current)
```

Stop and tell the user if:
- the current branch is `main`;
- there are no commits ahead of `origin/main`;
- `git status --short` shows uncommitted changes (ask whether to continue anyway; they will not be in the PR).

Then read `.github/pull_request_template.md` (the body structure, single source of truth).

If the branch is `NNN-feature-name` (Spec Kit) and `specs/NNN-feature-name/spec.md` exists, use that path in the `## Spec` section; do not read the spec. If the work comes from a follow-up, cite `.project/follow-up/...`. Otherwise write `None`.

## Step 2: Push

If `ls-remote` returned nothing, run `git push -u origin <branch>`. If it fails, stop and show the raw output. If the branch is already on the remote, skip.

## Step 3: Write title and body

**Title**: `<type>(<scope>): <imperative summary>`, 72 characters max. Derive type and scope from the commit subjects (usually already Conventional Commits). If one commit, reuse its subject. If several, summarise the common intent.

**Body**: fill the template sections from the commit messages and the diff stat only:
- `Summary`: 1 to 3 sentences.
- `Changes`: 3 to 6 bullets.
- `Spec`: see Step 1.
- `Test plan`: concrete steps; tick only what was actually run in this session. For chore or docs PRs, a short manual check is enough.
- `Checklist`: keep every line; tick only what is true and verified. Leave the rest unticked.
- `Notes for the reviewer`: only if there are risks or deferred work, otherwise delete the section.
- Remove all HTML comments from the template.

Write the body to a temp file to avoid shell quoting issues:

```powershell
$body = @'
<body>
'@
$f = Join-Path $env:TEMP 'pr-body.md'
Set-Content -Path $f -Value $body -Encoding utf8
```

## Step 4: Create the PR

```powershell
gh pr create --base main --head <branch> --title "<title>" --body-file $f --draft
```

Omit `--draft` only if the user asked for a ready PR. If a PR already exists for the branch, run `gh pr edit --title ... --body-file $f` instead after telling the user.

## Step 5: Report (French, 3 lines max)

PR URL, title, draft or ready. Nothing else.

## Token budget

- One context call, one push call, one create call.
- Never read source files, the full diff, or the spec.
- Keep the body factual and short; no restating of commit messages line by line.
