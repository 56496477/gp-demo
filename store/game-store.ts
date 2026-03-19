'use client';

import { create } from 'zustand';
import { DEFAULT_CONFIG } from '@/lib/config';
import { buildSnapshotFromQuote, createSession, performAction, tickSession } from '@/lib/game/engine';
import { quoteGateway } from '@/lib/quote/gateway';
import { clearSession, loadRecents, loadSession, pushRecent, saveSession } from '@/lib/storage/game-storage';
import { ActionType, DeveloperConfig, GameSession, PricePoint, StockSearchItem } from '@/lib/types';

interface GameStore {
  searchQuery: string;
  searchResults: StockSearchItem[];
  hotStocks: StockSearchItem[];
  recents: { symbol: string; name: string }[];
  activeSession: GameSession | null;
  referenceHistory: PricePoint[];
  devConfig: DeveloperConfig;
  loading: boolean;
  hydrate: () => void;
  setSearchQuery: (query: string) => void;
  searchStocks: (query: string) => Promise<void>;
  startGame: (symbol: string) => Promise<void>;
  runAction: (action: ActionType) => void;
  nextTick: () => void;
  updateDevConfig: (patch: Partial<DeveloperConfig>) => void;
  resetGame: () => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  searchQuery: '',
  searchResults: [],
  hotStocks: [],
  recents: [],
  activeSession: null,
  referenceHistory: [],
  devConfig: DEFAULT_CONFIG,
  loading: false,
  hydrate: () => {
    const activeSession = loadSession();
    set({ recents: loadRecents(), activeSession, hotStocks: [] });
    quoteGateway.searchStocks('').then((hotStocks) => set({ hotStocks, searchResults: hotStocks }));
  },
  setSearchQuery: (query) => set({ searchQuery: query }),
  searchStocks: async (query) => {
    set({ loading: true, searchQuery: query });
    const results = await quoteGateway.searchStocks(query);
    set({ searchResults: results, loading: false });
  },
  startGame: async (symbol) => {
    set({ loading: true });
    const quote = await quoteGateway.getQuote(symbol);
    if (!quote) {
      set({ loading: false });
      return;
    }
    const history = await quoteGateway.getHistory(symbol, 20);
    const session = createSession(buildSnapshotFromQuote(quote));
    saveSession(session);
    pushRecent({ symbol: quote.symbol, name: quote.name });
    set({ activeSession: session, referenceHistory: history, recents: loadRecents(), loading: false });
  },
  runAction: (action) => {
    const session = get().activeSession;
    if (!session || session.status !== 'active') return;
    const cooldown = session.actionCooldowns[action] ?? 0;
    if (cooldown > 0) return;
    const updated = performAction({ ...session, events: [...session.events], history: [...session.history], barrage: [...session.barrage], actionCooldowns: { ...session.actionCooldowns } }, action, get().devConfig);
    saveSession(updated);
    set({ activeSession: updated });
  },
  nextTick: () => {
    const session = get().activeSession;
    if (!session || session.status !== 'active') return;
    const updated = tickSession({ ...session, events: [...session.events], history: [...session.history], barrage: [...session.barrage], actionCooldowns: { ...session.actionCooldowns } }, get().devConfig);
    saveSession(updated);
    set({ activeSession: updated });
  },
  updateDevConfig: (patch) => set((state) => ({ devConfig: { ...state.devConfig, ...patch } })),
  resetGame: () => {
    clearSession();
    set({ activeSession: null, referenceHistory: [] });
  },
}));
