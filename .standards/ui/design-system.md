---
id: 'ui/design-system'
severity: 'must'
applies_to:
  contexts: [frontend]
  languages: [tsx, typescript, css]
---

# UI design system

## Intent

The UI is built on Radix UI primitives, class-variance-authority (CVA) and a three-tier CSS custom property token system bridged into Tailwind CSS v4 with `@theme inline`. Reusable components live in `src/design-system/components/`. Any deviation (raw color scales, hard-coded colors, variant logic in JSX, a home-made reimplementation of Radix behavior) breaks visual consistency, raises the cost of re-theming and is a rejection criterion in review.

Each rule ends with its verification mode: `[lint]`, `[test]`, `[check]` or `[review]` (see `how-to-follow-standards`).

## Rules

### Reuse before building

- MUST check `src/design-system/components/` before creating or inlining a component. `[review]`
- MUST NOT copy-paste a one-off variant of an existing component. `[review]`
- MUST extend the design system (new token, new CVA variant, new component) when something is missing, instead of bypassing it. `[review]`

### Token architecture

- MUST keep tokens in three tiers in `src/design-system/tokens.css`: primitive (`--tnt-primitive-*`), semantic (`--tnt-color-*`, `--tnt-spacing-*`, `--tnt-radius-*`, `--tnt-type-*`, `--tnt-font-*`, `--tnt-duration-*`) and component (`--tnt-{component}-{property}`). Each tier references only the tier right below it. `[test]`
- MUST NOT redeclare a primitive under `.light` or `[data-density]`. `[test]`
- MUST NOT declare a token that nothing uses. `[test]`
- MUST NOT use `var(--tnt-primitive-*)` outside `tokens.css`. `[lint]`
- MUST declare component tokens in the same change as the component that needs them. `[review]`
- MUST NOT add a user-facing string to a design-system component: labels are required props fed by next-intl. `[lint]`

### Colors

- MUST NOT use Tailwind color scales (`red-*`, `green-*`, `gray-*`, `slate-*`, `zinc-*`, `neutral-*`) in component or feature code. `[lint]`
- MUST NOT use hard-coded colors (`#hex`, `rgb()`, `hsl()`, `oklch()`) in JSX, classes or inline styles. `[lint]`
- MUST use a semantic utility (`text-status-danger`, `bg-bg-elevated`) or a component token (`bg-[var(--tnt-button-primary-bg)]`) for every color intention. `[review]`
- MUST NOT use color as the only signal: stock, condition, mana and status always carry a text or an icon. `[review]`

### Spacing, radius, typography

- MUST NOT use arbitrary values (`p-[13px]`); only `[var(--tnt-...)]` is allowed. `[lint]`
- MUST NOT use a radius above `rounded-lg`. `[lint]`
- MUST use the spacing scale, the radius tokens and the type scale or a type role. `[review]`
- MUST use one `h1` per page, no skipped heading level, no heading style on non-heading content. `[review]`

### Variants with CVA

- MUST NOT choose classes with a ternary or `&&` in `className`. `[lint]`
- MUST declare every variant-driven class choice in `cva()`, name the map `{component}Variants` and export it next to the component. `[review]`
- MUST set `defaultVariants`; boolean variants use `true` / `false` keys. `[review]`

### Class composition and ordering

- MUST NOT build class names with `.join(' ')`: pass arrays or separate arguments to `cva()` / `cn()`. `[lint]`
- MUST split a class list into one string per category once the joined string exceeds Prettier's `printWidth` (100), ordered: layout, size and spacing, color / surface / shape, text, other, state prefixes, breakpoints. `[review]`
- MUST pass `className` from props as the last argument of `cn()`. `[review]`
- MUST NOT hand-sort utilities inside one string: `prettier-plugin-tailwindcss` owns it. `[check]`
- MUST NOT add comments inside `cn()` or `cva()` to label categories. `[review]`

### Components

- MUST use named exports; `export default` only where Next.js requires it. `[lint]`
- MUST NOT use `forwardRef`: `ref` is a regular prop (React 19). `[lint]`
- MUST keep a design-system component under 200 lines. `[lint]`
- MUST extend native or Radix props so `aria-*`, `data-testid` and handlers pass through. `[review]`
- MUST prefer composition (`Card`, `CardHeader`) over prop soup. `[review]`
- MUST keep design-system components Server Component compatible; only components wrapping an interactive Radix primitive carry `'use client'`. `[review]`

### Radix ownership

- MUST wrap the matching `@radix-ui/react-*` primitive for any interaction Radix covers (dialog, popover, select, menu, tooltip, tabs, checkbox, radio group, switch, toast). `[review]`
- MUST NOT set an interactive ARIA role (`dialog`, `menu`, `tooltip`, `tab`...) outside `src/design-system`. `[lint]`
- MUST NOT call `createPortal` outside `src/design-system`. `[lint]`
- MUST use `asChild` with Radix `Slot` for polymorphism, never an `as` prop. `[lint]`

