export type { Point, Stroke } from './types';
export { normalizePoints, resamplePoints, getCentroid, getBoundingBox } from './normalize';
export { getTemplatePointCloud, clearTemplateCache } from './template';
export { chamferDistance, coverageScore, computeScore, strokeCountPenalty, PASS_THRESHOLD } from './score';
export { filterTinyStrokes, hasMinimumInk, aspectRatioPenalty, flattenStrokes } from './safeguards';
