export const REMEDIATION: Record<string, string>;

export function formatMessages(
  messages: {
    line: number;
    column: number;
    message: string;
    ruleId: string | null;
    severity: number;
  }[],
): string[];
