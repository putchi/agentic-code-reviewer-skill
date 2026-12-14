import { useEffect, useMemo, useState } from 'react';
import type { FindingAction, LineAnnotation } from '@acr/shared';
import { buildDecisionPayload } from '@acr/shared';
import { postDecision } from '../lib/api';
import { actionLabel, isImplementAction } from '../lib/findingActions';

interface Props {
  runId?: string;
  totalFindings: number;
  findingActions: Record<string, FindingAction | ''>;
  comments: Record<string, string>;
  lineAnnotations: Record<string, LineAnnotation>;
  resumeCommand?: string;
  onCloseRequest: () => void;
  onSelectAll: () => void;
  onClearSelection: () => void;
  onImplement: () => void;
  onDismiss: () => void;
  finalizing?: boolean;
}

const SaveIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
    <polyline points="17 21 17 13 7 13 7 21" />
    <polyline points="7 3 7 8 15 8" />
  </svg>
);

const XIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const PlayIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="5 3 19 12 5 21 5 3" />
  </svg>
);

const BanIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
  </svg>
);

export default function ActionBar({
  runId, totalFindings, findingActions, comments, lineAnnotations, resumeCommand, onCloseRequest,
  onSelectAll, onClearSelection, onImplement, onDismiss, finalizing = false,
}: Props) {
  const [savedPath, setSavedPath] = useState<string | null>(null);
  // Auto-dismiss the "saved" confirmation so it doesn't read as current state forever
  useEffect(() => {
    if (!savedPath) return;
    const t = setTimeout(() => setSavedPath(null), 6000);
    return () => clearTimeout(t);
  }, [savedPath]);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const actionCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const action of Object.values(findingActions)) {
      if (!action) continue;
      counts[action] = (counts[action] || 0) + 1;
    }
    return counts;
  }, [findingActions]);

  const decidedCount = Object.values(findingActions).filter(Boolean).length;
  const implementCount = Object.values(findingActions).filter(isImplementAction).length;

  function buildPayload() {
    return buildDecisionPayload({ runId, findingActions, comments, lineAnnotations });
  }

  function describeError(error: unknown): string {
    return error instanceof Error ? error.message : String(error || 'Unknown error');
  }

  async function handleSave() {
    setSaving(true);
    setSaveError(null);
    try {
      const result = await postDecision('save', buildPayload());
      setSavedPath(result.path || 'decisions saved');
    } catch (error) {
      setSavedPath(null);
      setSaveError(`Save failed: ${describeError(error)}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="abar">
      <div className="abar__left">
        <span className="abar__sel">
          <strong>{implementCount}</strong> of {totalFindings} marked to fix
        </span>
        <div className="abar__bulk">
          <button className="btn btn--xs btn--ghost" onClick={onSelectAll} disabled={finalizing || totalFindings === 0} title="Mark all findings to fix">All</button>
          <button className="btn btn--xs btn--ghost" onClick={onClearSelection} disabled={finalizing || implementCount === 0} title="Clear all fix marks">None</button>
        </div>
        <div className="abar__actions-summary">
          {decidedCount > implementCount && <span>{decidedCount} decided</span>}
          {Object.entries(actionCounts).filter(([action]) => !isImplementAction(action as FindingAction)).map(([action, count]) => (
            <span key={action}>{actionLabel(action as FindingAction)}: {count}</span>
          ))}
        </div>
      </div>
      <div className="abar__spacer" />
      {resumeCommand && (
        <span className="abar__resume mono" title="Run this in the host agent after saving decisions">
          {resumeCommand}
        </span>
      )}
      {savedPath && <span className="abar__saved">{savedPath}</span>}
      {saveError && <span className="abar__saved abar__saved--error" role="alert">{saveError}</span>}
      <div className="abar__right">
        <button
          className="btn btn--primary"
          disabled={finalizing || implementCount === 0}
          onClick={onImplement}
          title={implementCount === 0 ? 'Mark at least one finding to fix first' : 'Save the marked findings, close this tab, and tell the agent to fix them'}
        >
          <PlayIcon /> {finalizing ? 'Sending to agent…' : implementCount > 0 ? `Fix ${implementCount} with agent` : 'Fix with agent'}
        </button>
        <button
          className="btn btn--danger"
          disabled={finalizing || totalFindings === 0}
          onClick={onDismiss}
          title={implementCount > 0 ? 'Dismiss the marked findings with a reason' : 'Dismiss all findings with a reason'}
        >
          <BanIcon /> {implementCount > 0 ? `Dismiss ${implementCount}…` : 'Dismiss all…'}
        </button>
        <button
          className="btn"
          disabled={saving || finalizing}
          onClick={handleSave}
          title="Save your decisions and a markdown report. The review stays open and the agent is not resumed."
        >
          <SaveIcon /> {saving ? 'Saving…' : 'Save progress'}
        </button>
        <button
          className="btn"
          onClick={onCloseRequest}
          disabled={finalizing}
          title="Save decisions and close the review without fix work"
        >
          <XIcon /> Close
        </button>
      </div>
    </div>
  );
}
