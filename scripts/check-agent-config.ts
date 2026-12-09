import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parse } from 'yaml';
import type { z } from 'zod';
import { indexSchema } from './check-standards';

const INDEX_FILE = '.standards/index.yml';
const CURSOR_RULES = '.cursor/rules';
const CLAUDE_RULES = '.claude/rules';
const GENERATED_PREFIX = 'std-';
const GENERATED_NOTICE = `<!-- Generated from \`${INDEX_FILE}\` by \`pnpm agents:sync\`. Do not edit. -->`;
const SYNC_HINT = `How to fix: edit \`${INDEX_FILE}\`, then run \`pnpm agents:sync\`.`;

/** Cursor-only locations that would split a single source between the two agents. */
const LEGACY_LOCATIONS = [
  {
    path: '.cursor/skills',
    message:
      '.cursor/skills/ exists. Skills live in `.claude/skills/` (read by Cursor and Claude Code). How to fix: move its content to `.claude/skills/` and delete `.cursor/skills/`.',
  },
  {
    path: '.cursor/hooks.json',
    message:
      '.cursor/hooks.json exists. Hooks live in `.claude/settings.json` and `.claude/hooks/` (run by Cursor and Claude Code); a Cursor copy would run every hook twice. How to fix: move its hooks to `.claude/settings.json` and delete `.cursor/hooks.json`.',
  },
];

type StandardEntry = z.infer<typeof indexSchema>['standards'][number];

/** Repository access, injected so that the logic is tested without touching the disk. */
export interface AgentConfigIo {
  /** Content of a file, or undefined when it does not exist. */
  readFile: (file: string) => string | undefined;
  /** Whether a file or a directory exists. */
  exists: (file: string) => boolean;
  /** Names of the entries of a directory, or an empty list when it does not exist. */
  listDir: (dir: string) => string[];
}

/** Formats a generated file the way `pnpm format` would. */
export type Format = (file: string, content: string) => Promise<string>;

export interface GeneratedFile {
  path: string;
  content: string;
}

export interface AgentConfigPlan {
  /** Every generated file with its expected (formatted) content. */
  files: GeneratedFile[];
  /** Generated files that no longer have a source and must be deleted. */
  remove: string[];
  /** Problems that prevent the generation. */
  errors: string[];
}

/** File-name slug of a standard id: `testing/test-strategy` → `testing-test-strategy`. */
export function standardSlug(id: string): string {
  return id.replaceAll('/', '-');
}

/** Expands the first brace group of a glob, recursively: `*.{ts,tsx}` → `*.ts`, `*.tsx`. */
export function expandBraces(glob: string): string[] {
  const match = /\{([^{}]*)\}/.exec(glob);
  if (match === null) return [glob];
  const before = glob.slice(0, match.index);
  const after = glob.slice(match.index + match[0].length);
  return (match[1] ?? '')
    .split(',')
    .flatMap((alternative) => expandBraces(`${before}${alternative}${after}`));
}

/** The Cursor and Claude Code rules that load a standard on the files it applies to. */
export function renderStandardRules(entry: StandardEntry): GeneratedFile[] {
  const slug = standardSlug(entry.id);
  const body = [
    '',
    GENERATED_NOTICE,
    '',
    `Before creating or editing these files, read and apply \`${entry.path}\` (severity: ${entry.severity}). ${entry.description}`,
    '',
  ].join('\n');
  const cursorFrontmatter = [
    '---',
    `description: ${JSON.stringify(entry.description)}`,
    `globs: ${entry.matchers.flatMap(expandBraces).join(',')}`,
    'alwaysApply: false',
    '---',
  ].join('\n');
  const claudeFrontmatter = [
    '---',
    'paths:',
    ...entry.matchers.map((matcher) => `  - '${matcher.replaceAll("'", "''")}'`),
    '---',
  ].join('\n');
  return [
    {
      path: `${CURSOR_RULES}/${GENERATED_PREFIX}${slug}.mdc`,
      content: `${cursorFrontmatter}\n${body}`,
    },
    {
      path: `${CLAUDE_RULES}/${GENERATED_PREFIX}${slug}.md`,
      content: `${claudeFrontmatter}\n${body}`,
    },
  ];
}

