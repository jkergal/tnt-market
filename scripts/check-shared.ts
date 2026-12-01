import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { cruise } from 'dependency-cruiser';

const SHARED_PREFIX = 'src/features/shared/';
const MIN_CONSUMERS = 2;
const TEST_FILE = /\.test\.tsx?$/;
const FEATURE_FOLDER = /^src\/features\/([^/]+)\//;
const ROUTE_GROUP = /^src\/app\/\[locale\]\/\(([^)]+)\)\//;

/** A source module and the source modules it imports (paths relative to the project root). */
export interface ModuleNode {
  source: string;
  dependencies: string[];
}

export interface SharedViolation {
  file: string;
  consumers: string[];
}

/**
 * Feature a module belongs to: `src/features/<x>/**` and the route group `src/app/[locale]/(<x>)/**`
 * both count for `x`. Shared code and every other module belong to no feature.
 */
export function featureOf(source: string): string | undefined {
  const feature = FEATURE_FOLDER.exec(source)?.[1] ?? ROUTE_GROUP.exec(source)?.[1];
  return feature === 'shared' ? undefined : feature;
}

function isTest(source: string): boolean {
  return TEST_FILE.test(source);
}

/** Maps every module to the non-test modules that import it. */
function buildImporters(modules: ModuleNode[]): Map<string, string[]> {
  const importers = new Map<string, string[]>();
  for (const { source, dependencies } of modules.filter((module) => !isTest(module.source))) {
    for (const dependency of dependencies) {
      importers.set(dependency, [...(importers.get(dependency) ?? []), source]);
    }
  }
  return importers;
}

/** Features that use a shared file, directly or through other shared files. */
function collectConsumers(file: string, importers: Map<string, string[]>): string[] {
  const consumers = new Set<string>();
  const visited = new Set([file]);
  const queue = [file];
  for (const current of queue) {
    const sources = importers.get(current) ?? [];
    const sharedImporters = sources.filter(
      (source) => source.startsWith(SHARED_PREFIX) && !visited.has(source),
    );
    for (const source of sharedImporters) visited.add(source);
    queue.push(...sharedImporters);
    for (const source of sources) {
      const feature = featureOf(source);
      if (feature !== undefined) consumers.add(feature);
    }
  }
  return [...consumers].sort();
}

/** Lists the shared files that fewer than two features use: they belong in a feature, not in shared. */
export function findFalselyShared(modules: ModuleNode[]): SharedViolation[] {
  const importers = buildImporters(modules);
  return modules
    .map((module) => module.source)
    .filter((source) => source.startsWith(SHARED_PREFIX) && !isTest(source))
    .map((file) => ({ file, consumers: collectConsumers(file, importers) }))
    .filter((violation) => violation.consumers.length < MIN_CONSUMERS);
}

export function formatViolation({ file, consumers }: SharedViolation): string {
  const [feature] = consumers;
  if (feature === undefined) {
    return `${file} is not used by any feature. How to fix: delete it, or move it to the feature that will use it.`;
  }
  return `${file} is only used by "${feature}". How to fix: move it to src/features/${feature}, or use it from a second feature.`;
}

/** Cruises `src` and returns one message per shared file that is not really shared. */
export async function checkShared(rootDirectory: string): Promise<string[]> {
  if (!fs.existsSync(path.join(rootDirectory, 'src'))) return [];

  const tsConfigFile = path.join(rootDirectory, 'tsconfig.json');
  const result = await cruise(['src'], {
    baseDir: rootDirectory,
    exclude: { path: '^src/generated' },
    ...(fs.existsSync(tsConfigFile) && { tsConfig: { fileName: tsConfigFile } }),
  });
  if (typeof result.output === 'string') {
    throw new TypeError('Expected a structured cruise result');
  }

  const modules = result.output.modules.map((module) => ({
    source: module.source,
    dependencies: module.dependencies.map((dependency) => dependency.resolved),
  }));
  return findFalselyShared(modules).map((violation) => formatViolation(violation));
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const messages = await checkShared(process.cwd());
  if (messages.length > 0) {
    process.stderr.write(`${messages.join('\n')}\n`);
    process.exitCode = 1;
  }
}
