import { ESLint } from 'eslint';

let eslint: ESLint | undefined;

/** Loads the staged config once. The first run loads every plugin and the import resolver. */
export async function warmUpEslint(): Promise<void> {
  eslint = new ESLint({ overrideConfigFile: 'eslint.config.staged.mjs' });
  await lint('export const a = 1;\n', 'src/core/warmup.ts');
}

export async function lint(code: string, filePath: string) {
  if (eslint === undefined) throw new Error('Call warmUpEslint() in beforeAll first.');
  const [result] = await eslint.lintText(code, { filePath });
  return result?.messages ?? [];
}

export async function ruleIds(code: string, filePath: string) {
  return (await lint(code, filePath)).map((message) => message.ruleId);
}
