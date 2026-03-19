import { GameSession } from '@/lib/types';

const SAVES_KEY = 'market-vibe-simulator/saves';
const TUNING_KEY = 'market-vibe-simulator/tuning';

export function loadSaves(): GameSession[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SAVES_KEY);
    return raw ? (JSON.parse(raw) as GameSession[]) : [];
  } catch {
    return [];
  }
}

export function persistSaves(saves: GameSession[]) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(SAVES_KEY, JSON.stringify(saves));
}

export function loadTuning() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(TUNING_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function persistTuning(value: unknown) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(TUNING_KEY, JSON.stringify(value));
}
