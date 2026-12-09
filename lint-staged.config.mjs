/** Pre-commit tasks on the staged files (run by .husky/pre-commit). */

/** Files written by `pnpm agents:sync` from `.standards/index.yml` and `.agentignore.yml`. */
const GENERATED_AGENT_CONFIG =
  '.cursor/rules .claude/rules .cursorignore .cursorindexingignore .claude/settings.json';

const config = {
  '*.{ts,tsx,js,mjs}': ['pnpm lint:staged', 'prettier --write'],
  '*.{json,md,yml,yaml,css}': ['prettier --write'],
  // Function form: the commands run once, without the staged file names as arguments.
  '{.standards/**,.agentignore.yml}': () => [
    'pnpm agents:sync',
    `git add ${GENERATED_AGENT_CONFIG}`,
  ],
};

export default config;
