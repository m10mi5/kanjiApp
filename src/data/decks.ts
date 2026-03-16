import type { Deck } from './types';
import { radicals } from './radicals';

export const decks: Deck[] = [
  {
    id: 'deck-radicals',
    name: 'Radicals',
    description: 'All 50 basic kanji radicals',
    radicalIds: radicals.map((r) => r.id),
  },
];

export function getDeckById(id: string): Deck | undefined {
  return decks.find((d) => d.id === id);
}
