// PreToolUse hook (Bash, PowerShell; Cursor: Shell): refuses the commands that bypass the git hooks
// or force-push.
// Fails open: a broken hook must never block the agent.
import { commandOf, denyShellOutput } from './hook-io.mjs';
import { reviewShellCommand } from './shell-policy.mjs';

async function readInput() {
  let raw = '';
  for await (const chunk of process.stdin) {
    raw += chunk;
  }
  return JSON.parse(raw);
}

try {
  const review = reviewShellCommand(commandOf(await readInput()));
  if (!review.allowed) {
    process.stdout.write(JSON.stringify(denyShellOutput(review.reason)));
  }
} catch {
  // Fails open: no output and exit code 0 let the command run.
}
