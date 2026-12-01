import { describe, expect, it } from 'vitest';
import { reviewShellCommand } from '../../.cursor/hooks/shell-policy.mjs';

describe('reviewShellCommand', () => {
  it.each([
    'git commit --no-verify -m "feat: x"',
    'git push --no-verify',
    'git commit -n -m "feat: x"',
    'git commit -nm "feat: x"',
    'pnpm lint && git commit -anm "feat: x"',
    'HUSKY=0 git push',
    "$env:HUSKY='0'; git push",
    'git -c core.hooksPath=/dev/null commit -m "feat: x"',
  ])('refuses to skip the git hooks: %s', (command) => {
    const review = reviewShellCommand(command);

    expect(review.allowed).toBe(false);
    expect(review.reason).toContain('pnpm check');
  });

  it.each([
    'git push --force',
    'git push -f origin main',
    'git push origin feature -uf',
    'git status; git push --force origin x',
  ])('refuses a plain force push: %s', (command) => {
    const review = reviewShellCommand(command);

    expect(review.allowed).toBe(false);
    expect(review.reason).toContain('--force-with-lease');
  });

  it.each([
    'git push --force-with-lease',
    'git push -u origin chore/x',
    'git commit -m "docs: explain why -n and --no-verify are refused"',
    'git commit -am "feat: x"',
    'pnpm vitest run --project unit -t "no-verify"',
    'git log -n 5',
    'node script.mjs --force',
  ])('allows a regular command: %s', (command) => {
    expect(reviewShellCommand(command)).toEqual({ allowed: true });
  });
});
