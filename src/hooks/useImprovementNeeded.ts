import { useState, useCallback, useEffect } from 'react';
import type { ImprovementPayload } from '../data/types';

const STORAGE_KEY = 'kanjiApp_improvementNeeded';
const CURRENT_VERSION = 1;

function loadPayload(): ImprovementPayload {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { version: CURRENT_VERSION, radicalIds: [] };
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'version' in parsed &&
      'radicalIds' in parsed &&
      (parsed as ImprovementPayload).version === CURRENT_VERSION &&
      Array.isArray((parsed as ImprovementPayload).radicalIds)
    ) {
      return parsed as ImprovementPayload;
    }
    return { version: CURRENT_VERSION, radicalIds: [] };
  } catch {
    return { version: CURRENT_VERSION, radicalIds: [] };
  }
}

function savePayload(payload: ImprovementPayload): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

export function useImprovementNeeded() {
  const [radicalIds, setRadicalIds] = useState<string[]>(() => loadPayload().radicalIds);

  useEffect(() => {
    savePayload({ version: CURRENT_VERSION, radicalIds });
  }, [radicalIds]);

  const addRadical = useCallback((id: string) => {
    setRadicalIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  const removeRadical = useCallback((id: string) => {
    setRadicalIds((prev) => prev.filter((r) => r !== id));
  }, []);

  const toggleRadical = useCallback((id: string) => {
    setRadicalIds((prev) =>
      prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id],
    );
  }, []);

  const clearAll = useCallback(() => {
    setRadicalIds([]);
  }, []);

  const isMarked = useCallback(
    (id: string) => radicalIds.includes(id),
    [radicalIds],
  );

  return { radicalIds, addRadical, removeRadical, toggleRadical, clearAll, isMarked };
}
