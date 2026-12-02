---
id: 'how-to-follow-standards'
severity: 'must'
applies_to:
  contexts: [standards]
  languages: [markdown, yaml]
---

# How to follow standards (meta-standard)

The standard for writing standards. Authors follow it when adding a standard under `.standards/`. Consumers (developers, agents, CI) follow it when interpreting a standard.

## Standard structure

Every standard is one `.md` file under `.standards/{theme}/{name}.md`. It MUST contain, in this order:

1. **Frontmatter** with `id`, `severity` and `applies_to`:

   ```yaml
   ---
   id: 'ui/design-system'
   severity: 'must' # must | should | may (RFC 2119)
   applies_to:
     contexts: [frontend]
     languages: [tsx, typescript]
   ---
   ```

2. **Intent**: one paragraph explaining why the standard exists. If a reader cannot name the problem it solves, it is too abstract: rewrite it.
3. **Rules**: bulleted, each one self-contained, each using an RFC 2119 keyword (`MUST` / `SHOULD` / `MAY`) and ending with its verification mode tag (see below).
4. **Examples**: one good and one bad example, both labelled, so a reviewer can calibrate borderline cases.
5. **Cross-references**: other standards by full `id` (for example `ui/design-system`). `pnpm check:standards` rejects an unknown `id`.

## Verification modes

Every rule ends with exactly one tag that says who verifies it:

| Tag        | Verified by                                                   | Blocks           |
| ---------- | ------------------------------------------------------------- | ---------------- |
| `[lint]`   | An ESLint rule (its message carries the fix)                  | Commit, push, CI |
| `[test]`   | A Vitest test                                                 | Push, CI         |
| `[check]`  | A deterministic script (`pnpm check`, `pnpm check:standards`) | Push, CI         |
| `[review]` | The `standards-check` skill and code review                   | Review only      |

Prefer `[lint]`, `[test]` and `[check]`: a rule that only a reviewer can verify is the weakest. A rule tagged `[lint]`, `[test]` or `[check]` MUST have that verification in place, or a follow-up in `.project/follow-up/open/` that tracks it.

## Severity

- **MUST**: a violation blocks the change.
- **SHOULD**: a violation is reported as a warning.
- **MAY**: informational, no finding.

The frontmatter `severity` is the default. A rule that carries its own keyword uses it.

## Matchers

Matchers live in `.standards/index.yml`, not in the standard. They change when the code is reorganised; rule text changes much less often.

- Be specific: `**/*.ts` is a smell. If a standard really applies everywhere, say so in its description.
- Avoid overlapping matchers between standards that prescribe incompatible patterns for the same files.
- `pnpm check:standards` reports a matcher that selects no file as a `matcher_gap`. It is a notice while the code does not exist yet, and a defect once it does.

## Cross-references

A standard MAY reference other standards by `id` and ADRs by relative path. It MUST NOT reference a pull request, a ticket key or a commit SHA, which are mutable, nor an external URL without a stable mirror.

## Authoring workflow

1. Write an ADR first if the standard codifies a non-trivial decision.
2. Draft the standard under `.standards/{theme}/{name}.md`.
3. Register it in `.standards/index.yml` with matchers, severity and description.
4. Run `pnpm check:standards`.
5. Add the missing verification (ESLint rule, test, check) for every `[lint]`, `[test]` and `[check]` rule, or open a follow-up.

## Versioning

Standards are versioned with the code. The git history of the file is its change log. A material change (rule tightened, scope widened) is a decision: record it in an ADR, then update the standard.

## Example

Good: a rule with a keyword, a verification tag and a fix hint.

```md
- MUST NOT use Tailwind color scales (`red-*`, `gray-*`) in component or feature code. `[lint]`
```

Bad: no keyword, no verification mode.

```md
- Avoid raw colors.
```
