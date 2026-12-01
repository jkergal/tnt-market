// stop hook: runs the full lint and type check at the end of the agent turn.
// On failure, asks the agent to fix the errors (hooks.json caps the retries with loop_limit).
import { spawnSync } from 'node:child_process';

const SOURCE_FILE = /\.(ts|tsx|js|mjs)$/;
const MAX_OUTPUT_CHARS = 4000;

function hasChangedSources() {
  const status = spawnSync('git status --porcelain', { encoding: 'utf8', shell: true });
  return status.stdout.split('\n').some((line) => SOURCE_FILE.test(line.trim()));
}

function run(command) {
  const result = spawnSync(command, { encoding: 'utf8', shell: true, timeout: 150_000 });
  return { ok: result.status === 0, output: `${result.stdout}${result.stderr}`.trim() };
}

try {
  if (hasChangedSources()) {
    const failures = [];
    // The cache is limited to this hook: type-aware rules can serve stale results from a cache,
    // so the pre-push and CI runs (`pnpm check`) never use it.
    const commands = [
      'pnpm lint --cache --cache-location node_modules/.cache/eslint/',
      'pnpm typecheck',
    ];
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
