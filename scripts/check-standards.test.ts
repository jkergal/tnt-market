import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { useTempProjects } from '../test/helpers/temp-project';
import {
  checkRuleFormat,
  checkStandards,
  extractApplicableStandardIds,
  extractCrossReferences,
  parseFrontmatter,
} from './check-standards';

const INDEX = `version: '1'
standards:
  - id: 'ui/design-system'
    path: '.standards/ui/design-system.md'
    matchers:
      - 'src/**/*.tsx'
    severity: 'must'
    description: 'UI rules.'
`;

const STANDARD = `---
id: 'ui/design-system'
severity: 'must'
applies_to:
  contexts: [frontend]
---

# UI design system

## Cross-references

- Token source: \`src/design-system/tokens.css\`
`;

const PLAN = `# Plan

## Applicable standards

- \`ui/design-system\`: the feature adds a button.

## Next
`;

const VALID_PROJECT = {
  '.standards/index.yml': INDEX,
  '.standards/ui/design-system.md': STANDARD,
  'src/page.tsx': 'export const page = 1;\n',
};

describe('parseFrontmatter', () => {
  it('STANDARDS-1: reads the YAML frontmatter of a markdown file', () => {
    expect(parseFrontmatter(STANDARD)).toMatchObject({ id: 'ui/design-system', severity: 'must' });
  });

  it('STANDARDS-2: returns undefined when there is no frontmatter or it is not valid YAML', () => {
    expect(parseFrontmatter('# Title\n')).toBeUndefined();
    expect(parseFrontmatter('---\nid: [unclosed\n---\n')).toBeUndefined();
  });
});

describe('extractCrossReferences', () => {
  it('STANDARDS-3: lists the standard ids of the Cross-references section only', () => {
    const markdown = [
      'Intro mentions `testing/ignored`.',
      '## Cross-references',
      '- See `code/error-shape` and `src/design-system/utils/cn.ts`.',
      '## Other',
      '- `testing/also-ignored`',
    ].join('\n');

    expect(extractCrossReferences(markdown)).toEqual(['code/error-shape']);
  });
});

describe('extractApplicableStandardIds', () => {
  it('STANDARDS-4: lists the backticked ids of the Applicable standards section', () => {
    expect(extractApplicableStandardIds(PLAN)).toEqual(['ui/design-system']);
  });

  it('STANDARDS-5: returns undefined when the plan has no Applicable standards section', () => {
    expect(extractApplicableStandardIds('# Plan\n\n## Summary\n')).toBeUndefined();
  });

  it('STANDARDS-6: returns an empty list when the section names no standard', () => {
    expect(extractApplicableStandardIds('## Applicable standards\n\nNone.\n')).toEqual([]);
  });
});

