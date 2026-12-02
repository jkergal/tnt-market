# Review instructions

## Project standards

The standards of this project live in `.standards/` and are registered in `.standards/index.yml`. For each changed file, select the standards whose `matchers` match it, read them, and review the change against their rules.

- Report a deviation from a MUST rule as a blocking finding, and a deviation from a SHOULD rule as a warning. Quote the rule.
- Focus on the rules tagged `[review]`: lint, tests and `pnpm check` already enforce the `[lint]`, `[test]` and `[check]` rules.
- A bypass (`eslint-disable-next-line <rule> -- reason`) needs a specific reason; flag one without a reason or without a follow-up.

## UI code (`src/design-system`, `src/app`, `src/features`)

Apply `.standards/ui/design-system.md`. Pay particular attention to the judgement rules lint cannot check:

- Reuse before building: an existing design-system component must not be rebuilt or copy-pasted.
- Composition over configuration: compound components instead of prop soup.
- No "AI look": no default purple or indigo, gratuitous gradients, `rounded-2xl` everywhere, oversized padding, uniform card grids that ignore information priority, lorem ipsum.
- Color is never the only signal; icon-only controls have an accessible name from i18n.
- Every async view has loading, empty and error states.
