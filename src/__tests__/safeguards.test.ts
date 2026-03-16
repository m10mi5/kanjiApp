import { describe, it, expect } from 'vitest';
import { filterTinyStrokes, hasMinimumInk, aspectRatioPenalty } from '../recognition/safeguards';

describe('filterTinyStrokes', () => {
  it('removes strokes with fewer than 3 points', () => {
    const strokes = [
      [{ x: 0, y: 0 }, { x: 10, y: 10 }], // 2 points — removed
      [{ x: 0, y: 0 }, { x: 5, y: 5 }, { x: 10, y: 10 }], // 3 points, ~14px — kept
    ];
    const filtered = filterTinyStrokes(strokes);
    expect(filtered).toHaveLength(1);
  });

  it('removes strokes shorter than minLength', () => {
    const strokes = [
      [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }], // length 2 — too short for default 5
      [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 20, y: 0 }], // length 20 — kept
    ];
    const filtered = filterTinyStrokes(strokes);
    expect(filtered).toHaveLength(1);
    expect(filtered[0]).toEqual(strokes[1]);
  });

  it('keeps all strokes that are long enough', () => {
    const strokes = [
      [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 20, y: 0 }],
      [{ x: 0, y: 0 }, { x: 0, y: 10 }, { x: 0, y: 20 }],
    ];
    expect(filterTinyStrokes(strokes)).toHaveLength(2);
  });
});

describe('hasMinimumInk', () => {
  it('returns false for empty strokes', () => {
    expect(hasMinimumInk([])).toBe(false);
  });

  it('returns false for too few total points', () => {
    const strokes = [[{ x: 0, y: 0 }, { x: 1, y: 1 }]];
    expect(hasMinimumInk(strokes, 10)).toBe(false);
  });

  it('returns true when minimum met', () => {
    const stroke = Array.from({ length: 20 }, (_, i) => ({ x: i, y: i }));
    expect(hasMinimumInk([stroke], 10)).toBe(true);
  });
});

describe('aspectRatioPenalty', () => {
  it('returns 1.0 for matching aspect ratios', () => {
    expect(aspectRatioPenalty({ width: 100, height: 100 }, { width: 50, height: 50 })).toBe(1.0);
  });

  it('returns less than 1 for very different aspect ratios', () => {
    const penalty = aspectRatioPenalty({ width: 100, height: 10 }, { width: 10, height: 100 });
    expect(penalty).toBeLessThan(1);
  });

  it('returns at least 0.5 for extreme differences', () => {
    const penalty = aspectRatioPenalty({ width: 1000, height: 1 }, { width: 1, height: 1000 });
    expect(penalty).toBeGreaterThanOrEqual(0.5);
  });
});
