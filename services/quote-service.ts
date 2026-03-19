import { DEFAULT_QUOTES } from '@/lib/config';
import { StockQuote } from '@/lib/types';

export interface QuoteService {
  search(symbol: string): Promise<StockQuote | null>;
  getRecent(): Promise<StockQuote[]>;
}

class MockQuoteService implements QuoteService {
  async search(symbol: string) {
    const normalized = symbol.trim().toUpperCase();
    if (!normalized) return null;

    const exact = DEFAULT_QUOTES.find((item) => item.symbol === normalized);
    if (exact) return { ...exact };

    return {
      symbol: normalized,
      name: `${normalized} Holdings`,
      price: 20 + Math.random() * 180,
      changePercent: -3 + Math.random() * 6,
      volatilityLevel: ['低', '中', '高'][Math.floor(Math.random() * 3)] as StockQuote['volatilityLevel'],
      marketCapHint: '自定义观察标的',
    };
  }

  async getRecent() {
    return DEFAULT_QUOTES.map((item) => ({ ...item }));
  }
}

export const quoteService: QuoteService = new MockQuoteService();
