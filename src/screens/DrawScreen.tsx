import { Header } from '../components/Header';
import { DrawingCanvas } from '../components/DrawingCanvas';
import { useDrawMode } from '../hooks/useDrawMode';
import { radicals } from '../data/radicals';
import { PASS_THRESHOLD } from '../recognition/score';
import './DrawScreen.css';

interface DrawScreenProps {
  onBack: () => void;
  addImprovement: (id: string) => void;
  isMarked: (id: string) => boolean;
  customRadicals?: typeof radicals;
}

export function DrawScreen({ onBack, addImprovement, isMarked, customRadicals }: DrawScreenProps) {
  const deckRadicals = customRadicals ?? radicals;
  const {
    currentIndex,
    currentRadical,
    strokes,
    score,
    phase,
    passed,
    addStroke,
    clearCanvas,
    undoStroke,
    checkDrawing,
    nextRadical,
    totalRadicals,
  } = useDrawMode(deckRadicals);

  const handleCheck = () => {
    const result = checkDrawing();
    if (result !== null && result < PASS_THRESHOLD && currentRadical) {
      addImprovement(currentRadical.id);
    }
  };

  if (!currentRadical) {
    return (
      <div className="draw-screen">
        <Header title="Draw Mode" onBack={onBack} />
        <div className="draw-empty">
          <p>No radicals available to practice.</p>
          <button className="btn btn--primary" onClick={onBack}>Go Back</button>
        </div>
      </div>
    );
  }

  const isLast = currentIndex >= totalRadicals - 1;

  return (
    <div className="draw-screen">
      <Header title="Draw Mode" onBack={onBack} />

      <div className="draw-progress">
        Radical {currentIndex + 1} of {totalRadicals}
        {isMarked(currentRadical.id) && <span className="draw-marked-badge">★</span>}
      </div>

      <div className="draw-target">
        <span className="draw-target-character">{currentRadical.character}</span>
        <span className="draw-target-meaning">{currentRadical.meaning}</span>
      </div>

      <DrawingCanvas
        strokes={strokes}
        onStrokeComplete={addStroke}
        disabled={phase === 'checked'}
        guideCharacter={currentRadical.character}
      />

      {phase === 'checked' && score !== null && (
        <div className={`draw-feedback ${passed ? 'draw-feedback--pass' : 'draw-feedback--fail'}`} data-testid="draw-feedback">
          <div className="draw-score">Score: {score}/100</div>
          <div className="draw-result">
            {passed ? '✓ Great job!' : `✗ Needs practice (threshold: ${PASS_THRESHOLD})`}
          </div>
        </div>
      )}

      <div className="draw-controls">
        {phase === 'drawing' ? (
          <>
            <button className="btn btn--secondary" onClick={clearCanvas} disabled={strokes.length === 0}>
              Clear
            </button>
            <button className="btn btn--secondary" onClick={undoStroke} disabled={strokes.length === 0}>
              Undo
            </button>
            <button className="btn btn--primary" onClick={handleCheck} disabled={strokes.length === 0}>
              Check
            </button>
          </>
        ) : (
          <>
            <button className="btn btn--secondary" onClick={clearCanvas}>
              Try Again
            </button>
            {!isLast && (
              <button className="btn btn--primary" onClick={nextRadical}>
                Next →
              </button>
            )}
            {isLast && (
              <button className="btn btn--primary" onClick={onBack}>
                Done ✓
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
