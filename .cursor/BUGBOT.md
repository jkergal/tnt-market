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

## Test code (`src/**/*.test.{ts,tsx}`, `test/`, `scripts/**/*.test.ts`)

Apply `.standards/testing/test-strategy.md`. Pay particular attention to the judgement rules lint cannot check:

- Right level: business logic in unit tests; data access, API routes, server actions and jobs in `*.integration.test.ts` against the Testcontainers database, never a mocked database.
- Fakes only at external boundaries: a non-HTTP external service (email, clock, storage) goes through an injected interface, and time through Vitest fake timers, never real waits.
- Components are queried by role and accessible name; `getByTestId` only when no accessible role or name exists.
- External data comes from small versioned fixtures.
- Each test proves behavior: an assertion that a mutant of the code under test would still pass is a finding. A Stryker disable comment needs a mutator and a reason that shows the mutant is equivalent.
- A feature that adds business code extends the Stryker `mutate` globs.
