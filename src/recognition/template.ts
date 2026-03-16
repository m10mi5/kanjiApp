import type { Point } from './types';
import { normalizePoints } from './normalize';

const TEMPLATE_SIZE = 128;
const FONT_STACK = '"Noto Sans JP", "Hiragino Sans", "Yu Gothic", "MS Gothic", "SimSun", sans-serif';
const templateCache = new Map<string, Point[]>();

/**
 * Render a character to an offscreen canvas and extract dark pixels as a point cloud.
 */
export function renderCharacterToPointCloud(character: string, size: number = TEMPLATE_SIZE): Point[] {
  // Check if OffscreenCanvas is available (not in test/node environments)
  if (typeof OffscreenCanvas === 'undefined') {
    return getFallbackPointCloud(character);
  }

  const canvas = new OffscreenCanvas(size, size);
  const ctx = canvas.getContext('2d');
  if (!ctx) return [];

  ctx.fillStyle = 'white';
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = 'black';
  ctx.font = `${Math.floor(size * 0.8)}px ${FONT_STACK}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(character, size / 2, size / 2);

  const imageData = ctx.getImageData(0, 0, size, size);
  return imageDataToPointCloud(imageData);
}

/**
 * Check if a pixel at (x,y) is dark (below threshold).
 */
function isDark(data: Uint8ClampedArray, width: number, x: number, y: number): boolean {
  const i = (y * width + x) * 4;
  return (data[i] ?? 255) < 128;
}

/**
 * Extract only edge pixels from the glyph — pixels that are dark but have
 * at least one non-dark neighbor. This produces a thin outline that matches
 * user strokes far better than a filled blob of all dark pixels.
 */
function imageDataToPointCloud(imageData: ImageData): Point[] {
  const points: Point[] = [];
  const { data, width, height } = imageData;
  const step = 2;
  for (let y = step; y < height - step; y += step) {
    for (let x = step; x < width - step; x += step) {
      if (!isDark(data, width, x, y)) continue;
      // Check 4-connected neighbors; if any is light, this is an edge pixel
      const isEdge =
        !isDark(data, width, x - step, y) ||
        !isDark(data, width, x + step, y) ||
        !isDark(data, width, x, y - step) ||
        !isDark(data, width, x, y + step);
      if (isEdge) {
        points.push({ x, y });
      }
    }
  }
  return points;
}

/**
 * Get (or create and cache) a normalized template point cloud for a radical character.
 */
export function getTemplatePointCloud(character: string): Point[] {
  const cached = templateCache.get(character);
  if (cached) return cached;

  const raw = renderCharacterToPointCloud(character);
  const normalized = normalizePoints(raw);
  templateCache.set(character, normalized);
  return normalized;
}

export function clearTemplateCache(): void {
  templateCache.clear();
}

/**
 * Fallback point cloud for test environments where OffscreenCanvas is not available.
 * Returns a simple cross/square pattern that is consistent per character.
 */
function getFallbackPointCloud(character: string): Point[] {
  const points: Point[] = [];
  const code = character.charCodeAt(0);
  const size = 64;

  // Generate a deterministic pattern based on character code
  for (let i = 0; i < size; i++) {
    // Horizontal line
    points.push({ x: i, y: size / 2 });
    // Vertical line
    points.push({ x: size / 2, y: i });
    // Diagonal based on char code
    if (code % 2 === 0) {
      points.push({ x: i, y: i });
    } else {
      points.push({ x: i, y: size - i });
    }
  }
  return points;
}
