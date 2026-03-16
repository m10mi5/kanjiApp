import type { Radical } from '../data/types';
import './RadicalCard.css';

interface RadicalCardProps {
  radical: Radical;
  showDetails: boolean;
  isMarked: boolean;
}

export function RadicalCard({ radical, showDetails, isMarked }: RadicalCardProps) {
  return (
    <div className={`radical-card ${isMarked ? 'radical-card--marked' : ''}`}>
      <div className="radical-card-character">{radical.character}</div>
      <div className="radical-card-meaning">{radical.meaning}</div>
      <div className="radical-card-strokes">{radical.strokeCount} stroke{radical.strokeCount !== 1 ? 's' : ''}</div>
      {isMarked && <div className="radical-card-badge">★ Needs Review</div>}
      {showDetails && (
        <div className="radical-card-details">
          {radical.mnemonic && <p className="radical-card-mnemonic">{radical.mnemonic}</p>}
          {radical.category && <p className="radical-card-category">Category: {radical.category}</p>}
        </div>
      )}
    </div>
  );
}
