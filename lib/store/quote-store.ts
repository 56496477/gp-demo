'use client';

import { create } from 'zustand';
import { quoteService } from '@/lib/services/quote-service';
import { StockQuote } from '@/lib/types';

interface QuoteState {
  query: string;
  result: StockQuote | null;
  recent: StockQuote[];
  loading: boolean;
  error?: string;
  setQuery: (query: string) => void;
  search: () => Promise<void>;
  loadRecent: () => Promise<void>;
}

export const useQuoteStore = create<QuoteState>((set, get) => ({
  query: '',
  result: null,
  recent: [],
  loading: false,
  setQuery: (query) => set({ query }),
  search: async () => {
    set({ loading: true, error: undefined });
    const result = await quoteService.search(get().query);
    set({ result, loading: false, error: result ? undefined : '未找到该股票，请尝试 TSLA / NVDA / AAPL。' });
  },
  loadRecent: async () => {
    const recent = await quoteService.recent();
    set({ recent });
  },
}));