describe('checkStandards', () => {
  const project = useTempProjects('check-standards-');

  it('STANDARDS-7: reports nothing for a consistent registry', () => {
    expect(checkStandards(project(VALID_PROJECT))).toEqual({ errors: [], matcherGaps: [] });
  });

  it('STANDARDS-8: reports nothing when there is no .standards folder', () => {
    expect(checkStandards(project({ 'src/page.tsx': '' }))).toEqual({
      errors: [],
      matcherGaps: [],
    });
  });

  it('STANDARDS-9: flags a standard file that is not in the index', () => {
    const root = project({ ...VALID_PROJECT, '.standards/code/orphan.md': STANDARD });

    const { errors } = checkStandards(root);

    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('.standards/code/orphan.md is not registered');
    expect(errors[0]).toContain('How to fix');
  });

  it('STANDARDS-10: flags an index entry whose path does not exist', () => {
    const root = project({ ...VALID_PROJECT, '.standards/ui/design-system.md': '' });
    fs.rmSync(path.join(root, '.standards/ui/design-system.md'));

    const { errors } = checkStandards(root);

    expect(errors[0]).toContain('"ui/design-system" points to a missing file');
  });

  it('STANDARDS-11: flags a missing or invalid frontmatter', () => {
    const root = project({ ...VALID_PROJECT, '.standards/ui/design-system.md': '# No header\n' });

    expect(checkStandards(root).errors[0]).toContain('has no valid frontmatter');
  });

  it('STANDARDS-12: flags a frontmatter without id, severity or applies_to', () => {
    const root = project({
      ...VALID_PROJECT,
      '.standards/ui/design-system.md': "---\nid: 'ui/design-system'\n---\n",
    });

    const { errors } = checkStandards(root);

    expect(errors[0]).toContain('severity');
    expect(errors[0]).toContain('applies_to');
  });

  it('STANDARDS-13: flags a frontmatter id that differs from the index id', () => {
    const root = project({
      ...VALID_PROJECT,
      '.standards/ui/design-system.md': STANDARD.replace(
        "id: 'ui/design-system'",
        "id: 'ui/other'",
      ),
    });

    expect(checkStandards(root).errors[0]).toContain('id "ui/other" does not match');
  });

  it('STANDARDS-14: reports a matcher that selects no file as a gap, not as an error', () => {
    const root = project({ ...VALID_PROJECT, 'src/page.tsx': '' });
    fs.rmSync(path.join(root, 'src/page.tsx'));

    expect(checkStandards(root)).toEqual({
      errors: [],
      matcherGaps: [
        expect.stringContaining('matcher_gaps: "ui/design-system" matcher "src/**/*.tsx"'),
      ],
    });
  });

  it('STANDARDS-15: flags a cross-reference to an unknown standard', () => {
    const root = project({
      ...VALID_PROJECT,
      '.standards/ui/design-system.md': `${STANDARD}- See \`code/unknown\`.\n`,
    });

    expect(checkStandards(root).errors[0]).toContain('references unknown standard "code/unknown"');
  });

  it('STANDARDS-16: flags an index that is not valid YAML', () => {
    const root = project({ ...VALID_PROJECT, '.standards/index.yml': 'standards: [unclosed' });

    expect(checkStandards(root).errors[0]).toContain('.standards/index.yml is not valid');
  });

  it('STANDARDS-17: flags a plan without the Applicable standards section', () => {
    const root = project({ ...VALID_PROJECT, 'specs/001-catalog/plan.md': '# Plan\n' });

    const { errors } = checkStandards(root);

    expect(errors[0]).toContain('specs/001-catalog/plan.md has no "Applicable standards" section');
  });

  it('STANDARDS-18: flags a plan that lists an unknown standard id', () => {
    const root = project({
      ...VALID_PROJECT,
      'specs/001-catalog/plan.md': '## Applicable standards\n\n- `ui/unknown`\n',
    });

    expect(checkStandards(root).errors[0]).toContain('lists unknown standard "ui/unknown"');
  });

  it('STANDARDS-19: accepts a plan that lists known ids', () => {
    const root = project({ ...VALID_PROJECT, 'specs/001-catalog/plan.md': PLAN });

    expect(checkStandards(root).errors).toEqual([]);
  });

  it('STANDARDS-24: flags a frontmatter severity that differs from the index severity', () => {
    const root = project({
      ...VALID_PROJECT,
      '.standards/ui/design-system.md': STANDARD.replace("severity: 'must'", "severity: 'should'"),
    });

    const { errors } = checkStandards(root);

    expect(errors[0]).toContain('severity "should" does not match');
    expect(errors[0]).toContain('How to fix');
  });

  it('STANDARDS-25: reports a malformed rule through checkStandards', () => {
    const root = project({
      ...VALID_PROJECT,
      '.standards/ui/design-system.md': `${STANDARD}\n## Rules\n\n- Use tokens.\n`,
    });

    expect(checkStandards(root).errors[0]).toContain('Use tokens.');
  });
});

const rules = (...bullets: string[]) => `## Rules\n\n${bullets.join('\n')}\n\n## Escape hatch\n`;

describe('checkRuleFormat', () => {
  it('STANDARDS-20: flags a rule without MUST, SHOULD or MAY', () => {
    const errors = checkRuleFormat(rules('- Use tokens. `[lint]`'));

    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('line 3');
    expect(errors[0]).toContain('MUST, SHOULD or MAY');
    expect(errors[0]).toContain('How to fix');
  });

  it('STANDARDS-21: flags a rule without a verification mode', () => {
    const errors = checkRuleFormat(rules('- MUST use tokens.'));

    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('[lint], [test], [check] or [review]');
  });

  it('STANDARDS-22: flags a rule with two verification modes', () => {
    const errors = checkRuleFormat(rules('- MUST use tokens. `[lint]` `[review]`'));

    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('exactly one');
  });

  it('STANDARDS-23: accepts valid rules, including under ### subsections', () => {
    const markdown = [
      '## Rules',
      '### Colors',
      '- MUST use tokens. `[lint]`',
      '- SHOULD prefer short names. `[review]`',
      '### Tests',
      '- MAY add a snapshot. `[test]`',
      '## Escape hatch',
      'A paragraph without keyword.',
    ].join('\n');

    expect(checkRuleFormat(markdown)).toEqual([]);
  });

  it('STANDARDS-26: reports nothing when there is no Rules section', () => {
    expect(checkRuleFormat('# Title\n\n- a bullet\n')).toEqual([]);
  });
});
