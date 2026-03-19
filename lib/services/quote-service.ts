import { MOCK_QUOTES } from '@/lib/mock/quotes';
import { StockQuote } from '@/lib/types';

export interface QuoteService {
  search(symbol: string): Promise<StockQuote | null>;
  recent(): Promise<StockQuote[]>;
}

class MockQuoteService implements QuoteService {
  async search(symbol: string) {
    const normalized = symbol.trim().toUpperCase();
    const quote = MOCK_QUOTES.find((item) => item.symbol === normalized);
    return quote ? { ...quote, updatedAt: new Date().toISOString() } : null;
  }

  async recent() {
    return MOCK_QUOTES.map((item) => ({ ...item, updatedAt: new Date().toISOString() }));
  }
}

export const quoteService: QuoteService = new MockQuoteService();
