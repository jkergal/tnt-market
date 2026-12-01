export function reviewShellCommand(
  command: string,
): { allowed: true; reason?: never } | { allowed: false; reason: string };
