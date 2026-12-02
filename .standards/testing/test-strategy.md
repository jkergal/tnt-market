---
id: 'testing/test-strategy'
severity: 'must'
applies_to:
  contexts: [tests]
  languages: [typescript, tsx]
---

# Test strategy

## Intent

Tests are written first (constitution, principle V) and are the main safety net of a codebase largely written by agents. Without a shared strategy, tests drift to the wrong level (a mocked database instead of a real one), mock internal modules and stop proving anything, hit the network, or lose the link with the acceptance scenario they prove. This standard says what to test at which level, what may be faked and how, and which thresholds hold. It describes the harness already in place: most rules are enforced by ESLint, Vitest or a `pnpm check` script.

Each rule ends with its verification mode: `[lint]`, `[test]`, `[check]` or `[review]` (see `how-to-follow-standards`).

## Rules

### Test levels

- MUST test business logic (pricing, parsing, rules, domain functions) with unit tests named `*.test.ts`, run by the `unit` Vitest project. `[review]`
- MUST test data access, API routes, server actions and scheduled jobs with integration tests named `*.integration.test.ts`, run by the `integration` Vitest project against a real PostgreSQL started by Testcontainers. `[review]`
- MUST test components with Testing Library, querying by role and accessible name; `getByTestId` is reserved for elements with no accessible role or name. `[review]`
- MUST NOT add end-to-end tests before the E2E feature exists; until then, key UI elements carry a stable `data-testid` (constitution, principle V). `[review]`

### Mocks and fakes

- MUST NOT call `vi.mock` or `vi.doMock` on an internal module (relative path or `@/` alias): test through the real module. `[lint]`
- MUST NOT stub the global `fetch` with `vi.stubGlobal`. `[lint]`
- MUST intercept HTTP with MSW through the shared server of `test/msw/server.ts`, which has no default handler: a request the test did not declare fails the test. `[test]`
- MUST control time with Vitest fake timers, never with real waits. `[review]`
- MUST put every external dependency other than HTTP (email sender, clock, file storage) behind an interface injected into the code under test, and pass a fake in tests. `[review]`
- MUST NOT mock the database: data access is tested against the Testcontainers database. `[review]`
- MUST replace external data (Scryfall, Cardmarket files) with small versioned fixtures, never with the real bulk files. `[review]`

### Test hygiene

- MUST satisfy the `vitest/*` rules: no focused or skipped test, at least one assertion, no identical titles, no conditional logic or conditional `expect` in a test, a message on `toThrow`. `[lint]`
- MUST satisfy the `testing-library/*` rules: queries through `screen`, no `container` or direct DOM node access, `user-event` instead of `fireEvent`, awaited async queries. `[lint]`
- MUST NOT exclude code from coverage with a `v8 ignore`, `c8 ignore` or `istanbul ignore` comment. `[lint]`

### Traceability

- MUST give every acceptance scenario and edge case of a spec a bold identifier (`**US1-AS1**`, `**EC1**`), and cite it with the feature number in the title of the test that proves it (`it('001-US1-AS1: ...')`); `pnpm check:traceability` fails a finished feature with an uncited identifier. `[check]`

### Coverage

- MUST keep the global coverage floor of 80 % (lines, functions, branches, statements) set in `vitest.config.ts`; the floor is fixed and never lowered, and `pnpm check:ratchet` rejects a lower value. `[check]`

### Mutation testing

- MUST raise the Stryker `thresholds.break` of `stryker.config.mjs` by hand at the end of each feature, and never lower it; `pnpm check:ratchet` rejects a lower value. `[check]`
- MUST extend the Stryker `mutate` globs to the business code of every new feature. `[review]`
- MUST kill a surviving mutant with a targeted test that asserts the behavior the mutant changes. `[review]`
- MAY disable an equivalent mutant (one no test can tell apart from the original code) with `// Stryker disable next-line <mutator>: reason`, never without a reason. `[review]`

### Design system components

- MUST test each design system component as `ui/design-system` requires (default role, every variant, `asChild`, `disabled`, required labels), plus the CVA wiring of each variant and any keyboard behavior added on top of Radix. `[review]`

## Examples

Good: a unit test that cites its scenario, uses fake timers and passes a fake through an injected interface.

```ts
it('005-US2-AS1: applies the condition discount after the coefficient', () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-12-03T08:00:00Z'));
  const rules = createPricingRules({ clock: fakeClock() });
  expect(rules.salePrice({ trendCents: 4120, condition: 'EX' })).toBe(4078);
});
```

Good: HTTP declared per test through MSW.

```ts
server.use(http.get(SCRYFALL_BULK_DATA_URL, () => HttpResponse.json(bulkDataFixture)));
```

Bad: an internal module mocked, the global fetch stubbed, and a title with no scenario identifier.

```ts
vi.mock('@/features/pricing/rules');
vi.stubGlobal('fetch', vi.fn());
it('works', async () => {
  /* ... */
});
```

## Cross-references

- `ui/design-system`: component testing rules.
- `how-to-follow-standards`: structure and verification modes.
- MSW setup: `vitest.setup.ts`, `test/msw/server.ts`.
- Test projects and coverage floor: `vitest.config.ts`.
- Mutation testing: `stryker.config.mjs`.
- Lint rules on tests: `eslint.config.mjs`.
