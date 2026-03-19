import { MOCK_A_SHARES, MOCK_HISTORIES, MOCK_TRENDING, toSnapshot } from '@/lib/mock/quotes';
import { PricePoint, QuoteGateway, QuoteSnapshot, StockQuote, StockSearchItem } from '@/lib/types';

function matchAShare(item: StockSearchItem, keyword: string) {
  const normalized = keyword.trim().toUpperCase();
  if (!normalized) return true;
  return [item.symbol, item.code, item.name.toUpperCase(), item.pinyin.toUpperCase(), ...item.tags.map((tag) => tag.toUpperCase())].some((field) => field.includes(normalized));
}

class MockQuoteGateway implements QuoteGateway {
  async searchStocks(keyword: string): Promise<StockSearchItem[]> {
    return MOCK_A_SHARES.filter((item) => matchAShare(item, keyword)).sort((a, b) => b.amplitude - a.amplitude);
  }

  async getQuote(symbol: string): Promise<StockQuote | null> {
    return MOCK_A_SHARES.find((item) => item.symbol === symbol || item.code === symbol) ?? null;
  }

  async getQuoteSnapshot(symbol: string): Promise<QuoteSnapshot | null> {
    const quote = await this.getQuote(symbol);
    return quote ? toSnapshot(quote) : null;
  }

  async getHistory(symbol: string, range: '5D' | '20D'): Promise<PricePoint[]> {
    return MOCK_HISTORIES[symbol]?.[range] ?? [];
  }

  async getTrendingStocks(): Promise<StockSearchItem[]> {
    return MOCK_TRENDING;
  }
}

export const quoteGateway: QuoteGateway = new MockQuoteGateway();

export interface RealQuoteAdapterOptions {
  baseUrl: string;
  token?: string;
}

export class RealQuoteGatewayAdapter implements QuoteGateway {
  constructor(private readonly options: RealQuoteAdapterOptions) {}

  async searchStocks(_keyword: string): Promise<StockSearchItem[]> {
    void this.options;
    throw new Error('真实行情适配器尚未接入，请替换为你的 A 股行情源。');
  }
  async getQuote(_symbol: string): Promise<StockQuote | null> {
    throw new Error('真实行情适配器尚未接入，请替换为你的 A 股行情源。');
  }
  async getQuoteSnapshot(_symbol: string): Promise<QuoteSnapshot | null> {
    throw new Error('真实行情适配器尚未接入，请替换为你的 A 股行情源。');
  }
  async getHistory(_symbol: string, _range: '5D' | '20D'): Promise<PricePoint[]> {
    throw new Error('真实行情适配器尚未接入，请替换为你的 A 股行情源。');
  }
  async getTrendingStocks(): Promise<StockSearchItem[]> {
    throw new Error('真实行情适配器尚未接入，请替换为你的 A 股行情源。');
  }
}
