// Changed JavaScript and TypeScript sources of the working tree, shared by the end-of-turn hook.

// Without `--untracked-files=all`, git collapses a new folder into one line (`?? src/features/x/`)
// that carries no file extension, so a feature created in a new folder would skip every check.
export const GIT_STATUS_COMMAND = 'git status --porcelain --untracked-files=all';

const SOURCE_FILE = /\.(ts|tsx|js|mjs)$/;
const STATUS_PREFIX_LENGTH = 3;
const RENAME_SEPARATOR = ' -> ';

/** @param {string} entry */
function unquote(entry) {
  return entry.startsWith('"') && entry.endsWith('"') ? entry.slice(1, -1) : entry;
}

/**
 * Parses `git status --porcelain` output into the changed source paths (new path for renames).
 * @param {string} porcelain
 * @returns {string[]}
 */
export function changedSourceFiles(porcelain) {
  return porcelain
    .split(/\r?\n/)
    .filter((line) => line.length > STATUS_PREFIX_LENGTH)
    .map((line) => unquote(line.slice(STATUS_PREFIX_LENGTH).split(RENAME_SEPARATOR).at(-1) ?? ''))
    .filter((file) => SOURCE_FILE.test(file));
}

/**
 * Builds the command that runs only the unit tests importing the given files.
 * @param {string[]} files
 * @returns {string}
 */
export function relatedTestsCommand(files) {
  const quoted = files.map((file) => `"${file}"`).join(' ');
  return `pnpm vitest related --run --project unit --passWithNoTests ${quoted}`;
}
