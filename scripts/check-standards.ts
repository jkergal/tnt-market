import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parse } from 'yaml';
import { z } from 'zod';

const STANDARDS_DIRECTORY = '.standards';
const INDEX_FILE = `${STANDARDS_DIRECTORY}/index.yml`;
const REQUIRED_FRONTMATTER = ['id', 'severity', 'applies_to'] as const;
const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---/;
const STANDARD_ID = /^[a-z0-9-]+(?:\/[a-z0-9-]+)+$/;
const LIST_ITEM_ID = /^\s*[-*]\s+`([^`\n]+)`/gm;
const BACKTICKED = /`([^`\n]+)`/g;
const MODE_TAG = /\[(?:lint|test|check|review)\]/g;
const MODE_AT_END = /\[(?:lint|test|check|review)\]`?\s*$/;

/** Shape of `.standards/index.yml`, shared with `check-agent-config.ts`. */
export const indexSchema = z.object({
  version: z.string(),
  standards: z.array(
    z.object({
      id: z.string().min(1),
      path: z.string().min(1),
      matchers: z.array(z.string().min(1)).min(1),
      severity: z.enum(['must', 'should', 'may']),
      description: z.string().min(1),
    }),
  ),
});

type IndexEntry = z.infer<typeof indexSchema>['standards'][number];

export interface StandardsReport {
  /** Defects: they fail `pnpm check`. */
  errors: string[];
  /** Matchers that select no file: a notice while the code does not exist yet. */
  matcherGaps: string[];
}

/** Parses the YAML frontmatter of a markdown file; `undefined` when absent or not valid YAML. */
export function parseFrontmatter(markdown: string): Record<string, unknown> | undefined {
  const block = FRONTMATTER.exec(markdown)?.[1];
  if (block === undefined) return undefined;
  try {
    const value: unknown = parse(block);
    return typeof value === 'object' && value !== null && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : undefined;
  } catch {
    return undefined;
  }
}

/** Text of a `## <heading>` section, up to the next `##` heading; `undefined` when absent. */
function sectionOf(markdown: string, heading: string): string | undefined {
  const lines = markdown.split(/\r?\n/);
  const start = lines.findIndex((line) => line.trim().toLowerCase() === `## ${heading}`);
  if (start === -1) return undefined;
  const length = lines.slice(start + 1).findIndex((line) => line.startsWith('## '));
  return lines.slice(start + 1, length === -1 ? undefined : start + 1 + length).join('\n');
}

/**
 * Verifies every bullet of the `## Rules` section (`###` subsections included): it carries MUST,
 * SHOULD or MAY, and ends with exactly one verification mode.
 */
export function checkRuleFormat(markdown: string): string[] {
  const lines = markdown.split(/\r?\n/);
  const start = lines.findIndex((line) => line.trim().toLowerCase() === '## rules');
  if (start === -1) return [];
  const problems: string[] = [];
  for (const [offset, line] of lines.slice(start + 1).entries()) {
    if (line.startsWith('## ')) break;
    if (!/^\s*[-*]\s/.test(line)) continue;
    const number = String(start + 2 + offset);
    const quoted = line.trim();
    if (!/\b(?:MUST|SHOULD|MAY)\b/.test(line)) {
      problems.push(
        `Rule at line ${number} has no MUST, SHOULD or MAY: "${quoted}". How to fix: state the rule with one of these keywords.`,
      );
    }
    const modes = line.match(MODE_TAG) ?? [];
    if (modes.length === 0) {
      problems.push(
        `Rule at line ${number} has no verification mode: "${quoted}". How to fix: end it with one of [lint], [test], [check] or [review].`,
      );
    } else if (modes.length > 1 || !MODE_AT_END.test(line)) {
      problems.push(
        `Rule at line ${number} must end with exactly one verification mode: "${quoted}". How to fix: keep a single [lint], [test], [check] or [review] tag at the end of the line.`,
      );
    }
  }
  return problems;
}

/** Standard ids cited in the `## Cross-references` section of a standard. */
export function extractCrossReferences(markdown: string): string[] {
  const section = sectionOf(markdown, 'cross-references') ?? '';
  const tokens = [...section.matchAll(BACKTICKED)].map((match) => match[1] ?? '');
  return [...new Set(tokens.filter((token) => STANDARD_ID.test(token)))];
}

/** Ids listed (first backticked token of each list item) in a plan's `## Applicable standards`. */
export function extractApplicableStandardIds(planMarkdown: string): string[] | undefined {
  const section = sectionOf(planMarkdown, 'applicable standards');
  if (section === undefined) return undefined;
  return [...section.matchAll(LIST_ITEM_ID)].map((match) => match[1] ?? '');
}

function listMarkdownFiles(root: string): string[] {
  return fs
    .globSync(`${STANDARDS_DIRECTORY}/**/*.md`, { cwd: root })
    .map((file) => file.replaceAll('\\', '/'))
    .sort();
}

function readIndex(root: string): IndexEntry[] | string {
  const file = path.join(root, INDEX_FILE);
  if (!fs.existsSync(file)) {
    return `${INDEX_FILE} is missing. How to fix: create it with a \`standards:\` list (see .standards/how-to-follow-standards.md).`;
  }
  try {
    return indexSchema.parse(parse(fs.readFileSync(file, 'utf8'))).standards;
  } catch (error) {
    const reason = error instanceof Error ? (error.message.split('\n')[0] ?? 'invalid') : 'unknown';
    return `${INDEX_FILE} is not valid (${reason}). How to fix: each entry needs id, path, matchers, severity (must | should | may) and description.`;
  }
}

function checkEntry(root: string, entry: IndexEntry, knownIds: Set<string>): string[] {
  const file = path.join(root, entry.path);
  if (!fs.existsSync(file)) {
    return [
      `Index entry "${entry.id}" points to a missing file ${entry.path}. How to fix: create the file or fix the path in ${INDEX_FILE}.`,
    ];
  }
  const markdown = fs.readFileSync(file, 'utf8');
  const frontmatter = parseFrontmatter(markdown);
  if (frontmatter === undefined) {
    return [
      `${entry.path} has no valid frontmatter. How to fix: start the file with a YAML block that defines id, severity and applies_to.`,
    ];
  }
  const missing = REQUIRED_FRONTMATTER.filter((field) => frontmatter[field] === undefined);
  if (missing.length > 0) {
    return [
      `${entry.path} frontmatter lacks: ${missing.join(', ')}. How to fix: add the missing fields to its frontmatter.`,
    ];
  }
  const problems: string[] = [];
  const { id } = frontmatter;
  if (id !== entry.id) {
    problems.push(
      `${entry.path} frontmatter id "${String(id)}" does not match the index id "${entry.id}". How to fix: make both ids identical.`,
    );
  }
  if (frontmatter.severity !== entry.severity) {
    problems.push(
      `${entry.path} frontmatter severity "${String(frontmatter.severity)}" does not match the index severity "${entry.severity}". How to fix: make both severities identical.`,
    );
  }
  problems.push(...checkRuleFormat(markdown).map((problem) => `${entry.path}: ${problem}`));
  for (const reference of extractCrossReferences(markdown).filter((id) => !knownIds.has(id))) {
    problems.push(
      `${entry.path} references unknown standard "${reference}". How to fix: register it in ${INDEX_FILE} or remove the reference.`,
    );
  }
  return problems;
}

function findMatcherGaps(root: string, entries: IndexEntry[]): string[] {
  return entries.flatMap((entry) =>
    entry.matchers
      .filter(
        (matcher) => fs.globSync(matcher, { cwd: root, exclude: ['node_modules'] }).length === 0,
      )
      .map(
        (matcher) =>
          `matcher_gaps: "${entry.id}" matcher "${matcher}" selects no file. Expected while the code does not exist yet; otherwise fix the matcher in ${INDEX_FILE}.`,
      ),
  );
}

function checkPlans(root: string, knownIds: Set<string>): string[] {
  return fs
    .globSync('specs/*/plan.md', { cwd: root })
    .map((file) => file.replaceAll('\\', '/'))
    .sort()
    .flatMap((plan) => {
      const ids = extractApplicableStandardIds(fs.readFileSync(path.join(root, plan), 'utf8'));
      if (ids === undefined) {
        return [
          `${plan} has no "Applicable standards" section. How to fix: add a "## Applicable standards" section that lists the ids of ${INDEX_FILE} matching the planned files (or "None").`,
        ];
      }
      return ids
        .filter((id) => !knownIds.has(id))
        .map(
          (id) =>
            `${plan} lists unknown standard "${id}". How to fix: use an id from ${INDEX_FILE}.`,
        );
    });
}

/** Verifies the registry, the standards files and the `Applicable standards` section of every plan. */
export function checkStandards(root: string): StandardsReport {
  if (!fs.existsSync(path.join(root, STANDARDS_DIRECTORY))) return { errors: [], matcherGaps: [] };

  const entries = readIndex(root);
  if (typeof entries === 'string') return { errors: [entries], matcherGaps: [] };

  const knownIds = new Set(entries.map((entry) => entry.id));
  const registeredPaths = new Set(entries.map((entry) => entry.path));
  const orphans = listMarkdownFiles(root)
    .filter((file) => !registeredPaths.has(file))
    .map(
      (file) =>
        `${file} is not registered in ${INDEX_FILE}. How to fix: add an entry with its id, path, matchers, severity and description.`,
    );

  return {
    errors: [
      ...orphans,
      ...entries.flatMap((entry) => checkEntry(root, entry, knownIds)),
      ...checkPlans(root, knownIds),
    ],
    matcherGaps: findMatcherGaps(root, entries),
  };
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { errors, matcherGaps } = checkStandards(process.cwd());
  if (matcherGaps.length > 0) process.stdout.write(`${matcherGaps.join('\n')}\n`);
  if (errors.length > 0) {
    process.stderr.write(`${errors.join('\n')}\n`);
    process.exitCode = 1;
  }
}
