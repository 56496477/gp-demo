'use client';

import { create } from 'zustand';
import { GameSession } from '@/lib/types';

const STORAGE_KEY = 'market-vibe-saves';
const RECENT_KEY = 'market-vibe-recent-symbols';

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
    const saves = localStorage.getItem(STORAGE_KEY);
    const recentSymbols = localStorage.getItem(RECENT_KEY);
    set({
      saves: saves ? JSON.parse(saves) : [],
      recentSymbols: recentSymbols ? JSON.parse(recentSymbols) : [],
    });
  },
  upsert: (game) => {
    const saves = [game, ...get().saves.filter((item) => item.id !== game.id)];
    set({ saves });
    if (typeof window !== 'undefined') localStorage.setItem(STORAGE_KEY, JSON.stringify(saves));
    get().rememberSymbol(game.symbol);
  },
  remove: (id) => {
    const saves = get().saves.filter((item) => item.id !== id);
    set({ saves });
    if (typeof window !== 'undefined') localStorage.setItem(STORAGE_KEY, JSON.stringify(saves));
  },
  rememberSymbol: (symbol) => {
    const recentSymbols = [symbol, ...get().recentSymbols.filter((item) => item !== symbol)].slice(0, 6);
    set({ recentSymbols });
    if (typeof window !== 'undefined') localStorage.setItem(RECENT_KEY, JSON.stringify(recentSymbols));
  },
}));
