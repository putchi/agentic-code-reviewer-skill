import type { Finding, FindingAction } from '@acr/shared';
import type { DiffRow } from '../../lib/diff';
import type { LineAnnotation } from '@acr/shared';
import { annotKey } from '../../lib/annotKey';
import { isImplementAction } from '../../lib/findingActions';

interface Props {
  rows: DiffRow[];
  file: string;
  findings: Finding[];
  selectedFindingId: string | null;
  findingActions: Record<string, FindingAction | ''>;
  annotations: Record<string, LineAnnotation>;
  selectedLines: Set<string>;
  onRowMouseUp: (e: React.MouseEvent<HTMLTableRowElement>, row: DiffRow) => void;
  onAnnotClick: (key: string, e: React.MouseEvent) => void;
  onSelectFinding: (finding: Finding) => void;
  onFindingAction: (id: string, action: FindingAction | '') => void;
  splitView: boolean;
}

interface SplitPair { hunk?: DiffRow; left?: DiffRow; right?: DiffRow }

// Split view: context rows show on both sides, and a run of deletions is paired with the additions that follow it.
export function pairRows(rows: DiffRow[]): SplitPair[] {
  const pairs: SplitPair[] = [];
  for (let i = 0; i < rows.length;) {
    const row = rows[i];
    if (row.type === 'hunk') { pairs.push({ hunk: row }); i++; continue; }
    if (row.type === 'ctx') { pairs.push({ left: row, right: row }); i++; continue; }
    const dels: DiffRow[] = [];
    const adds: DiffRow[] = [];
    while (rows[i]?.type === 'del') dels.push(rows[i++]);
    while (rows[i]?.type === 'add') adds.push(rows[i++]);
    for (let n = 0; n < Math.max(dels.length, adds.length); n++) pairs.push({ left: dels[n], right: adds[n] });
  }
  return pairs;
}

export default function DiffTable({
  rows, file, findings, selectedFindingId, findingActions, annotations, selectedLines,
  onRowMouseUp, onAnnotClick, onSelectFinding, onFindingAction, splitView,
}: Props) {
  const findingsByLine: Record<number, Finding[]> = {};
  for (const f of findings) {
    if (f.file === file) {
      (findingsByLine[f.line] ??= []).push(f);
    }
  }

  function describe(row: DiffRow) {
    const isAdd = row.type === 'add';
    const isDel = row.type === 'del';
    const isCtx = row.type === 'ctx';
    const lineNum = isAdd || isCtx ? row.newLine : isDel ? row.oldLine : undefined;
    const side: 'new' | 'old' = isAdd || isCtx ? 'new' : 'old';
    const key = lineNum !== undefined ? annotKey(file, lineNum, lineNum, side) : null;
    const lineFindings = (isAdd || isCtx) && lineNum !== undefined ? (findingsByLine[lineNum] || []) : [];
    const flagClass = lineFindings.length
      ? (lineFindings.some(f => f.severity === 'CRITICAL') ? 'diff-flagged-critical' : 'diff-flagged')
      : '';
    return { isAdd, isDel, isCtx, side, key, annot: key ? annotations[key] : null, lineFindings, flagClass, selected: Boolean(key && selectedLines.has(key)) };
  }

  function gutter(d: ReturnType<typeof describe>) {
    const first = d.lineFindings[0];
    return (
      <td className="diff-gutter">
        {d.annot && (
          <span
            className={`gutter-dot gutter-dot-${d.annot.type === 'COMMENT' ? 'ANNOTATION' : d.annot.type}`}
            onClick={e => d.key && onAnnotClick(d.key, e)} title={d.annot.text}>●</span>
        )}
        {first && (
          <button
            type="button"
            className={`gutter-dot gutter-dot-${first.severity}${selectedFindingId === first.id ? ' gutter-dot--selected' : ''}`}
            title={first.finding}
            aria-label={`Select finding ${first.finding}`}
            data-action={findingActions[first.id] || undefined}
            onMouseDown={e => e.stopPropagation()}
            onMouseUp={e => e.stopPropagation()}
            onClick={e => {
              e.stopPropagation();
              onSelectFinding(first);
            }}
            onDoubleClick={e => {
              e.stopPropagation();
              onFindingAction(first.id, isImplementAction(findingActions[first.id]) ? '' : 'ask_claude_to_implement');
            }}
          >●</button>
        )}
      </td>
    );
  }

  function code(row: DiffRow | undefined, half = '') {
    return (
      <td className={`diff-code${half}`}>
        {row && row.type !== 'hunk' && (
          <span className="diff-code__sign">{row.type === 'add' ? '+' : row.type === 'del' ? '-' : ' '}</span>
        )}
        {row && <span className="diff-code__text">{row.text || ' '}</span>}
      </td>
    );
  }

  if (splitView) {
    return (
      <table className="diff-table diff-table--split">
        {/* Fixed layout reads widths from here, not from the full-width hunk row */}
        <colgroup>
          <col style={{ width: 56 }} /><col /><col style={{ width: 36 }} /><col style={{ width: 56 }} /><col />
        </colgroup>
        <tbody>
          {pairRows(rows).map((pair, i) => {
            if (pair.hunk) {
              return <tr key={i} className="diff-line-hunk"><td className="diff-code" colSpan={5}><span className="diff-code__text">{pair.hunk.text}</span></td></tr>;
            }
            const primary = (pair.right ?? pair.left)!;
            const d = describe(primary);
            return (
              <tr key={i} className={[d.flagClass, d.selected ? 'line-selected' : ''].filter(Boolean).join(' ') || undefined}
                data-line-right={pair.right?.newLine}
                data-line-left={pair.left?.oldLine}
                data-side={d.side}
                onMouseUp={e => onRowMouseUp(e, primary)}>
                <td className="diff-line-num" title="Old line">{pair.left?.oldLine ?? ''}</td>
                {code(pair.left, pair.left ? (pair.left.type === 'del' ? ' diff-half diff-half--del' : ' diff-half') : ' diff-half diff-half--empty')}
                {gutter(d)}
                <td className="diff-line-num" title="New line">{pair.right?.newLine ?? ''}</td>
                {code(pair.right, pair.right ? (pair.right.type === 'add' ? ' diff-half diff-half--add' : ' diff-half') : ' diff-half diff-half--empty')}
              </tr>
            );
          })}
        </tbody>
      </table>
    );
  }

  return (
    <table className="diff-table">
      <tbody>
        {rows.map((row, i) => {
          const d = describe(row);
          const rowClass = [
            d.isAdd ? 'diff-line-add' : d.isDel ? 'diff-line-del' : d.isCtx ? 'diff-line-ctx' : 'diff-line-hunk',
            d.flagClass,
            d.selected ? 'line-selected' : '',
          ].filter(Boolean).join(' ');

          return (
            <tr key={i} className={rowClass}
              data-line-right={d.isAdd || d.isCtx ? row.newLine : undefined}
              data-line-left={d.isDel || d.isCtx ? row.oldLine : undefined}
              data-side={d.side}
              onMouseUp={e => onRowMouseUp(e, row)}>
              <td className="diff-line-num" title="Old line">{d.isDel || d.isCtx ? row.oldLine ?? '' : ''}</td>
              <td className="diff-line-num" title="New line">{d.isAdd || d.isCtx ? row.newLine ?? '' : ''}</td>
              {gutter(d)}
              {code(row)}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
