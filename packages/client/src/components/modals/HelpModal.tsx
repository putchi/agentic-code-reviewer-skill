import { useState } from 'react';
import IntroVideo from '../IntroVideo';

interface Props { onClose: () => void; }

export default function HelpModal({ onClose }: Props) {
  const [tab, setTab] = useState<'modes'|'actions'>('modes');
  return (
    <div className="modal__scrim" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal">
        <div className="modal__head">
          <h2 className="modal__title">How this review works</h2>
          <button className="btn btn--sm btn--icon btn--ghost modal__close" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <div className="modal-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={tab === 'modes'} className={`modal-tab${tab === 'modes' ? ' active' : ''}`} onClick={() => setTab('modes')}>Annotate the diff</button>
          <button type="button" role="tab" aria-selected={tab === 'actions'} className={`modal-tab${tab === 'actions' ? ' active' : ''}`} onClick={() => setTab('actions')}>Decide and finish</button>
        </div>
        <div className="modal__body modal__body--single">
          <div className="modal__main help">
          {tab === 'modes' ? (
            <>
              <h3>1. Pick lines</h3>
              <dl>
                <dt>Drag</dt><dd>Drag across lines in the diff to pick them.</dd>
                <dt>Click</dt><dd>Click one line to pick it.</dd>
              </dl>
              <h3>2. Then</h3>
              <dl>
                <dt>Choose</dt><dd>A small menu opens: Comment, Ask AI, Copy, Redline.</dd>
                <dt>Comment</dt><dd>The comment box opens at once.</dd>
                <dt>Redline</dt><dd>The lines are marked for deletion at once.</dd>
                <dt>Label</dt><dd>A list of preset labels opens.</dd>
              </dl>
              <h3>Keyboard</h3>
              <dl>
                <dt><kbd>J</kbd> <kbd>K</kbd></dt><dd>Next / previous finding</dd>
                <dt><kbd>Space</kbd></dt><dd>Mark the active finding to fix</dd>
                <dt><kbd>Enter</kbd></dt><dd>Open the diff for the active finding</dd>
                <dt><kbd>Esc</kbd></dt><dd>Close a popover or dialog</dd>
              </dl>
            </>
          ) : (
            <>
              <IntroVideo />
              <h3>Decide</h3>
              <dl>
                <dt>Checkbox</dt><dd>Marks a finding to fix. The agent fixes only marked findings.</dd>
                <dt>Decision menu</dt><dd>Sets another decision for one finding: ignore, follow-up task, or ask to explain.</dd>
                <dt>Set all…</dt><dd>Sets one decision for all findings.</dd>
              </dl>
              <h3>Finish</h3>
              <dl>
                <dt>Fix with agent</dt><dd>Saves the decisions, closes the tab, and resumes the agent to fix the marked findings.</dd>
                <dt>Dismiss…</dt><dd>Dismisses the marked findings (or all findings) with your reason. This is final.</dd>
                <dt>Save progress</dt><dd>Saves the decisions and a Markdown report to <code>docs/code-reviews/</code>. The review stays open.</dd>
                <dt>Close</dt><dd>Saves the decisions and closes the review without fix work.</dd>
              </dl>
              <h3>Ask AI</h3>
              <p>Ask about a finding, the diff, or the verdict. Settings shows the active runtime and model.</p>
            </>
          )}
          </div>
        </div>
      </div>
    </div>
  );
}
