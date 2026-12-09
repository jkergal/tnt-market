import { describe, expect, it } from 'vitest';
import {
  changedSourceFiles,
  GIT_STATUS_COMMAND,
  relatedTestsCommand,
} from '../../.claude/hooks/changed-files.mjs';

describe('changedSourceFiles', () => {
  it('lists modified and added source files', () => {
    const porcelain = ' M src/core/env.ts\nA  src/core/db.ts\n';

    expect(changedSourceFiles(porcelain)).toEqual(['src/core/env.ts', 'src/core/db.ts']);
  });

  it('lists untracked files inside a new folder', () => {
    const porcelain = '?? src/features/cards/card-list.tsx\n?? src/features/cards/card.ts\n';

    expect(changedSourceFiles(porcelain)).toEqual([
      'src/features/cards/card-list.tsx',
      'src/features/cards/card.ts',
    ]);
  });

  it('keeps the new path of a renamed file', () => {
    expect(changedSourceFiles('R  src/core/old.ts -> src/core/new.ts\n')).toEqual([
      'src/core/new.ts',
    ]);
  });

  it('unquotes paths that contain spaces', () => {
    expect(changedSourceFiles('?? "scripts/my script.ts"\n')).toEqual(['scripts/my script.ts']);
  });

  it('ignores files that are not JavaScript or TypeScript sources', () => {
    const porcelain = ' M README.md\n?? .cursorignore\n M package.json\n M src/app/page.tsx\n';

    expect(changedSourceFiles(porcelain)).toEqual(['src/app/page.tsx']);
  });

  it('returns nothing for a clean tree', () => {
    expect(changedSourceFiles('')).toEqual([]);
  });
});

describe('relatedTestsCommand', () => {
  it('runs the unit tests related to the given files, quoting each path', () => {
    expect(relatedTestsCommand(['src/core/env.ts', 'scripts/my script.ts'])).toBe(
      'pnpm vitest related --run --project unit --passWithNoTests "src/core/env.ts" "scripts/my script.ts"',
    );
  });
});

describe('GIT_STATUS_COMMAND', () => {
  it('lists every untracked file instead of collapsing new folders', () => {
    expect(GIT_STATUS_COMMAND).toContain('--untracked-files=all');
  });
});
