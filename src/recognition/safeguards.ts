import type { Point, Stroke } from './types';

const MIN_STROKE_POINTS = 3;
const MIN_STROKE_LENGTH = 5;

/**
 * Filter out tiny accidental strokes (fewer than minPoints or shorter than minLength).
 */
export function filterTinyStrokes(strokes: Stroke[], minLength: number = MIN_STROKE_LENGTH): Stroke[] {
  return strokes.filter((stroke) => {
    if (stroke.length < MIN_STROKE_POINTS) return false;
    let len = 0;
    for (let i = 1; i < stroke.length; i++) {
      const dx = stroke[i]!.x - stroke[i - 1]!.x;
      const dy = stroke[i]!.y - stroke[i - 1]!.y;
      len += Math.sqrt(dx * dx + dy * dy);
    }
    return len >= minLength;
  });
}

/**
 * Check whether the user has drawn enough ink (total point count).
 */
export function hasMinimumInk(strokes: Stroke[], minPoints: number = 10): boolean {
  const totalPoints = strokes.reduce((sum, s) => sum + s.length, 0);
  return totalPoints >= minPoints;
}

/**
 * Return an aspect-ratio penalty factor (0 to 1) based on how different
 * the user's bounding-box aspect ratio is from the template's.
 * Uses log-ratio comparison so that 2:1 vs 4:1 is the same penalty as 1:2 vs 1:4.
 * 1.0 = no penalty, 0.5 = maximum penalty.
 */
export function aspectRatioPenalty(
  userBBox: { width: number; height: number },
  templateBBox: { width: number; height: number },
): number {
  const userAR = safeAspectRatio(userBBox.width, userBBox.height);
  const templateAR = safeAspectRatio(templateBBox.width, templateBBox.height);
  // Log-ratio: symmetric, scale-independent
  const logDiff = Math.abs(Math.log(userAR) - Math.log(templateAR));
  // No penalty below 0.5 log-ratio (~1.65x difference)
  // Full penalty (0.5) at 2.0 log-ratio (~7.4x difference)
  if (logDiff < 0.5) return 1.0;
  if (logDiff > 2.0) return 0.5;
  return 1.0 - 0.5 * ((logDiff - 0.5) / 1.5);
}

function safeAspectRatio(w: number, h: number): number {
  if (h === 0 && w === 0) return 1;
  if (h === 0) return w / 1; // treat 0 height as 1px
  return w / h;
  return w / h;
}

/**
 * Flatten multiple strokes into a single point array.
 */
export function flattenStrokes(strokes: Stroke[]): Point[] {
  return strokes.flat();
}
