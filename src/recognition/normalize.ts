import type { Point } from './types';

export function getCentroid(points: Point[]): Point {
  if (points.length === 0) return { x: 0, y: 0 };
  const sum = points.reduce(
    (acc, p) => ({ x: acc.x + p.x, y: acc.y + p.y }),
    { x: 0, y: 0 },
  );
  return { x: sum.x / points.length, y: sum.y / points.length };
}

export function getBoundingBox(points: Point[]): { minX: number; minY: number; maxX: number; maxY: number; width: number; height: number } {
  if (points.length === 0) return { minX: 0, minY: 0, maxX: 0, maxY: 0, width: 0, height: 0 };
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of points) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }
  return { minX, minY, maxX, maxY, width: maxX - minX, height: maxY - minY };
}

/**
 * Translate points so their centroid is at the origin, then
 * scale so they fit within a 1×1 bounding box.
 */
export function normalizePoints(points: Point[]): Point[] {
  if (points.length === 0) return [];
  const centroid = getCentroid(points);
  const centered = points.map((p) => ({ x: p.x - centroid.x, y: p.y - centroid.y }));
  const bb = getBoundingBox(centered);
  const scale = Math.max(bb.width, bb.height);
  if (scale === 0) return centered.map(() => ({ x: 0, y: 0 }));
  return centered.map((p) => ({ x: p.x / scale, y: p.y / scale }));
}

function pathLength(points: Point[]): number {
  let len = 0;
  for (let i = 1; i < points.length; i++) {
    const dx = points[i]!.x - points[i - 1]!.x;
    const dy = points[i]!.y - points[i - 1]!.y;
    len += Math.sqrt(dx * dx + dy * dy);
  }
  return len;
}

/**
 * Resample a list of points to exactly `n` equidistant points along the path.
 */
export function resamplePoints(points: Point[], n: number): Point[] {
  if (points.length === 0 || n <= 0) return [];
  if (n === 1) return [getCentroid(points)];
  if (points.length === 1) return Array.from({ length: n }, () => ({ ...points[0]! }));

  const totalLen = pathLength(points);
  if (totalLen === 0) return Array.from({ length: n }, () => ({ ...points[0]! }));

  const interval = totalLen / (n - 1);
  const resampled: Point[] = [{ ...points[0]! }];
  let accDist = 0;

  for (let i = 1; i < points.length; i++) {
    const dx = points[i]!.x - points[i - 1]!.x;
    const dy = points[i]!.y - points[i - 1]!.y;
    const segLen = Math.sqrt(dx * dx + dy * dy);

    while (accDist + segLen >= interval && resampled.length < n) {
      const t = (interval - accDist) / segLen;
      resampled.push({
        x: points[i - 1]!.x + t * dx,
        y: points[i - 1]!.y + t * dy,
      });
      // move the "start" of remaining segment
      points[i - 1] = resampled[resampled.length - 1]!;
      accDist = 0;
      // recalculate remaining segment from new point to original end
      break;
    }
    if (resampled.length >= n) break;
    accDist += segLen;
  }

  // Ensure exactly n points (rounding can leave us short)
  while (resampled.length < n) {
    resampled.push({ ...points[points.length - 1]! });
  }

  return resampled.slice(0, n);
}
