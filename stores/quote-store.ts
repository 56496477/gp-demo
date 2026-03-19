'use client';

import { create } from 'zustand';
import { StockQuote } from '@/lib/types';
import { quoteService } from '@/services/quote-service';

interface QuoteStore {
  query: string;
  loading: boolean;
  result: StockQuote | null;
  recent: StockQuote[];
  setQuery: (query: string) => void;
  search: () => Promise<void>;
  hydrateRecent: () => Promise<void>;
}

export const useQuoteStore = create<QuoteStore>((set, get) => ({
  query: '',
  loading: false,
  result: null,
  recent: [],
  setQuery: (query) => set({ query }),
  search: async () => {
    set({ loading: true });
    const result = await quoteService.search(get().query);
    set({ result, loading: false });
  },
  hydrateRecent: async () => {
    const recent = await quoteService.getRecent();
    set({ recent });
  },
}));
