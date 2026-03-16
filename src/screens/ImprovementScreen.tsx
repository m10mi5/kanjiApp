import { useState } from 'react';
import { Header } from '../components/Header';
import { getRadicalsByIds } from '../data/radicals';
import './ImprovementScreen.css';

interface ImprovementScreenProps {
  onBack: () => void;
  radicalIds: string[];
  removeRadical: (id: string) => void;
  clearAll: () => void;
  onPracticeScript?: () => void;
  onPracticeDraw?: () => void;
}

export function ImprovementScreen({
  onBack,
  radicalIds,
  removeRadical,
  clearAll,
  onPracticeScript,
  onPracticeDraw,
}: ImprovementScreenProps) {
  const [confirmClear, setConfirmClear] = useState(false);
  const markedRadicals = getRadicalsByIds(radicalIds);

  const handleClear = () => {
    if (confirmClear) {
      clearAll();
      setConfirmClear(false);
    } else {
      setConfirmClear(true);
    }
  };

  if (markedRadicals.length === 0) {
    return (
      <div className="improvement-screen">
        <Header title="Improvement Needed" onBack={onBack} />
        <div className="improvement-empty">
          <span className="improvement-empty-icon">📝</span>
          <h2>No radicals to review</h2>
          <p>
            Add radicals here by:
          </p>
          <ul className="improvement-empty-list">
            <li><strong>Double-tapping</strong> a card in Script mode</li>
            <li>Getting a <strong>low score</strong> in Draw mode</li>
          </ul>
        </div>
      </div>
    );
  }

  return (
    <div className="improvement-screen">
      <Header
        title="Improvement Needed"
        onBack={onBack}
        rightAction={
          <button
            className={`btn btn--small ${confirmClear ? 'btn--danger' : 'btn--secondary'}`}
            onClick={handleClear}
          >
            {confirmClear ? 'Confirm Clear' : 'Clear All'}
          </button>
        }
      />

      <div className="improvement-count">
        {markedRadicals.length} radical{markedRadicals.length !== 1 ? 's' : ''} to review
      </div>

      <div className="improvement-actions">
        {onPracticeScript && (
          <button className="btn btn--primary" onClick={onPracticeScript}>
            📖 Practice in Script
          </button>
        )}
        {onPracticeDraw && (
          <button className="btn btn--primary" onClick={onPracticeDraw}>
            ✏️ Practice in Draw
          </button>
        )}
      </div>

      <ul className="improvement-list">
        {markedRadicals.map((radical) => (
          <li key={radical.id} className="improvement-item">
            <div className="improvement-item-info">
              <span className="improvement-item-character">{radical.character}</span>
              <div className="improvement-item-details">
                <span className="improvement-item-meaning">{radical.meaning}</span>
                <span className="improvement-item-strokes">{radical.strokeCount} strokes</span>
              </div>
            </div>
            <button
              className="btn btn--small btn--danger"
              onClick={() => removeRadical(radical.id)}
              aria-label={`Remove ${radical.meaning}`}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
