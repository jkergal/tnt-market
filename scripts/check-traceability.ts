import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const SCENARIO_ID = /\*\*((?:US\d+-AS\d+)|(?:EC\d+))\*\*/g;
const TASK_LINE = /^\s*- \[( |x|X)\]/gm;
const SKIPPED_DIRECTORIES = new Set(['node_modules', '.next', 'coverage', 'generated', '.git']);

/** Extracts the bold scenario identifiers (`**US1-AS1**`, `**EC1**`) of a spec, without duplicates. */
export function extractScenarioIds(specMarkdown: string): string[] {
  const ids = [...specMarkdown.matchAll(SCENARIO_ID)].map((match) => match[1] ?? '');
  return [...new Set(ids)];
}

/** A feature is finished when its task list is not empty and has no unchecked task. */
export function isFullyChecked(tasksMarkdown: string): boolean {
  const boxes = [...tasksMarkdown.matchAll(TASK_LINE)].map((match) => match[1]);
  return boxes.length > 0 && !boxes.includes(' ');
}

/** Returns the `NNN-ID` identifiers that no string literal (test title) of the given sources cites. */
export function findMissingIds(
  featureNumber: string,
  ids: string[],
  testSources: string[],
): string[] {
  return ids
    .map((id) => `${featureNumber}-${id}`)
    .filter((fullId) => {
      const insideString = new RegExp(`['"\`][^'"\`\\n]*${fullId}(?![A-Za-z0-9])`);
      return !testSources.some((source) => insideString.test(source));
    });
}

function listTestFiles(directory: string): string[] {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      return SKIPPED_DIRECTORIES.has(entry.name) ? [] : listTestFiles(fullPath);
    }
    return /\.test\.tsx?$/.test(entry.name) ? [fullPath] : [];
  });
}

/** Lists every identifier of a finished feature (all tasks checked) that no test cites. */
export function checkTraceability(rootDirectory: string): string[] {
  const specsDirectory = path.join(rootDirectory, 'specs');
  if (!fs.existsSync(specsDirectory)) return [];

  const testSources = ['src', 'test', 'scripts'].flatMap((folder) =>
    listTestFiles(path.join(rootDirectory, folder)).map((file) => fs.readFileSync(file, 'utf8')),
  );

  return fs
    .readdirSync(specsDirectory, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .flatMap((entry) => {
      const featureNumber = /^(\d+)-/.exec(entry.name)?.[1];
      const specFile = path.join(specsDirectory, entry.name, 'spec.md');
      const tasksFile = path.join(specsDirectory, entry.name, 'tasks.md');
      if (featureNumber === undefined || !fs.existsSync(specFile) || !fs.existsSync(tasksFile)) {
        return [];
      }
      if (!isFullyChecked(fs.readFileSync(tasksFile, 'utf8'))) return [];
      const ids = extractScenarioIds(fs.readFileSync(specFile, 'utf8'));
      return findMissingIds(featureNumber, ids, testSources);
    });
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const missing = checkTraceability(process.cwd());
  if (missing.length > 0) {
    process.stderr.write(
      `Scenarios without a test: ${missing.join(', ')}.\n` +
        'How to fix: name a test after each identifier, for example it("001-US1-AS1: ...").\n',
    );
    process.exitCode = 1;
  }
}
