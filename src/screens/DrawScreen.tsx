import { useState, useRef, useCallback } from 'react';
import { Header } from '../components/Header';
import { DrawingCanvas } from '../components/DrawingCanvas';
import { useDrawMode } from '../hooks/useDrawMode';
import { radicals } from '../data/radicals';
import { PASS_THRESHOLD } from '../recognition/score';
import './DrawScreen.css';

interface DrawScreenProps {
  onBack: () => void;
  addImprovement: (id: string) => void;
  customRadicals?: typeof radicals;
}

function playPronunciation(character: string): void {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(character);
  utterance.lang = 'ja-JP';
  utterance.rate = 0.8;
  window.speechSynthesis.speak(utterance);
}

export function DrawScreen({ onBack, addImprovement, customRadicals }: DrawScreenProps) {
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

  const [showGuide, setShowGuide] = useState(true);
  const [flashState, setFlashState] = useState<'none' | 'pass' | 'fail'>('none');
  const lastTapTime = useRef(0);

  const handleCheck = () => {
    const result = checkDrawing();
    if (result !== null && currentRadical) {
      const didPass = result >= PASS_THRESHOLD;
      setFlashState(didPass ? 'pass' : 'fail');
      if (!didPass) {
        addImprovement(currentRadical.id);
      }
    }
  };

  const handleClearCanvas = useCallback(() => {
    clearCanvas();
    setFlashState('none');
  }, [clearCanvas]);

  const handleNextRadical = useCallback(() => {
    nextRadical();
    setFlashState('none');
  }, [nextRadical]);

  const handleCanvasTap = useCallback(() => {
    if (!currentRadical || phase === 'checked') return;
    const now = Date.now();
    if (now - lastTapTime.current < 300) {
      // Double tap — add to improvement
      addImprovement(currentRadical.id);
      lastTapTime.current = 0;
    } else {
      // Single tap — play pronunciation (delayed to distinguish from double)
      lastTapTime.current = now;
      setTimeout(() => {
        if (lastTapTime.current === now) {
          playPronunciation(currentRadical.character);
        }
      }, 300);
    }
  }, [currentRadical, phase, addImprovement]);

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
  const inkColor = flashState === 'pass' ? '#2d8a4e' : flashState === 'fail' ? '#d44343' : undefined;

  return (
    <div className="draw-screen">
      <Header title="Draw Mode" onBack={onBack} />

      <div className="draw-top-bar">
        <div className="draw-progress">
          {currentIndex + 1}/{totalRadicals}
        </div>
        <div className="draw-target">
          <span className="draw-target-reading">{currentRadical.reading}</span>
          <span className="draw-target-meaning">{currentRadical.meaning}</span>
        </div>
        <label className="draw-hint-slider" aria-label="Toggle hint">
          <span className="draw-hint-label">Hint</span>
          <input
            type="checkbox"
            checked={showGuide}
            onChange={() => setShowGuide((v) => !v)}
          />
          <span className="draw-hint-slider-track" />
        </label>
      </div>

      <div className={`draw-canvas-area ${flashState === 'pass' ? 'draw-canvas-area--pass' : flashState === 'fail' ? 'draw-canvas-area--fail' : ''}`}>
        <DrawingCanvas
          strokes={strokes}
          onStrokeComplete={addStroke}
          onTap={handleCanvasTap}
          disabled={phase === 'checked'}
          guideCharacter={currentRadical.character}
          showGuide={showGuide}
          inkColor={inkColor}
        />

        {phase === 'checked' && score !== null && (
          <div className="draw-score-badge" data-testid="draw-feedback">
            {score}
          </div>
        )}
      </div>

      <div className="draw-controls">
        {phase === 'drawing' ? (
          <>
            <button className="btn btn--secondary" onClick={handleClearCanvas} disabled={strokes.length === 0}>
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
            <div className={`draw-result-label ${passed ? 'draw-result-label--pass' : 'draw-result-label--fail'}`}>
              {passed ? 'Pass' : 'No Pass'}
            </div>
            <button className="btn btn--secondary" onClick={handleClearCanvas}>
              Try Again
            </button>
            {!isLast && (
              <button className="btn btn--primary" onClick={handleNextRadical}>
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
