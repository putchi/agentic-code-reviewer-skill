import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMousePointer, faCrosshairs, faPen, faComment, faBan, faTag } from '@fortawesome/free-solid-svg-icons';
import type { AnnotMode } from '../../hooks/useAnnotations';

interface Props {
  mode: AnnotMode;
  pinpoint: boolean;
  onMode: (m: AnnotMode) => void;
  onPinpoint: (v: boolean) => void;
  onHelp: () => void;
}

export default function AnnotationToolstrip({ mode, pinpoint, onMode, onPinpoint, onHelp }: Props) {
  return (
    <div className="annotation-toolstrip">
      <div className="toolstrip-group">
        <span className="toolstrip-label">Pick lines</span>
        <button className={`toolstrip-btn${!pinpoint ? ' active' : ''}`} title="Drag across lines to pick them"
          onClick={() => onPinpoint(false)}>
          <FontAwesomeIcon icon={faMousePointer} className="ts-icon" />
          <span className="ts-label"> Drag</span>
        </button>
        <button className={`toolstrip-btn${pinpoint ? ' active' : ''}`} title="Click one line to pick it"
          onClick={() => onPinpoint(true)}>
          <FontAwesomeIcon icon={faCrosshairs} className="ts-icon" />
          <span className="ts-label"> Click</span>
        </button>
      </div>
      <div className="toolstrip-group">
        <span className="toolstrip-label">Then</span>
        <button className={`toolstrip-btn${mode === 'markup' ? ' active' : ''}`} title="Show a menu after you pick lines"
          onClick={() => onMode('markup')}>
          <FontAwesomeIcon icon={faPen} className="ts-icon" />
          <span className="ts-label"> Choose</span>
        </button>
        <button className={`toolstrip-btn${mode === 'comment' ? ' active' : ''}`} title="Open a comment box after you pick lines"
          onClick={() => onMode('comment')}>
          <FontAwesomeIcon icon={faComment} className="ts-icon" />
          <span className="ts-label"> Comment</span>
        </button>
        <button className={`toolstrip-btn${mode === 'redline' ? ' active' : ''}`} title="Mark the picked lines for deletion"
          onClick={() => onMode('redline')}>
          <FontAwesomeIcon icon={faBan} className="ts-icon" />
          <span className="ts-label"> Redline</span>
        </button>
        <button className={`toolstrip-btn${mode === 'quickLabel' ? ' active' : ''}`} title="Apply a preset label to the picked lines"
          onClick={() => onMode('quickLabel')}>
          <FontAwesomeIcon icon={faTag} className="ts-icon" />
          <span className="ts-label"> Label</span>
        </button>
      </div>
      <button type="button" className="toolstrip-help" onClick={onHelp}>How it works</button>
    </div>
  );
}
