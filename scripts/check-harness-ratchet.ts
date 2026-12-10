import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const VITEST_CONFIG = 'vitest.config.ts';
const STRYKER_CONFIG = 'stryker.config.mjs';
const COVERAGE_METRICS = ['lines', 'functions', 'branches', 'statements'] as const;
const HARNESS_LABEL = 'harness-change';
const HARNESS_FILES = [
  /^vitest(\.[\w-]+)?\.config\.ts$/,
  /^stryker\.config\.mjs$/,
  /^knip\.jsonc?$/,
  /^eslint\.config(\.[\w-]+)?\.mjs$/,
  /^\.dependency-cruiser\.cjs$/,
  /^\.jscpd\.json$/,
  /^\.claude\/(settings\.json|hooks\/)/,
  /^\.github\/workflows\//,
  /^\.husky\//,
  /^scripts\/check-[\w-]+\.ts$/,
  /^\.specify\/extensions\.yml$/,
  /^\.specify\/templates\/overrides\//,
];

type CoverageMetric = (typeof COVERAGE_METRICS)[number];

export interface Thresholds {
  coverage: Record<CoverageMetric, number>;
  mutationBreak: number;
}

/** Returns the content of a config file, or undefined when it does not exist. */
type ReadFile = (file: string) => string | undefined;

function numberAfter(source: string, key: string): number {
  const value = new RegExp(`\\b${key}\\s*:\\s*(\\d+(?:\\.\\d+)?)`).exec(source)?.[1];
  return value === undefined ? 0 : Number(value);
}

/** Reads the coverage thresholds of the Vitest config and the `break` of the Stryker config. */
export function readThresholds(vitestSource: string, strykerSource: string): Thresholds {
  const coverageBlock = /thresholds\s*:\s*\{([^}]*)\}/.exec(vitestSource)?.[1] ?? '';
  const strykerBlock = /thresholds\s*:\s*\{([^}]*)\}/.exec(strykerSource)?.[1] ?? '';
  const coverage = Object.fromEntries(
    COVERAGE_METRICS.map((metric) => [metric, numberAfter(coverageBlock, metric)]),
  ) as Record<CoverageMetric, number>;
  return { coverage, mutationBreak: numberAfter(strykerBlock, 'break') };
}

const fixHint =
  'How to fix: restore the previous value. Thresholds are never lowered (see the Workflow section of AGENTS.md): test the code instead.';

/** Lists every threshold that is lower than on the base branch. */
export function findLoweredThresholds(base: Thresholds, current: Thresholds): string[] {
  const lowered = COVERAGE_METRICS.filter(
    (metric) => current.coverage[metric] < base.coverage[metric],
  ).map(
    (metric) =>
      `${VITEST_CONFIG}: coverage.${metric} went from ${String(base.coverage[metric])} to ${String(current.coverage[metric])}. ${fixHint}`,
  );
  if (current.mutationBreak < base.mutationBreak) {
    lowered.push(
      `${STRYKER_CONFIG}: mutation break went from ${String(base.mutationBreak)} to ${String(current.mutationBreak)}. ${fixHint}`,
    );
  }
  return lowered;
}

/** Compares the thresholds of the base branch with the current ones. */
export function checkRatchet({
  readBase,
  readCurrent,
}: {
  readBase: ReadFile;
  readCurrent: ReadFile;
}): string[] {
  const read = (reader: ReadFile) => {
    const vitest = reader(VITEST_CONFIG);
    const stryker = reader(STRYKER_CONFIG);
    return vitest === undefined || stryker === undefined
      ? undefined
      : readThresholds(vitest, stryker);
  };
  const base = read(readBase);
  const current = read(readCurrent);
  if (base === undefined || current === undefined) return [];
  return findLoweredThresholds(base, current);
}

/** A pull request that changes the harness must carry the `harness-change` label. */
export function findUnlabeledHarnessChanges(changedFiles: string[], labels: string[]): string[] {
  if (labels.includes(HARNESS_LABEL)) return [];
  const harnessFiles = changedFiles.filter((file) =>
    HARNESS_FILES.some((pattern) => pattern.test(file)),
  );
  return harnessFiles.length === 0
    ? []
    : [
        `This change touches the harness (${harnessFiles.join(', ')}) without the "${HARNESS_LABEL}" label. ` +
          `How to fix: if weakening a check was not intended, revert these files and fix the code instead; otherwise a human reviewer adds the "${HARNESS_LABEL}" label.`,
      ];
}

function git(args: string[]): string | undefined {
  try {
    return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch {
    return undefined;
  }
}

function readFromDisk(file: string): string | undefined {
  const fullPath = path.join(process.cwd(), file);
  return fs.existsSync(fullPath) ? fs.readFileSync(fullPath, 'utf8') : undefined;
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const baseRef = process.env.HARNESS_BASE_REF ?? 'origin/main';
  const messages = checkRatchet({
    readBase: (file) => git(['show', `${baseRef}:${file}`]),
    readCurrent: readFromDisk,
  });
  // Labels are only known in CI (pull request event); locally, only the ratchet is checked.
  const labels = process.env.PR_LABELS;
  if (labels !== undefined) {
    const changedFiles = (git(['diff', '--name-only', `${baseRef}...HEAD`]) ?? '')
      .split('\n')
      .filter((file) => file.length > 0);
    messages.push(...findUnlabeledHarnessChanges(changedFiles, labels.split(',')));
  }
  if (messages.length > 0) {
    process.stderr.write(`${messages.join('\n')}\n`);
    process.exitCode = 1;
  }
}
