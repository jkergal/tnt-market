// stop hook: runs the full lint, the type check and the unit tests related to the changed files at
// the end of the agent turn. On failure, asks the agent to fix the errors (hooks.json caps the
// retries with loop_limit).
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { changedSourceFiles, GIT_STATUS_COMMAND, relatedTestsCommand } from './changed-files.mjs';

const MAX_OUTPUT_CHARS = 4000;
// Three commands must fit in the 300 s timeout of the hook (hooks.json).
const COMMAND_TIMEOUT_MS = 95_000;

function listChangedSources() {
  const status = spawnSync(GIT_STATUS_COMMAND, { encoding: 'utf8', shell: true });
  return changedSourceFiles(status.stdout);
}

function run(command) {
  const result = spawnSync(command, { encoding: 'utf8', shell: true, timeout: COMMAND_TIMEOUT_MS });
  return { ok: result.status === 0, output: `${result.stdout}${result.stderr}`.trim() };
}

try {
  const changedFiles = listChangedSources();
  if (changedFiles.length > 0) {
    const failures = [];
    // The cache is limited to this hook: type-aware rules can serve stale results from a cache,
    // so the pre-push and CI runs (`pnpm check`) never use it.
    const commands = [
      'pnpm lint --cache --cache-location node_modules/.cache/eslint/',
      'pnpm typecheck',
    ];
    const existingFiles = changedFiles.filter((file) => existsSync(file));
    if (existingFiles.length > 0) {
      commands.push(relatedTestsCommand(existingFiles));
    }
    for (const command of commands) {
      const { ok, output } = run(command);
      if (!ok) {
        failures.push(`$ ${command}\n${output.slice(-MAX_OUTPUT_CHARS)}`);
      }
    }
    if (failures.length > 0) {
      process.stdout.write(
        JSON.stringify({
          followup_message: `The end-of-turn checks failed. Fix these errors:\n\n${failures.join('\n\n')}`,
        }),
      );
    }
  }
} catch {
  // Silent failure by design.
}