### Inline styles

- MUST NOT set `color` or `backgroundColor` in `style`. `[lint]`
- MAY use `style={{}}` for values computed at runtime (virtualized offsets, widths derived from data). `[review]`

### Disabled state

- MUST use the native `disabled` attribute, never `aria-disabled` or a guarded `onClick`. `[lint]`
- MUST NOT combine `pointer-events-none` with `cursor-not-allowed`. `[lint]`
- MUST show `cursor-not-allowed` on disabled interactive elements. `[review]`

### Focus and accessibility (WCAG 2.1 AA)

- MUST NOT use `outline-none` without a visible `focus-visible` replacement. `[lint]`
- MUST NOT use `<img>`: use `next/image`. `[lint]`
- MUST satisfy the `jsx-a11y` catalogue (alt text, anchors, labels, ARIA props, tab order). `[lint]`
- MUST give every icon-only control an accessible name from i18n, and every form input an associated `Label`. `[review]`
- MUST keep contrast at least 4.5:1 for normal text and 3:1 for large text and UI boundaries. `[test]`
- MUST be able to operate every interactive element from the keyboard, and move focus predictably (into a dialog on open, back to the trigger on close). `[review]`
- MUST have each design-system component pass an axe check. `[test]`

### States of every async view

- MUST render loading (skeleton with the final footprint), empty (message and next action) and error (message and retry) states. `[review]`

### State and responsiveness

- MUST keep filters, sort, pagination and search query in URL search params. `[review]`
- MUST build mobile first and not break at 320, 768, 1024 and 1440 px. `[review]`

### Performance

- MUST use `next/image` with explicit dimensions or the card ratio token for card images. `[review]`
- MUST limit animations to `transform` and `opacity`, with token durations, disabled under `prefers-reduced-motion`. `[review]`

### Testing

- MUST test each design-system component with Vitest and Testing Library (default role, every variant, `asChild`, `disabled`, required labels). `[test]`
- MUST NOT expose a primitive token in the typed registry `src/design-system/design-tokens.ts`. `[test]`
- SHOULD declare in `tokens.css` every `var(--tnt-...)` used by `theme.css` and `design-tokens.ts`. `[test]`

### Escape hatch

When a rule genuinely does not fit, mark the deviation inline with the rule name and a reason: `// eslint-disable-next-line <rule> -- reason`. A disable without a reason is rejected by lint. Disables are temporary and point to a follow-up.

## Token reference

| Intention               | Class                       |
| ----------------------- | --------------------------- |
| Error / danger (text)   | `text-status-danger`        |
| Error / danger (bg)     | `bg-status-danger`          |
| Success (text)          | `text-status-success`       |
| Success (bg)            | `bg-status-success`         |
| Warning (text)          | `text-status-warning`       |
| Info (text)             | `text-status-info`          |
| Primary text            | `text-text-primary`         |
| Secondary text          | `text-text-secondary`       |
| Muted text              | `text-text-muted`           |
| Link text               | `text-text-link`            |
| App background          | `bg-bg-base`                |
| Card / elevated surface | `bg-bg-elevated`            |
| Sunken / inset surface  | `bg-bg-sunken`              |
| Standard border         | `border-border-default`     |
| Subtle border           | `border-border-subtle`      |
| Focus ring              | `border-border-focus`       |
| Accent                  | `bg-accent` / `text-accent` |
| Text on accent          | `text-accent-foreground`    |

## Examples

Good: a semantic token and a variant declared in `cva()`.

```tsx
<span className="text-status-danger">{t('stock.out')}</span>
<Badge tone="danger">{t('stock.out')}</Badge>
```

Bad: a color scale, a hard-coded color and a ternary in JSX.

```tsx
<span className="text-red-600">...</span>
<div style={{ color: '#C4963A' }}>...</div>
<span className={inStock ? 'text-green-600' : 'text-red-600'}>...</span>
```

Good: split by category, `className` last.

```tsx
const buttonVariants = cva([
  'inline-flex items-center justify-center gap-2',
  'h-[var(--tnt-control-height-md)] px-4',
  'rounded-md bg-[var(--tnt-button-primary-bg)]',
  'text-sm font-medium',
  'duration-fast cursor-pointer transition-colors',
  'disabled:cursor-not-allowed disabled:opacity-50',
]);
<Comp className={cn(buttonVariants({ variant, size }), className)} />;
```

Bad: `pointer-events-none` kills the cursor, and `className` comes first.

```tsx
'disabled:pointer-events-none disabled:cursor-not-allowed';
cn(className, buttonVariants({ variant, size }));
```

## Cross-references

- Token source: `src/design-system/tokens.css`
- Tailwind bridge: `src/design-system/theme.css`
- Class merging helper: `src/design-system/utils/cn.ts`
