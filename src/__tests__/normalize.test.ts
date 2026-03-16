import { describe, it, expect } from 'vitest';
import { normalizePoints, resamplePoints, getCentroid, getBoundingBox } from '../recognition/normalize';
import type { Point } from '../recognition/types';

describe('getCentroid', () => {
  it('returns origin for empty array', () => {
    expect(getCentroid([])).toEqual({ x: 0, y: 0 });
  });

  it('returns the single point for one-element array', () => {
    expect(getCentroid([{ x: 5, y: 10 }])).toEqual({ x: 5, y: 10 });
  });

  it('computes centroid correctly', () => {
    const points: Point[] = [
      { x: 0, y: 0 },
      { x: 10, y: 0 },
      { x: 10, y: 10 },
      { x: 0, y: 10 },
    ];
    expect(getCentroid(points)).toEqual({ x: 5, y: 5 });
  });
});

describe('getBoundingBox', () => {
  it('returns zero box for empty array', () => {
    const bb = getBoundingBox([]);
    expect(bb.width).toBe(0);
    expect(bb.height).toBe(0);
  });

  it('computes bounding box correctly', () => {
    const points: Point[] = [
      { x: 2, y: 3 },
      { x: 8, y: 1 },
      { x: 5, y: 9 },
    ];
    const bb = getBoundingBox(points);
    expect(bb.minX).toBe(2);
    expect(bb.maxX).toBe(8);
    expect(bb.minY).toBe(1);
    expect(bb.maxY).toBe(9);
    expect(bb.width).toBe(6);
    expect(bb.height).toBe(8);
  });
});

describe('normalizePoints', () => {
  it('returns empty for empty input', () => {
    expect(normalizePoints([])).toEqual([]);
  });

  it('centers points around origin', () => {
    const points: Point[] = [
      { x: 10, y: 10 },
      { x: 20, y: 10 },
      { x: 10, y: 20 },
      { x: 20, y: 20 },
    ];
    const normalized = normalizePoints(points);
    const centroid = getCentroid(normalized);
    expect(Math.abs(centroid.x)).toBeLessThan(0.001);
    expect(Math.abs(centroid.y)).toBeLessThan(0.001);
  });

  it('scales points to fit in unit bounding box', () => {
    const points: Point[] = [
      { x: 0, y: 0 },
      { x: 100, y: 0 },
      { x: 0, y: 100 },
      { x: 100, y: 100 },
    ];
    const normalized = normalizePoints(points);
    const bb = getBoundingBox(normalized);
    expect(bb.width).toBeLessThanOrEqual(1.001);
    expect(bb.height).toBeLessThanOrEqual(1.001);
  });

  it('handles all same points', () => {
    const points: Point[] = [
      { x: 5, y: 5 },
      { x: 5, y: 5 },
      { x: 5, y: 5 },
    ];
    const normalized = normalizePoints(points);
    expect(normalized).toHaveLength(3);
    normalized.forEach((p) => {
      expect(p.x).toBe(0);
      expect(p.y).toBe(0);
    });
  });
});

describe('resamplePoints', () => {
  it('returns empty for empty input', () => {
    expect(resamplePoints([], 10)).toEqual([]);
  });

  it('returns n points', () => {
    const line: Point[] = [];
    for (let i = 0; i <= 100; i++) {
      line.push({ x: i, y: 0 });
    }
    const resampled = resamplePoints(line, 20);
    expect(resampled).toHaveLength(20);
  });

  it('returns centroid for n=1', () => {
    const points: Point[] = [
      { x: 0, y: 0 },
      { x: 10, y: 0 },
    ];
    const resampled = resamplePoints(points, 1);
    expect(resampled).toHaveLength(1);
    expect(resampled[0]!.x).toBe(5);
  });
});
