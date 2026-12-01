// Fix instructions per ESLint rule id, appended to the errors the hook sends back to the agent.
// Rules with a custom message (no-restricted-syntax, no-restricted-properties) already explain the
// fix in the message itself; this table covers the rules whose default message only states the problem.

export const REMEDIATION = {
  '@typescript-eslint/no-explicit-any':
    'Replace `any` with a precise type, `unknown` plus narrowing, or a zod schema parse at the boundary.',
  '@typescript-eslint/consistent-type-imports':
    'Use `import type { X }` for imports only used as types.',
  '@typescript-eslint/naming-convention':
    'Rename to camelCase (PascalCase for components and types, UPPER_CASE for constants).',
  '@typescript-eslint/strict-boolean-expressions':
    'Compare explicitly (`value !== undefined`, `text.length > 0`) instead of relying on truthiness.',
  'import/no-unresolved':
    'Check the path and the "@/" alias (src/*), and that the package is declared in package.json.',
  'react-hooks/exhaustive-deps':
    'Add the missing dependency, or restructure so the effect no longer needs it. Never silence this rule.',
  'react/no-array-index-key': 'Use a stable id from the data as the key, not the array index.',
  '@next/next/no-img-element': 'Use `next/image` instead of a raw <img>.',
  'vitest/expect-expect':
    'Add at least one `expect(...)` assertion: a test without one proves nothing.',
  'vitest/no-focused-tests': 'Remove `.only`: it silently skips the rest of the suite.',
  'vitest/no-disabled-tests':
    'Remove `.skip`, or fix the test. A skipped test must be tracked in a follow-up.',
  'vitest/no-conditional-in-test':
    'Remove the if/ternary from the test body: write one test per branch, or use `it.each`.',
  'vitest/no-conditional-expect': 'Assert unconditionally; split the branches into separate tests.',
  'vitest/require-to-throw-message':
    'Pass the expected message or a regex to `toThrow(...)` so the test pins the right error.',
  'testing-library/prefer-screen-queries': 'Query through `screen` (`screen.getByRole(...)`).',
  'testing-library/no-container':
    'Do not query the container: use `screen.getByRole` / `getByLabelText` to test what the user sees.',
  'testing-library/no-node-access':
    'Do not walk the DOM (`.parentElement`, `.firstChild`): query by role, label or text.',
  'testing-library/prefer-user-event': 'Use `userEvent` instead of `fireEvent`.',
  complexity:
    'Split the function: extract branches into small named helpers or a lookup table. Raising the threshold is exceptional and must be justified.',
  'max-depth': 'Flatten the nesting with early returns or extract the inner block into a function.',
  'max-params': 'Group the parameters into a single typed options object.',
  'max-nested-callbacks': 'Extract the inner callbacks into named functions.',
  'max-lines':
    'Split the file by responsibility into smaller modules. Raising the limit is exceptional and must be justified.',
  'max-lines-per-function':
    'Extract cohesive steps into named helper functions. Raising the limit is exceptional and must be justified.',
  'better-tailwindcss/no-unknown-classes':
    'The class does not exist in the Tailwind theme. Use a token class defined in src/app/globals.css, or add the token there first.',
  'import/no-default-export':
    'Use a named export. Default exports are only allowed for Next.js convention files (page, layout, error, route...).',
  'unicorn/filename-case': 'Rename the file in kebab-case (for example `order-summary.tsx`).',
  '@eslint-community/eslint-comments/require-description':
    'Add a justification: `// eslint-disable-next-line rule -- reason`.',
  '@eslint-community/eslint-comments/no-unlimited-disable':
    'Name the rule(s) being disabled: `// eslint-disable-next-line rule-name -- reason`.',
  'no-warning-comments':
    'Remove the coverage exclusion comment. Test the code, or, for plumbing with no logic, add the file to `coverage.exclude` in vitest.config.ts (a harness change, reviewed in the PR).',
};

/**
 * Turns ESLint messages into one line per error, with the fix instruction when one is known.
 * @param {{ line: number, column: number, message: string, ruleId: string | null, severity: number }[]} messages
 * @returns {string[]}
 */
export function formatMessages(messages) {
  return messages
    .filter((message) => message.severity === 2)
    .map((message) => {
      const base = `${message.line}:${message.column} ${message.message} (${message.ruleId})`;
      const hint = REMEDIATION[message.ruleId];
      return hint === undefined ? base : `${base}\n    How to fix: ${hint}`;
    });
}
