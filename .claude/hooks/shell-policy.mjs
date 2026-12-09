// Decides whether the agent may run a shell command: the git hooks (pre-commit, pre-push) and the
// remote history must not be bypassed when a check is red.

const SKIP_HOOKS_REASON =
  'Bypassing the git hooks is not allowed. Run `pnpm check`, fix every reported error, then run the command again without the bypass.';
const FORCE_PUSH_REASON =
  'A plain force push can overwrite remote work. Use `git push --force-with-lease` on your own branch, never on main.';

const QUOTED = /"[^"]*"|'[^']*'/g;
const SEGMENT_SEPARATOR = /&&|\|\||[;|\n]/;
const HUSKY_DISABLED = /\bHUSKY\s*=\s*["']?0\b/;
const HOOKS_PATH_OVERRIDE = /core\.hooksPath/i;
const SHORT_FLAGS = /^-[a-zA-Z]+$/;
const GIT_OPTIONS_WITH_VALUE = new Set(['-c', '-C']);

/** @param {string[]} tokens */
function gitSubcommand(tokens) {
  for (let index = 1; index < tokens.length; index += 1) {
    const token = tokens[index] ?? '';
    if (GIT_OPTIONS_WITH_VALUE.has(token)) {
      index += 1;
    } else if (!token.startsWith('-')) {
      return token;
    }
  }
  return undefined;
}

/** @param {string[]} tokens @param {string} letter */
function hasShortFlag(tokens, letter) {
  return tokens.some((token) => SHORT_FLAGS.test(token) && token.includes(letter));
}

/** @param {string} segment @returns {string | undefined} */
function reviewGitSegment(segment) {
  const tokens = segment.trim().split(/\s+/);
  if (!/^git(\.exe)?$/.test(tokens[0] ?? '')) return undefined;
  const subcommand = gitSubcommand(tokens);
  if (tokens.includes('--no-verify') || (subcommand === 'commit' && hasShortFlag(tokens, 'n'))) {
    return SKIP_HOOKS_REASON;
  }
  if (subcommand === 'push' && (tokens.includes('--force') || hasShortFlag(tokens, 'f'))) {
    return FORCE_PUSH_REASON;
  }
  return undefined;
}

/**
 * @param {string} command
 * @returns {{ allowed: true } | { allowed: false, reason: string }}
 */
export function reviewShellCommand(command) {
  if (HUSKY_DISABLED.test(command) || HOOKS_PATH_OVERRIDE.test(command)) {
    return { allowed: false, reason: SKIP_HOOKS_REASON };
  }
  const unquoted = command.replaceAll(QUOTED, '""');
  for (const segment of unquoted.split(SEGMENT_SEPARATOR)) {
    const reason = reviewGitSegment(segment);
    if (reason !== undefined) return { allowed: false, reason };
  }
  return { allowed: true };
}
