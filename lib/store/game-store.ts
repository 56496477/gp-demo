'use client';

import { create } from 'zustand';
import { DEFAULT_TUNING } from '@/lib/config';
import { applyPlayerAction, createGameSession, resolveTurn } from '@/lib/engine/price-engine';
import { useSavesStore } from '@/lib/store/saves-store';
import { DeveloperTuning, GameMode, GameSession, PlayerActionType, StockQuote } from '@/lib/types';

interface GameState {
  currentGame: GameSession | null;
  tuning: DeveloperTuning;
  startGame: (quote: StockQuote, mode: GameMode) => GameSession;
  loadGame: (game: GameSession) => void;
  performAction: (type: PlayerActionType, value?: number) => void;
  endTurn: () => void;
  resetGame: () => void;
  updateTuning: (patch: Partial<DeveloperTuning>) => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  currentGame: null,
  tuning: DEFAULT_TUNING,
  startGame: (quote, mode) => {
    const game = createGameSession(quote, mode);
    set({ currentGame: game });
    useSavesStore.getState().upsert(game);
    return game;
  },
  loadGame: (game) => set({ currentGame: game }),
  performAction: (type, value) => {
    const current = get().currentGame;
    if (!current) return;
    const updated = applyPlayerAction(current, type, value);
    set({ currentGame: updated });
    useSavesStore.getState().upsert(updated);
  },
  endTurn: () => {
    const current = get().currentGame;
    if (!current) return;
    const updated = resolveTurn(current, get().tuning);
    set({ currentGame: updated });
    useSavesStore.getState().upsert(updated);
  },
  resetGame: () => set({ currentGame: null }),
  updateTuning: (patch) => set((state) => ({ tuning: { ...state.tuning, ...patch } })),
}));
