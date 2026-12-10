export function commandOf(input: {
  tool_name?: unknown;
  tool_input?: { command?: unknown };
  command?: unknown;
}): string;

export function editedFileOf(input: {
  tool_input?: { file_path?: unknown; path?: unknown };
}): string | undefined;

export function denyShellOutput(reason: string): {
  hookSpecificOutput: {
    hookEventName: 'PreToolUse';
    permissionDecision: 'deny';
    permissionDecisionReason: string;
  };
};

export function additionalContextOutput(text: string): {
  hookSpecificOutput: { hookEventName: 'PostToolUse'; additionalContext: string };
  additional_context: string;
};

export function blockStopOutput(reason: string): { decision: 'block'; reason: string };

export function mayBlockStop(input: { stop_hook_active?: unknown; loop_count?: unknown }): boolean;
