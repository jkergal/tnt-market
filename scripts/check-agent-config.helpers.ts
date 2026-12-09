// Shared fixtures of the check-agent-config tests: an in-memory repository and its two sources.
import { type AgentConfigIo, planAgentConfig } from './check-agent-config';

export const indexYml = `version: '1'
standards:
  - id: 'testing/test-strategy'
    path: '.standards/testing/test-strategy.md'
    matchers:
      - 'src/**/*.test.{ts,tsx}'
      - 'test/**/*.ts'
    severity: 'must'
    description: 'What to test: levels, fakes.'
`;

export const agentignoreYml = `deny:
  - data/raw/
  - '*.bulk.json'
  - .env
search_only:
  - .scratch/
`;

/** The two sources of the generated agent config. */
export const sources = (agentignore = agentignoreYml) => ({
  '.standards/index.yml': indexYml,
  '.agentignore.yml': agentignore,
});

/** In-memory repository: file path → content. Directories are derived from the paths. */
export function memoryIo(files: Record<string, string>): AgentConfigIo {
  const paths = Object.keys(files);
  return {
    readFile: (file) => files[file],
    exists: (file) => file in files || paths.some((path) => path.startsWith(`${file}/`)),
    listDir: (dir) => [
      ...new Set(
        paths
          .filter((path) => path.startsWith(`${dir}/`))
          .map((path) => path.slice(dir.length + 1).split('/')[0] ?? ''),
      ),
    ],
  };
}

export const identity = (...[, content]: [string, string]) => Promise.resolve(content);
export const shout = (...[, content]: [string, string]) => Promise.resolve(content.toUpperCase());

/** A repository where every generated file is up to date. */
export async function syncedFiles(files: Record<string, string>): Promise<Record<string, string>> {
  const plan = await planAgentConfig(memoryIo(files), identity);
  const generated = [...plan.files, ...(plan.settings === undefined ? [] : [plan.settings])];
  return { ...files, ...Object.fromEntries(generated.map((file) => [file.path, file.content])) };
}
