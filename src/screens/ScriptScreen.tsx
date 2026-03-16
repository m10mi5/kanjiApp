import { useRef, useCallback } from 'react';
import { Header } from '../components/Header';
import { RadicalCard } from '../components/RadicalCard';
import { useScriptMode } from '../hooks/useScriptMode';
import { decks } from '../data/decks';
import './ScriptScreen.css';

interface ScriptScreenProps {
  onBack: () => void;
  isMarked: (id: string) => boolean;
  toggleMarked: (id: string) => void;
}

export function ScriptScreen({ onBack, isMarked, toggleMarked }: ScriptScreenProps) {
  const {
    deckId,
    currentIndex,
    showDetails,
    cards,
    currentCard,
    selectDeck,
    next,
    prev,
    restart,
    shuffleCards,
    backToStart,
    toggleDetails,
    leaveDeck,
  } = useScriptMode();

  const lastTapTime = useRef(0);
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pointerStart = useRef<{ x: number; y: number; time: number } | null>(null);
  const gestureHandled = useRef(false);

  const clearLongPress = useCallback(() => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  }, []);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!currentCard) return;
      pointerStart.current = { x: e.clientX, y: e.clientY, time: Date.now() };
      gestureHandled.current = false;

      // Start long-press detection for middle zone
      const target = e.currentTarget;
      const rect = target.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width;

      if (relX >= 0.25 && relX <= 0.75) {
        longPressTimer.current = setTimeout(() => {
          gestureHandled.current = true;
          toggleDetails();
        }, 500);
      }
    },
    [currentCard, toggleDetails],
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!pointerStart.current) return;
      const dx = e.clientX - pointerStart.current.x;
      if (Math.abs(dx) > 20) {
        clearLongPress();
      }
    },
    [clearLongPress],
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      clearLongPress();
      if (!pointerStart.current || !currentCard || gestureHandled.current) {
        pointerStart.current = null;
        return;
      }

      const dx = e.clientX - pointerStart.current.x;
      const dy = e.clientY - pointerStart.current.y;
      const elapsed = Date.now() - pointerStart.current.time;

      // Swipe detection
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 2) {
        if (dx < 0) next();
        else prev();
        pointerStart.current = null;
        return;
      }

      // Tap detection
      if (Math.abs(dx) < 15 && Math.abs(dy) < 15 && elapsed < 500) {
        const target = e.currentTarget;
        const rect = target.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width;

        if (relX < 0.25) {
          prev();
        } else if (relX > 0.75) {
          next();
        } else {
          // Middle zone — check for double tap
          const now = Date.now();
          if (now - lastTapTime.current < 300) {
            toggleMarked(currentCard.id);
            lastTapTime.current = 0;
          } else {
            lastTapTime.current = now;
            // Play pronunciation
            playPronunciation(currentCard.character);
          }
        }
      }

      pointerStart.current = null;
    },
    [currentCard, next, prev, toggleMarked, clearLongPress],
  );

  // Deck chooser
  if (!deckId) {
    return (
      <div className="script-screen">
        <Header title="Script Mode" onBack={onBack} />
        <div className="deck-chooser">
          <h2 className="deck-chooser-title">Choose a Deck</h2>
          {decks.map((deck) => (
            <button
              key={deck.id}
              className="deck-btn"
              onClick={() => selectDeck(deck.id)}
            >
              <span className="deck-btn-name">{deck.name}</span>
              <span className="deck-btn-desc">{deck.description}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (!currentCard) {
    return (
      <div className="script-screen">
        <Header title="Script Mode" onBack={leaveDeck} />
        <div className="script-empty">
          <p>No cards in this deck.</p>
          <button className="btn btn--primary" onClick={leaveDeck}>Choose Another Deck</button>
        </div>
      </div>
    );
  }

  return (
    <div className="script-screen">
      <Header
        title="Script Mode"
        onBack={leaveDeck}
      />

      <div className="script-progress">
        Card {currentIndex + 1} of {cards.length}
      </div>

      <div
        className="script-card-area"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        data-testid="script-card-area"
      >
        <div className="script-tap-hint script-tap-hint--left">◀</div>
        <RadicalCard
          radical={currentCard}
          showDetails={showDetails}
          isMarked={isMarked(currentCard.id)}
        />
        <div className="script-tap-hint script-tap-hint--right">▶</div>
      </div>

      <div className="script-hint-text">
        Tap sides to navigate • Tap middle to hear • Long press for details • Double tap to bookmark
      </div>

      <div className="script-controls">
        <button className="btn btn--secondary" onClick={backToStart}>⏮ Start</button>
        <button className="btn btn--secondary" onClick={restart}>↺ Restart</button>
        <button className="btn btn--secondary" onClick={shuffleCards}>🔀 Shuffle</button>
      </div>
    </div>
  );
}

function playPronunciation(character: string): void {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(character);
  utterance.lang = 'ja-JP';
  utterance.rate = 0.8;
  window.speechSynthesis.speak(utterance);
}
