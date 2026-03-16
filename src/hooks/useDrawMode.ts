import { useState, useCallback } from 'react';
import type { Radical } from '../data/types';
import type { Stroke } from '../recognition/types';
import { computeScore, PASS_THRESHOLD } from '../recognition/score';

export type DrawPhase = 'drawing' | 'checked';

export function useDrawMode(radicals: Radical[]) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [score, setScore] = useState<number | null>(null);
  const [phase, setPhase] = useState<DrawPhase>('drawing');

  const currentRadical = radicals[currentIndex] ?? null;
  const passed = score !== null && score >= PASS_THRESHOLD;

  const addStroke = useCallback((stroke: Stroke) => {
    setStrokes((prev) => [...prev, stroke]);
  }, []);

  const clearCanvas = useCallback(() => {
    setStrokes([]);
    setScore(null);
    setPhase('drawing');
  }, []);

  const undoStroke = useCallback(() => {
    setStrokes((prev) => prev.slice(0, -1));
  }, []);

  const checkDrawing = useCallback(() => {
    if (!currentRadical) return null;
    const result = computeScore(strokes, currentRadical.character, currentRadical.strokeCount);
    setScore(result);
    setPhase('checked');
    return result;
  }, [strokes, currentRadical]);

  const nextRadical = useCallback(() => {
    setCurrentIndex((prev) => Math.min(prev + 1, radicals.length - 1));
    setStrokes([]);
    setScore(null);
    setPhase('drawing');
  }, [radicals.length]);

  const resetDraw = useCallback(() => {
    setCurrentIndex(0);
    setStrokes([]);
    setScore(null);
    setPhase('drawing');
  }, []);

  return {
    currentIndex,
    currentRadical,
    strokes,
    score,
    phase,
    passed,
    addStroke,
    clearCanvas,
    undoStroke,
    checkDrawing,
    nextRadical,
    resetDraw,
    totalRadicals: radicals.length,
  };
}
