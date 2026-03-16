import { describe, it, expect } from 'vitest';
import { chamferDistance, coverageScore, computeScore, strokeCountPenalty, PASS_THRESHOLD } from '../recognition/score';
import type { Point, Stroke } from '../recognition/types';

describe('chamferDistance', () => {
  it('returns 0 for identical point clouds', () => {
    const cloud: Point[] = [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 0, y: 1 },
    ];
    expect(chamferDistance(cloud, cloud)).toBe(0);
  });

  it('returns positive distance for different clouds', () => {
    const cloudA: Point[] = [{ x: 0, y: 0 }, { x: 1, y: 0 }];
    const cloudB: Point[] = [{ x: 10, y: 10 }, { x: 11, y: 10 }];
    expect(chamferDistance(cloudA, cloudB)).toBeGreaterThan(0);
  });

  it('is symmetric', () => {
    const cloudA: Point[] = [{ x: 0, y: 0 }, { x: 1, y: 1 }];
    const cloudB: Point[] = [{ x: 2, y: 2 }, { x: 3, y: 3 }];
    const ab = chamferDistance(cloudA, cloudB);
    const ba = chamferDistance(cloudB, cloudA);
    expect(Math.abs(ab - ba)).toBeLessThan(0.001);
  });
});

describe('coverageScore', () => {
  it('returns 1 for identical clouds', () => {
    const cloud: Point[] = [
      { x: 0, y: 0 },
      { x: 0.5, y: 0 },
      { x: 1, y: 0 },
    ];
    expect(coverageScore(cloud, cloud)).toBe(1);
  });

  it('returns high score when user cloud overlaps template', () => {
    // User drew a horizontal line through the middle of a horizontal bar template
    const user: Point[] = Array.from({ length: 20 }, (_, i) => ({ x: i / 20, y: 0 }));
    const template: Point[] = [
      // Top edge of a bar
      ...Array.from({ length: 20 }, (_, i) => ({ x: i / 20, y: -0.05 })),
      // Bottom edge of a bar
      ...Array.from({ length: 20 }, (_, i) => ({ x: i / 20, y: 0.05 })),
    ];
    const score = coverageScore(user, template, 0.15);
    expect(score).toBeGreaterThan(0.7);
  });

  it('returns low score for completely disjoint clouds', () => {
    const cloudA: Point[] = [{ x: 0, y: 0 }, { x: 0.1, y: 0 }];
    const cloudB: Point[] = [{ x: 0.9, y: 0.9 }, { x: 1, y: 1 }];
    expect(coverageScore(cloudA, cloudB, 0.15)).toBe(0);
  });

  it('returns 0 for empty clouds', () => {
    expect(coverageScore([], [{ x: 0, y: 0 }])).toBe(0);
    expect(coverageScore([{ x: 0, y: 0 }], [])).toBe(0);
  });
});

describe('computeScore', () => {
  it('returns 0 for empty strokes', () => {
    expect(computeScore([], '一')).toBe(0);
  });

  it('returns 0 for strokes with insufficient ink', () => {
    const tinyStroke: Stroke = [{ x: 0, y: 0 }, { x: 1, y: 1 }];
    expect(computeScore([tinyStroke], '一')).toBe(0);
  });

  it('returns a score between 0 and 100 for valid input', () => {
    // Create a substantial horizontal stroke (like 一)
    const stroke: Stroke = [];
    for (let i = 0; i < 100; i++) {
      stroke.push({ x: i * 3, y: 150 });
    }
    const score = computeScore([stroke], '一');
    expect(score).toBeGreaterThanOrEqual(0);
    expect(score).toBeLessThanOrEqual(100);
  });

  it('PASS_THRESHOLD is defined and reasonable', () => {
    expect(PASS_THRESHOLD).toBeGreaterThan(0);
    expect(PASS_THRESHOLD).toBeLessThanOrEqual(100);
  });

  it('accepts expectedStrokeCount parameter', () => {
    const stroke: Stroke = [];
    for (let i = 0; i < 100; i++) {
      stroke.push({ x: i * 3, y: 150 });
    }
    const scoreWithCount = computeScore([stroke], '一', 1);
    expect(scoreWithCount).toBeGreaterThanOrEqual(0);
    expect(scoreWithCount).toBeLessThanOrEqual(100);
  });
});

describe('strokeCountPenalty', () => {
  it('returns 1.0 for matching stroke count', () => {
    expect(strokeCountPenalty(3, 3)).toBe(1.0);
  });

  it('returns 0.85 for 1 stroke difference', () => {
    expect(strokeCountPenalty(2, 3)).toBe(0.85);
    expect(strokeCountPenalty(4, 3)).toBe(0.85);
  });

  it('returns 0.4 minimum for large differences', () => {
    expect(strokeCountPenalty(10, 1)).toBe(0.4);
    expect(strokeCountPenalty(1, 10)).toBe(0.4);
  });

  it('decreases linearly per stroke difference', () => {
    expect(strokeCountPenalty(3, 5)).toBe(0.7);
    expect(strokeCountPenalty(1, 4)).toBe(0.55);
  });
});
