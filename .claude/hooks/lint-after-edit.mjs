// PostToolUse hook (Write, Edit, MultiEdit; Cursor: Write): lints the file the agent just edited
// with the fast (non type-aware) config.
// Safe fixes are applied; remaining errors are sent back to the agent as additional context.
// An edit of a source of the generated agent config (.standards/, .agentignore.yml) runs
// `pnpm agents:sync`.
// Fails silently: a broken hook must never block the agent.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { isAgentConfigSource } from './agent-config-sources.mjs';
import { additionalContextOutput, editedFileOf } from './hook-io.mjs';
import { formatMessages } from './remediation.mjs';

const LINTED_EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.mjs']);
const SKIPPED_SEGMENTS = ['node_modules', '.next', 'generated', '.tmp', '.specify', '.scratch'];
const MAX_REPORTED_MESSAGES = 20;

async function readInput() {
  let raw = '';
  for await (const chunk of process.stdin) {
    raw += chunk;
  }
  return JSON.parse(raw);
}

function shouldLint(filePath) {
  if (typeof filePath !== 'string' || !LINTED_EXTENSIONS.has(path.extname(filePath))) {
    return false;
  }
  const segments = filePath.split(/[\\/]/);
  return !SKIPPED_SEGMENTS.some((segment) => segments.includes(segment)) && existsSync(filePath);
}

try {
  const input = await readInput();
  const filePath = editedFileOf(input);
  if (filePath !== undefined && isAgentConfigSource(filePath, process.cwd())) {
    // Regenerates the agent rules and ignore files; a failure is caught by `pnpm check:agents`.
    spawnSync('pnpm agents:sync', { shell: true, stdio: 'ignore', timeout: 25_000 });
  }
  if (!shouldLint(filePath)) {
    process.exit(0);
  }

  const eslintBin = path.resolve('node_modules', 'eslint', 'bin', 'eslint.js');
  const result = spawnSync(
    process.execPath,
    [
      eslintBin,
      '-c',
      'eslint.config.staged.mjs',
      '--fix',
      '--no-warn-ignored',
      // The cache is safe here: this fast config has no type-aware rules.
      '--cache',
      '--cache-location',
      'node_modules/.cache/eslint-staged/',
      '--format',
      'json',
      filePath,
    ],
    { encoding: 'utf8', timeout: 25_000 },
  );

  const report = JSON.parse(result.stdout || '[]');
  const messages = report.flatMap((file) => formatMessages(file.messages));

  if (messages.length > 0) {
    const shown = messages.slice(0, MAX_REPORTED_MESSAGES).join('\n');
    process.stdout.write(
      JSON.stringify(
        additionalContextOutput(`ESLint errors remain in ${filePath} after auto-fix:\n${shown}`),
      ),
    );
  }
} catch {
  // Silent failure by design.
}
