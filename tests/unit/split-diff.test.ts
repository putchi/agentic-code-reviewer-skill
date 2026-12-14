import { test, expect } from 'bun:test';
import { parseDiff } from '../../packages/client/src/lib/diff';
import { pairRows } from '../../packages/client/src/components/DiffViewer/DiffTable';

test('pairRows pairs deletions with the additions that follow and keeps context on both sides', () => {
  const pairs = pairRows(parseDiff('@@ -1,4 +1,5 @@\n ctx\n-old1\n-old2\n+new1\n+new2\n+new3\n tail'));
  expect(pairs.map(p => [p.hunk ? 'hunk' : p.left?.text ?? null, p.right?.text ?? null])).toEqual([
    ['hunk', null],
    ['ctx', 'ctx'],
    ['old1', 'new1'],
    ['old2', 'new2'],
    [null, 'new3'],
    ['tail', 'tail'],
  ]);
});
