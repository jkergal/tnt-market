// Sources of the generated agent config (`pnpm agents:sync`): an edit of one of them must be
// followed by a sync, so that the generated rules and ignore files never drift.

const ABSOLUTE = /^(?:[a-zA-Z]:)?\//;

/** @param {string} value */
const toPosix = (value) => value.replaceAll('\\', '/');

/**
 * Whether the edited file is `.agentignore.yml` or lies under `.standards/`, at the project root.
 * @param {string} file Edited file, absolute or relative to the project root.
 * @param {string} root Absolute path of the project root.
 * @returns {boolean}
 */
export function isAgentConfigSource(file, root) {
  const posixFile = toPosix(file);
  const posixRoot = `${toPosix(root).replace(/\/$/, '')}/`;
  let relative = posixFile;
  if (ABSOLUTE.test(posixFile)) {
    if (!posixFile.toLowerCase().startsWith(posixRoot.toLowerCase())) return false;
    relative = posixFile.slice(posixRoot.length);
  }
  relative = relative.replace(/^\.\//, '');
  return relative === '.agentignore.yml' || relative.startsWith('.standards/');
}
