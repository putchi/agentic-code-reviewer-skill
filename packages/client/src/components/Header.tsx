import { useRef, useState } from 'react';
import type { ReviewData } from '@acr/shared';
import GlobalCommentPopover from './GlobalCommentPopover';
import type { Theme } from '../hooks/useTheme';

interface Props {
  data: ReviewData | null;
  onMenu: () => void;
  theme: Theme;
  globalComment?: string;
  onGlobalChange?: (text: string) => void;
  onAskAI?: (text: string) => void;
}

export default function Header({ data, onMenu, theme, globalComment = '', onGlobalChange, onAskAI }: Props) {
  const [showPopover, setShowPopover] = useState(false);
  const commentBtnRef = useRef<HTMLButtonElement>(null);

  const sevCount = (sev: string) => data?.findings.filter(f => f.severity === sev).length ?? 0;
  const critical = sevCount('CRITICAL');
  const high = sevCount('HIGH');
  const tone = !data ? 'loading' : critical ? 'critical' : high ? 'high' : 'ok';
  const verdictLabel = !data ? 'Loading' : critical ? `${critical} critical` : high ? `${high} high` : 'No blockers';

  const branch = data?.branch ?? '';
  const date = data?.timestamp?.slice(0, 10) ?? '';
  const title = data?.repoLabel ? `Agentic Code Review - ${data.repoLabel}` : 'Agentic Code Review';
  const runMeta = data?.runId ? `run ${data.runId}` : branch;
  const status = data?.synthesisStatus ? `status ${data.synthesisStatus}` : date;

  return (
    <header className="hdr" style={{ position: 'relative' }}>
      <div className="hdr__brand">
        <div className="hdr__mark">
          {/* cursor icon SVG */}
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 1l9 5-4.5 1.5L6 12z"/>
          </svg>
        </div>
        <div className="hdr__title-wrap">
          <div className="hdr__title" title={title}>{title}</div>
          <div className="hdr__meta">
            {/* git-branch icon */}
            <svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <circle cx="5" cy="3" r="1.5"/>
              <circle cx="5" cy="13" r="1.5"/>
              <circle cx="11" cy="5" r="1.5"/>
              <path d="M5 4.5V11.5"/>
              <path d="M5 4.5C5 7 11 6.5 11 6.5"/>
            </svg>
            <span className="hdr__meta-item" title={runMeta}>{runMeta}</span>
            {status && <><span className="dot" /><span className="hdr__meta-item hdr__meta-item--status" title={status}>{status}</span></>}
            {data?.resumeCommand && <><span className="dot" /><span className="hdr__meta-item hdr__meta-item--resume" title={data.resumeCommand}>{data.resumeCommand}</span></>}
          </div>
        </div>
      </div>

      <div className="hdr__verdict">
        <span className="hdr__verdict-badge" data-tone={tone}>
          <span className="dot" />
          {verdictLabel}
        </span>
        <span className="hdr__verdict-text" title={data?.verdict ?? ''}>
          {data?.verdict ?? 'Loading…'}
        </span>
      </div>

      <div className="hdr__actions">
        <button
          className="btn btn--sm btn--ghost"
          onClick={() => onAskAI?.('')}
          title="Ask AI about this review"
        >
          {/* sparkles icon */}
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M8 2v2M8 12v2M2 8h2M12 8h2M4.22 4.22l1.42 1.42M10.36 10.36l1.42 1.42M4.22 11.78l1.42-1.42M10.36 5.64l1.42-1.42"/>
          </svg>
          Ask AI
        </button>
        <button
          ref={commentBtnRef}
          className={`btn btn--sm btn--ghost${globalComment ? ' btn--active' : ''}`}
          title="A note for the agent that applies to the whole review"
          onClick={() => setShowPopover(v => !v)}
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M11 2l3 3-8 8H3v-3z"/>
          </svg>
          {globalComment ? 'Edit review note' : 'Review note'}
        </button>
        {!theme.managed && (
          <button
            className="btn btn--sm btn--icon btn--ghost"
            title={theme.resolved === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            aria-label={theme.resolved === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            onClick={() => theme.setPref(theme.resolved === 'dark' ? 'light' : 'dark')}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {theme.resolved === 'dark' ? (
                <>
                  <circle cx="12" cy="12" r="4"/>
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>
                </>
              ) : (
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
              )}
            </svg>
          </button>
        )}
        <button className="btn btn--sm btn--icon btn--ghost" title="Settings" aria-label="Settings" onClick={onMenu}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3"/>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h0a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h0a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v0a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
          </svg>
        </button>
      </div>

      {showPopover && (
        <GlobalCommentPopover
          value={globalComment}
          onSave={text => onGlobalChange?.(text)}
          onClose={() => setShowPopover(false)}
          anchorRef={commentBtnRef}
          onAskAI={onAskAI}
        />
      )}
    </header>
  );
}
