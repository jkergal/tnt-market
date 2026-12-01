import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  checkTraceability,
  extractScenarioIds,
  findMissingIds,
  isFullyChecked,
} from './check-traceability';

const spec = `
**Acceptance Scenarios**:

1. **US1-AS1** **Given** a, **When** b, **Then** c
2. **US1-AS2** **Given** a, **When** b, **Then** c

### Edge Cases

- **EC1** What happens when x?
- **EC2** What happens when y?
`;

describe('extractScenarioIds', () => {
  it('001-TRACE-1: extracts acceptance scenario and edge case identifiers', () => {
    expect(extractScenarioIds(spec)).toEqual(['US1-AS1', 'US1-AS2', 'EC1', 'EC2']);
  });

  it('001-TRACE-2: ignores duplicates and plain text mentions', () => {
    expect(extractScenarioIds('**US1-AS1** and US2-AS1 and **US1-AS1**')).toEqual(['US1-AS1']);
  });
});

describe('isFullyChecked', () => {
  it('001-TRACE-3: is true when every task is checked', () => {
    expect(isFullyChecked('- [x] T001 a\n- [X] T002 b\n')).toBe(true);
  });

  it('001-TRACE-4: is false when a task is still open', () => {
    expect(isFullyChecked('- [x] T001 a\n- [ ] T002 b\n')).toBe(false);
  });

  it('001-TRACE-5: is false when there is no task at all', () => {
    expect(isFullyChecked('# Tasks\n')).toBe(false);
  });
});

describe('findMissingIds', () => {
  it('001-TRACE-6: reports identifiers that no test title cites', () => {
    const tests = [`it('001-US1-AS1: does a thing', () => {});`, `it('001-EC1: edge', () => {});`];

    expect(findMissingIds('001', ['US1-AS1', 'US1-AS2', 'EC1'], tests)).toEqual(['001-US1-AS2']);
  });

  it('001-TRACE-7: does not accept an identifier outside of a test title', () => {
    const tests = ['// 001-US1-AS1 is covered somewhere\n'];

    expect(findMissingIds('001', ['US1-AS1'], tests)).toEqual(['001-US1-AS1']);
  });
});

describe('checkTraceability', () => {
  const roots: string[] = [];

  function makeRepo(files: Record<string, string>): string {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'trace-'));
    roots.push(root);
    for (const [name, content] of Object.entries(files)) {
      const target = path.join(root, name);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, content);
    }
    return root;
  }

  afterEach(() => {
    for (const root of roots.splice(0)) fs.rmSync(root, { recursive: true, force: true });
  });

  it('001-TRACE-8: passes when there is no spec at all', () => {
    expect(checkTraceability(makeRepo({}))).toEqual([]);
  });

  it('001-TRACE-9: skips features whose tasks are not all checked', () => {
    const root = makeRepo({
      'specs/001-demo/spec.md': spec,
      'specs/001-demo/tasks.md': '- [ ] T001 open\n',
    });

    expect(checkTraceability(root)).toEqual([]);
  });

  it('001-TRACE-10: reports identifiers of a finished feature that no test cites', () => {
    const root = makeRepo({
      'specs/001-demo/spec.md': spec,
      'specs/001-demo/tasks.md': '- [x] T001 done\n',
      'src/a.test.ts': `it('001-US1-AS1: ok', () => {});\nit('001-US1-AS2: ok', () => {});\nit('001-EC1: ok', () => {});\n`,
    });

    expect(checkTraceability(root)).toEqual(['001-EC2']);
  });

  it('001-TRACE-11: passes when every identifier is cited', () => {
    const root = makeRepo({
      'specs/001-demo/spec.md': spec,
      'specs/001-demo/tasks.md': '- [x] T001 done\n',
      'src/a.test.ts': `it('001-US1-AS1 001-US1-AS2 001-EC1 001-EC2', () => {});\n`,
    });

    expect(checkTraceability(root)).toEqual([]);
  });
});
