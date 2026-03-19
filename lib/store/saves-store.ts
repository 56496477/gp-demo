'use client';

import { create } from 'zustand';
import { STORAGE_KEYS } from '@/lib/config';
import { GameSession } from '@/lib/types';

interface SavesState {
  saves: GameSession[];
  recentSymbols: string[];
  hydrate: () => void;
  upsert: (game: GameSession) => void;
  remove: (id: string) => void;
  rememberSymbol: (symbol: string) => void;
}

export const useSavesStore = create<SavesState>((set, get) => ({
  saves: [],
  recentSymbols: [],
  hydrate: () => {
    if (typeof window === 'undefined') return;
    set({
      saves: JSON.parse(localStorage.getItem(STORAGE_KEYS.saves) ?? '[]'),
      recentSymbols: JSON.parse(localStorage.getItem(STORAGE_KEYS.recents) ?? '[]'),
    });
  },
  upsert: (game) => {
    const saves = [game, ...get().saves.filter((item) => item.id !== game.id)].slice(0, 12);
    set({ saves });
    if (typeof window !== 'undefined') localStorage.setItem(STORAGE_KEYS.saves, JSON.stringify(saves));
    get().rememberSymbol(game.symbol);
  },
  remove: (id) => {
    const saves = get().saves.filter((item) => item.id !== id);
    set({ saves });
    if (typeof window !== 'undefined') localStorage.setItem(STORAGE_KEYS.saves, JSON.stringify(saves));
  },
  rememberSymbol: (symbol) => {
    const recentSymbols = [symbol, ...get().recentSymbols.filter((item) => item !== symbol)].slice(0, 6);
    set({ recentSymbols });
    if (typeof window !== 'undefined') localStorage.setItem(STORAGE_KEYS.recents, JSON.stringify(recentSymbols));
  },
}));
