---
id: 'architecture/code-placement'
severity: 'must'
applies_to:
  contexts: [backend, frontend]
  languages: [typescript, tsx]
---

# Code placement

## Intent

Agents and developers add code every day, and without a fixed map they put it wherever the first import works: business logic in `src/core`, a feature reaching into another feature, domain knowledge in generic UI. The codebase then turns into a web of cross-imports where nothing can be changed alone. This standard says where each kind of code lives under `src/` and which imports are forbidden. Most rules are enforced by `depcruise` and `pnpm check:shared`.

Each rule ends with its verification mode: `[lint]`, `[test]`, `[check]` or `[review]` (see `how-to-follow-standards`).

## Rules

### Layers

- MUST put technical services with no business logic (database, env, logger) in `src/core`. `[review]`
- MUST NOT import a feature or an app route from `src/core`; `depcruise` rule `core-is-feature-agnostic`. `[check]`
- MUST put generic UI that does not know the domain (Button, Dialog, `cn`) in `src/design-system`. `[review]`
- MUST NOT import anything from `src` outside `src/design-system` in design system code; `depcruise` rule `design-system-is-leaf`. `[check]`
- MUST put code used by a single feature in `src/features/<x>`. `[review]`
- MUST NOT import a feature from another feature; `depcruise` rule `feature-isolation`. `[check]`
- MUST keep `src/app` to routing and assembly; a route group `(x)` counts as the feature `x`. `[review]`

### Shared business code

- MUST put business code (domain-aware components included) used by at least 2 features in `src/features/shared`; `pnpm check:shared` fails when a file there is used by fewer than 2 features (tests do not count), and the fix is to move it into the feature that uses it. `[check]`
- MUST NOT import a feature or an app route from `src/features/shared`; `depcruise` rule `shared-is-feature-agnostic`. `[check]`
- MUST move a module that two features need to `src/features/shared` if it knows the domain, otherwise to `src/design-system`. `[review]`

## Examples

Good: the pricing helper needed by two features lives in shared code, and each feature imports it from there.

```ts
// src/features/catalogue/price-badge.tsx
import { formatPrice } from '@/features/shared/pricing/format-price';
```

Bad: one feature imports another feature directly (rejected by `depcruise`).

```ts
// src/features/catalogue/price-badge.tsx
import { formatPrice } from '@/features/cart/format-price';
```

## Cross-references

- `ui/design-system`: how design system components are built.
- `how-to-follow-standards`: structure and verification modes.
- Import rules: `.dependency-cruiser.cjs`; shared usage check: `scripts/check-shared.ts`.
