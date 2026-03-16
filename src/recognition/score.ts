import type { Point, Stroke } from './types';
import { normalizePoints, getBoundingBox } from './normalize';
import { getTemplatePointCloud } from './template';
import { filterTinyStrokes, hasMinimumInk, aspectRatioPenalty, flattenStrokes } from './safeguards';

export const PASS_THRESHOLD = 60;

/**
 * Compute one-directional average nearest-neighbor distance from A to B.
 */
function averageNearestNeighbor(cloudA: Point[], cloudB: Point[]): number {
  if (cloudA.length === 0 || cloudB.length === 0) return Infinity;
  let totalDist = 0;
  for (const a of cloudA) {
    let minDist = Infinity;
    for (const b of cloudB) {
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const dist = dx * dx + dy * dy;
      if (dist < minDist) minDist = dist;
    }
    totalDist += Math.sqrt(minDist);
  }
  return totalDist / cloudA.length;
}

/**
 * Bidirectional Chamfer-like distance between two point clouds.
 */
export function chamferDistance(cloudA: Point[], cloudB: Point[]): number {
  const ab = averageNearestNeighbor(cloudA, cloudB);
  const ba = averageNearestNeighbor(cloudB, cloudA);
  return (ab + ba) / 2;
}

/**
 * Sub-sample a large point cloud to at most `maxPoints` via uniform step.
 */
function subsample(points: Point[], maxPoints: number): Point[] {
  if (points.length <= maxPoints) return points;
  const step = points.length / maxPoints;
  const result: Point[] = [];
  for (let i = 0; i < maxPoints; i++) {
    result.push(points[Math.floor(i * step)]!);
  }
  return result;
}

/**
 * Tolerance-based coverage scoring.
 *
 * Instead of average distance (which is fragile with independent normalization),
 * we ask: "what fraction of points are within a tolerance distance of the other cloud?"
 *
 * - precision: fraction of user points that land near a template point
 *   → "did the user draw in the right area?"
 * - recall: fraction of template points that have a user point nearby
 *   → "did the user cover the whole shape?"
 *
 * Precision is weighted higher because a thin correct stroke should score well
 * even if it doesn't cover the full glyph outline.
 *
 * @param tolerance Distance threshold in normalized space (0–1). Default 0.15
 *   means "within 15% of the character's largest dimension".
 */
export function coverageScore(
  userCloud: Point[],
  templateCloud: Point[],
  tolerance: number = 0.15,
): number {
  if (userCloud.length === 0 || templateCloud.length === 0) return 0;
  const tol2 = tolerance * tolerance;

  // Precision: fraction of user points near a template point
  let userNear = 0;
  for (const u of userCloud) {
    for (const t of templateCloud) {
      const dx = u.x - t.x;
      const dy = u.y - t.y;
      if (dx * dx + dy * dy <= tol2) {
        userNear++;
        break;
      }
    }
  }
  const precision = userNear / userCloud.length;

  // Recall: fraction of template points near a user point
  let templateNear = 0;
  for (const t of templateCloud) {
    for (const u of userCloud) {
      const dx = t.x - u.x;
      const dy = t.y - u.y;
      if (dx * dx + dy * dy <= tol2) {
        templateNear++;
        break;
      }
    }
  }
  const recall = templateNear / templateCloud.length;

  // Weighted: precision matters more (user drew in right area)
  return precision * 0.7 + recall * 0.3;
}

/**
 * Compute a 0–100 similarity score between user strokes and a target radical character.
 */
export function computeScore(userStrokes: Stroke[], targetCharacter: string): number {
  // Apply safeguards
  const filteredStrokes = filterTinyStrokes(userStrokes);
  if (!hasMinimumInk(filteredStrokes)) return 0;

  const userPoints = flattenStrokes(filteredStrokes);
  if (userPoints.length === 0) return 0;

  // Normalize user input
  const userNormalized = normalizePoints(userPoints);

  // Get template
  const template = getTemplatePointCloud(targetCharacter);
  if (template.length === 0) return 0;

  // Sub-sample both to manageable size for performance
  const maxPoints = 300;
  const userSampled = subsample(userNormalized, maxPoints);
  const templateSampled = subsample(template, maxPoints);

  // Compute tolerance-based coverage score (0–1)
  const coverage = coverageScore(userSampled, templateSampled);

  // Apply aspect ratio penalty
  const userBB = getBoundingBox(userPoints);
  const templateBB = getBoundingBox(template);
  const arPenalty = aspectRatioPenalty(userBB, templateBB);

  const rawScore = coverage * 100 * arPenalty;
  return Math.round(Math.max(0, Math.min(100, rawScore)));
}
