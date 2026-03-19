'use client';

import { create } from 'zustand';
import { GAME_CONFIG } from '@/lib/config';
import { resolveTurn, applyPlayerAction } from '@/lib/engine';
import { persistTuning, loadTuning } from '@/lib/storage';
import { EngineTuning, GameMode, GameSession, PlayerAction, StockQuote } from '@/lib/types';
import { useSavesStore } from '@/stores/saves-store';

interface GameStore {
  currentSession: GameSession | null;
  tuning: EngineTuning;
  createSession: (quote: StockQuote, mode: GameMode) => string;
  loadSession: (session: GameSession) => void;
  performAction: (action: PlayerAction, amount?: number) => void;
  endTurn: () => void;
  restart: () => void;
  updateTuning: (patch: Partial<EngineTuning>) => void;
  hydrateTuning: () => void;
}

function createSessionFromQuote(quote: StockQuote, mode: GameMode): GameSession {
  const now = new Date().toISOString();
  const netWorth = GAME_CONFIG.defaultCash;
  return {
    id: crypto.randomUUID(),
    symbol: quote.symbol,
    stockName: quote.name,
    mode,
    targetNetWorth: mode === 'target' ? netWorth * GAME_CONFIG.targetNetWorthMultiplier : undefined,
    turn: 1,
    maxTurns: mode === 'target' ? GAME_CONFIG.targetTurns : GAME_CONFIG.sandboxTurns,
    createdAt: now,
    updatedAt: now,
    isFinished: false,
    player: {
      cash: GAME_CONFIG.defaultCash,
      holdings: 0,
      avgCost: 0,
      netWorth,
      influence: GAME_CONFIG.defaultInfluence,
      capitalInjectionCount: 0,
      bullishCards: 2,
      frozenTurns: 0,
    },
    market: {
      currentPrice: quote.price,
      referencePrice: quote.price,
      heat: 48,
      regulatoryRisk: 12,
      mood: '中性',
      trendStreak: 0,
      volatility: quote.volatilityLevel === '高' ? 1.4 : quote.volatilityLevel === '中' ? 1.1 : 0.85,
    },
    history: [{ turn: 1, price: quote.price, heat: 48, risk: 12 }],
    events: [{ id: crypto.randomUUID(), turn: 1, type: 'system', title: '游戏开始', description: `以 ${quote.symbol} 的当前价格创建新局。`, impact: 0, createdAt: now }],
    maxDrawdown: 0,
    peakNetWorth: netWorth,
    riskPeak: 12,
  };
}

export const useGameStore = create<GameStore>((set, get) => ({
  currentSession: null,
  tuning: GAME_CONFIG.engine,
  createSession: (quote, mode) => {
    const session = createSessionFromQuote(quote, mode);
    useSavesStore.getState().upsertSave(session);
    set({ currentSession: session });
    return session.id;
  },
  loadSession: (session) => set({ currentSession: session }),
  performAction: (action, amount) => {
    const current = get().currentSession;
    if (!current || current.player.frozenTurns > 0) return;
    const next = applyPlayerAction(current, action, amount);
    useSavesStore.getState().upsertSave(next);
    set({ currentSession: next });
  },
  endTurn: () => {
    const current = get().currentSession;
    if (!current) return;
    const thawed = structuredClone(current);
    if (thawed.player.frozenTurns > 0) {
      thawed.player.frozenTurns -= 1;
      thawed.events.unshift({ id: crypto.randomUUID(), turn: thawed.turn, type: 'risk', title: '监管冻结', description: '本回合受到监管限制，无法主动操作。', impact: -1.4, createdAt: new Date().toISOString() });
    }
    const next = resolveTurn(thawed, get().tuning);
    useSavesStore.getState().upsertSave(next);
    set({ currentSession: next });
  },
  restart: () => set({ currentSession: null }),
  updateTuning: (patch) => {
    const tuning = { ...get().tuning, ...patch };
    persistTuning(tuning);
    set({ tuning });
  },
  hydrateTuning: () => {
    const tuning = loadTuning();
    if (tuning) set({ tuning });
  },
}));
