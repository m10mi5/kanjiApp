import { useState, useCallback, useMemo } from 'react';
import type { Radical } from '../data/types';
import { getRadicalsByIds } from '../data/radicals';
import { getDeckById } from '../data/decks';
import { shuffle } from '../utils/shuffle';

export interface ScriptModeState {
  deckId: string | null;
  currentIndex: number;
  showDetails: boolean;
  cardOrder: string[];
  cards: Radical[];
}

export function useScriptMode() {
  const [deckId, setDeckId] = useState<string | null>(null);
  const [cardOrder, setCardOrder] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showDetails, setShowDetails] = useState(false);

  const cards = useMemo(() => getRadicalsByIds(cardOrder), [cardOrder]);
  const currentCard = cards[currentIndex] ?? null;

  const selectDeck = useCallback((id: string) => {
    const deck = getDeckById(id);
    if (!deck) return;
    setDeckId(id);
    setCardOrder(deck.radicalIds);
    setCurrentIndex(0);
    setShowDetails(false);
  }, []);

  const next = useCallback(() => {
    setCurrentIndex((prev) => Math.min(prev + 1, cardOrder.length - 1));
    setShowDetails(false);
  }, [cardOrder.length]);

  const prev = useCallback(() => {
    setCurrentIndex((prev) => Math.max(prev - 1, 0));
    setShowDetails(false);
  }, []);

  const restart = useCallback(() => {
    const deck = deckId ? getDeckById(deckId) : null;
    if (deck) {
      setCardOrder(deck.radicalIds);
    }
    setCurrentIndex(0);
    setShowDetails(false);
  }, [deckId]);

  const shuffleCards = useCallback(() => {
    setCardOrder((prev) => shuffle(prev));
    setCurrentIndex(0);
    setShowDetails(false);
  }, []);

  const backToStart = useCallback(() => {
    setCurrentIndex(0);
    setShowDetails(false);
  }, []);

  const toggleDetails = useCallback(() => {
    setShowDetails((prev) => !prev);
  }, []);

  const leaveDeck = useCallback(() => {
    setDeckId(null);
    setCardOrder([]);
    setCurrentIndex(0);
    setShowDetails(false);
  }, []);

  return {
    deckId,
    currentIndex,
    showDetails,
    cardOrder,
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
  };
}
