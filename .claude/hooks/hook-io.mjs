// Input and output of the project hooks, in the Claude Code format. Cursor runs the same hooks from
// .claude/settings.json and maps this format to its own, so each reader accepts both inputs.

/**
 * Shell command of a PreToolUse (Claude Code) or beforeShellExecution (Cursor) input.
 * @param {{ tool_input?: { command?: unknown }, command?: unknown }} input
 * @returns {string}
 */
export function commandOf(input) {
  return String(input.tool_input?.command ?? input.command ?? '');
}

/**
 * File edited by a Write or Edit tool: `file_path` for Claude Code, `path` for Cursor.
 * @param {{ tool_input?: { file_path?: unknown, path?: unknown } }} input
 * @returns {string | undefined}
 */
export function editedFileOf(input) {
  const file = input.tool_input?.file_path ?? input.tool_input?.path;
  return typeof file === 'string' ? file : undefined;
}

/**
 * Refuses a shell command (PreToolUse).
 * @param {string} reason
 */
export function denyShellOutput(reason) {
  return {
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: 'deny',
      permissionDecisionReason: reason,
    },
  };
}

/**
 * Sends text back to the agent after a tool call (PostToolUse). Cursor only documents
 * `additional_context`, so both fields carry the text.
 * @param {string} text
 */
export function additionalContextOutput(text) {
  return {
    hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: text },
    additional_context: text,
  };
}

/**
 * Asks the agent to continue instead of stopping (Stop).
 * @param {string} reason
 */
export function blockStopOutput(reason) {
  return { decision: 'block', reason };
}

/**
 * Whether the end-of-turn hook may still ask for a retry: at most one, for both agents. Claude Code
 * sets `stop_hook_active` after a retry; Cursor counts retries in `loop_count` and sets no cap on
 * Claude hooks.
 * @param {{ stop_hook_active?: unknown, loop_count?: unknown }} input
 * @returns {boolean}
 */
export function mayBlockStop(input) {
  return input.stop_hook_active !== true && Number(input.loop_count ?? 0) < 1;
}
