---
origin: NOKEY
date: 2026-12-02
priority: medium
status: open
---

# Follow-up: Add the deferred design system tests

## Context

`.standards/ui/design-system.md` tags some rules `[test]`, but `src/design-system/` only holds `utils/cn.ts` for now: there is no `tokens.css`, no token registry, no component, and the product owner's palette is unknown. The tests below cannot be written before those files exist, so they were deferred when the standards were introduced.

## What remains to be done

Write each test in the same change as the file it covers, starting with the design system feature.

- **`tokens.css` tests** (Vitest, parse the CSS):
  - three tiers only, each tier references the tier right below it;
  - every declaration is well formed;
  - no primitive (`--tnt-primitive-*`) is redeclared under `.light` or `[data-density]`;
  - no declared token is unused.
- **Token registry test**: `src/design-system/design-tokens.ts` never exposes a primitive, and every `var(--tnt-...)` used by `theme.css` and `design-tokens.ts` is declared in `tokens.css`.
- **Per-component tests** with Vitest and Testing Library: default role, every variant (`it.each` over the variant keys), expected token class per variant, `asChild`, `disabled`, required accessible labels.
- **Accessibility tests** with `vitest-axe` on every design-system component (add the dependency then).
- **WCAG contrast test** (4.5:1 normal text, 3:1 large text and UI boundaries) on the semantic color pairs, once the palette is known (Tier 1 values validated).

Test names cite the scenario identifier of the design system spec. Tick each `[test]` rule of the standard as its test lands.

## Points of attention

- The rule text in `.standards/ui/design-system.md` states these checks already: until the tests exist, they are covered by this follow-up only.
- Do not add `vitest-axe` before the first component exists: knip reports unused dependencies.
