'use client';

import { create } from 'zustand';
import { quoteGateway } from '@/lib/services/quote-service';
import { PricePoint, StockSearchItem } from '@/lib/types';

interface QuoteState {
  query: string;
  results: StockSearchItem[];
  trending: StockSearchItem[];
  history5d: PricePoint[];
  history20d: PricePoint[];
  loading: boolean;
  error?: string;
  setQuery: (query: string) => void;
  search: () => Promise<void>;
  loadTrending: () => Promise<void>;
  loadHistory: (symbol: string) => Promise<void>;
}

export const useQuoteStore = create<QuoteState>((set, get) => ({
  query: '',
  results: [],
  trending: [],
  history5d: [],
  history20d: [],
  loading: false,
  setQuery: (query) => set({ query }),
  search: async () => {
    set({ loading: true, error: undefined });
    const results = await quoteGateway.searchStocks(get().query);
    set({ results, loading: false, error: results.length ? undefined : '未找到匹配的 A 股，请尝试 300750、宁德时代、NDSD。' });
  },
  loadTrending: async () => set({ trending: await quoteGateway.getTrendingStocks() }),
  loadHistory: async (symbol) => set({ history5d: await quoteGateway.getHistory(symbol, '5D'), history20d: await quoteGateway.getHistory(symbol, '20D') }),
}));
