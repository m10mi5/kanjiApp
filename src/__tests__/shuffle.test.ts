import { describe, it, expect } from 'vitest';
import { shuffle } from '../utils/shuffle';

describe('shuffle', () => {
  it('returns an array with the same elements', () => {
    const input = [1, 2, 3, 4, 5];
    const result = shuffle(input);
    expect(result).toHaveLength(input.length);
    expect(result.sort()).toEqual(input.sort());
  });

  it('does not mutate the original array', () => {
    const input = [1, 2, 3, 4, 5];
    const copy = [...input];
    shuffle(input);
    expect(input).toEqual(copy);
  });

  it('handles empty array', () => {
    expect(shuffle([])).toEqual([]);
  });

  it('handles single-element array', () => {
    expect(shuffle([42])).toEqual([42]);
  });

  it('produces different orderings (statistical)', () => {
    const input = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    let differentCount = 0;
    for (let i = 0; i < 10; i++) {
      const result = shuffle(input);
      if (JSON.stringify(result) !== JSON.stringify(input)) {
        differentCount++;
      }
    }
    // At least some of 10 shuffles should differ from original order
    expect(differentCount).toBeGreaterThan(0);
  });
});
