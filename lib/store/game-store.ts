'use client';

import { create } from 'zustand';
import { DEFAULT_ENGINE_CONFIG, STORAGE_KEYS } from '@/lib/config';
import { advanceTurn, applyAction, createGameSession } from '@/lib/engine/price-engine';
import { quoteGateway } from '@/lib/services/quote-service';
import { useSavesStore } from '@/lib/store/saves-store';
import { ActionType, EngineConfig, GameSession, StockSearchItem } from '@/lib/types';

interface GameState {
  currentGame: GameSession | null;
  tuning: EngineConfig;
  startGame: (stock: StockSearchItem) => Promise<GameSession | null>;
  loadGame: (game: GameSession) => void;
  useAction: (type: ActionType) => void;
  nextTurn: () => void;
  updateTuning: (patch: Partial<EngineConfig>) => void;
  resetGame: () => void;
  hydrateTuning: () => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  currentGame: null,
  tuning: DEFAULT_ENGINE_CONFIG,
  startGame: async (stock) => {
    const quote = await quoteGateway.getQuote(stock.symbol);
    const snapshot = await quoteGateway.getQuoteSnapshot(stock.symbol);
    if (!quote || !snapshot) return null;
    const game = createGameSession(quote, snapshot);
    set({ currentGame: game });
    useSavesStore.getState().upsert(game);
    return game;
  },
  loadGame: (game) => set({ currentGame: game }),
  useAction: (type) => {
    const game = get().currentGame;
    if (!game) return;
    const updated = applyAction(game, type);
    set({ currentGame: updated });
    useSavesStore.getState().upsert(updated);
  },
  nextTurn: () => {
    const game = get().currentGame;
    if (!game) return;
    const updated = advanceTurn(game, get().tuning);
    set({ currentGame: updated });
    useSavesStore.getState().upsert(updated);
  },
  updateTuning: (patch) => set((state) => {
    const tuning = { ...state.tuning, ...patch };
    if (typeof window !== 'undefined') localStorage.setItem(STORAGE_KEYS.tuning, JSON.stringify(tuning));
    return { tuning };
  }),
  resetGame: () => set({ currentGame: null }),
  hydrateTuning: () => {
    if (typeof window === 'undefined') return;
    const saved = localStorage.getItem(STORAGE_KEYS.tuning);
    if (saved) set({ tuning: { ...DEFAULT_ENGINE_CONFIG, ...JSON.parse(saved) } });
  },
}));
