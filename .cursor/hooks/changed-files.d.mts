export const GIT_STATUS_COMMAND: string;

export function changedSourceFiles(porcelain: string): string[];

export function relatedTestsCommand(files: string[]): string;
