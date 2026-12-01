// beforeShellExecution hook: refuses the commands that bypass the git hooks or force-push.
// Fails open: a broken hook must never block the agent.
import { reviewShellCommand } from './shell-policy.mjs';

async function readInput() {
  let raw = '';
  for await (const chunk of process.stdin) {
    raw += chunk;
  }
  return JSON.parse(raw);
}

try {
  const input = await readInput();
  const review = reviewShellCommand(String(input.command ?? ''));
  process.stdout.write(
    JSON.stringify(
      review.allowed
        ? { permission: 'allow' }
        : {
            permission: 'deny',
            user_message: `Blocked by .cursor/hooks/guard-shell.mjs: ${review.reason}`,
            agent_message: review.reason,
          },
    ),
  );
} catch {
  process.stdout.write(JSON.stringify({ permission: 'allow' }));
}