function readRegistry(io: AgentConfigIo): StandardEntry[] | string {
  try {
    return indexSchema.parse(parse(io.readFile(INDEX_FILE) ?? '')).standards;
  } catch {
    return `${INDEX_FILE} is missing or not valid, so the agent rules cannot be generated. How to fix: run \`pnpm check:standards\` and fix what it reports.`;
  }
}

function listGenerated(io: AgentConfigIo, dir: string, extension: string): string[] {
  return io
    .listDir(dir)
    .filter((name) => name.startsWith(GENERATED_PREFIX) && name.endsWith(extension))
    .map((name) => `${dir}/${name}`);
}

/** Computes every generated file and the stale ones, without writing anything. */
export async function planAgentConfig(io: AgentConfigIo, format: Format): Promise<AgentConfigPlan> {
  const entries = readRegistry(io);
  if (typeof entries === 'string') return { files: [], remove: [], errors: [entries] };

  const files = await Promise.all(
    entries.flatMap(renderStandardRules).map(async (file) => ({
      path: file.path,
      content: await format(file.path, file.content),
    })),
  );
  const expected = new Set(files.map((file) => file.path));
  const remove = [
    ...listGenerated(io, CURSOR_RULES, '.mdc'),
    ...listGenerated(io, CLAUDE_RULES, '.md'),
  ].filter((file) => !expected.has(file));
  return { files, remove, errors: [] };
}

const normalize = (content: string) => content.replaceAll('\r\n', '\n');

/** Lists every generated file that differs from its source, and every stale one. */
export async function checkAgentConfig(io: AgentConfigIo, format: Format): Promise<string[]> {
  const plan = await planAgentConfig(io, format);
  const drifted = plan.files
    .filter((file) => normalize(io.readFile(file.path) ?? '') !== normalize(file.content))
    .map((file) => `${file.path} is missing or out of date. ${SYNC_HINT}`);
  const stale = plan.remove.map((file) => `${file} has no standard in ${INDEX_FILE}. ${SYNC_HINT}`);
  const legacy = LEGACY_LOCATIONS.filter((location) => io.exists(location.path)).map(
    (location) => location.message,
  );
  return [...plan.errors, ...drifted, ...stale, ...legacy];
}

const diskIo: AgentConfigIo = {
  readFile: (file) => {
    const fullPath = path.join(process.cwd(), file);
    return fs.existsSync(fullPath) ? fs.readFileSync(fullPath, 'utf8') : undefined;
  },
  exists: (file) => fs.existsSync(path.join(process.cwd(), file)),
  listDir: (dir) => {
    const fullPath = path.join(process.cwd(), dir);
    return fs.existsSync(fullPath) ? fs.readdirSync(fullPath) : [];
  },
};

async function formatWithPrettier(file: string, content: string): Promise<string> {
  const prettier = await import('prettier');
  const fullPath = path.join(process.cwd(), file);
  const info = await prettier.getFileInfo(fullPath, { ignorePath: '.prettierignore' });
  if (info.ignored || info.inferredParser === null) return content;
  const config = (await prettier.resolveConfig(fullPath)) ?? {};
  return prettier.format(content, { ...config, filepath: fullPath });
}

async function main(write: boolean): Promise<void> {
  if (!write) {
    const messages = await checkAgentConfig(diskIo, formatWithPrettier);
    if (messages.length > 0) {
      process.stderr.write(`${messages.join('\n')}\n`);
      process.exitCode = 1;
    }
    return;
  }
  const plan = await planAgentConfig(diskIo, formatWithPrettier);
  for (const file of plan.files) {
    const fullPath = path.join(process.cwd(), file.path);
    if (normalize(diskIo.readFile(file.path) ?? '') === normalize(file.content)) continue;
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, file.content);
  }
  for (const file of plan.remove) fs.rmSync(path.join(process.cwd(), file));
  if (plan.errors.length > 0) {
    process.stderr.write(`${plan.errors.join('\n')}\n`);
    process.exitCode = 1;
  }
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main(process.argv.includes('--write'));
}
