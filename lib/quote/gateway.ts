import { MOCK_QUOTES, MOCK_STOCKS, makeMockHistory } from '@/lib/quote/mock-data';
import { QuoteGateway, StockQuote, StockSearchItem, PricePoint } from '@/lib/types';

export class MockQuoteGateway implements QuoteGateway {
  async searchStocks(query: string): Promise<StockSearchItem[]> {
    const normalized = query.trim().toUpperCase();
    if (!normalized) return MOCK_STOCKS.slice(0, 5);
    return MOCK_STOCKS.filter((item) =>
      item.symbol.includes(normalized) || item.name.includes(query.trim()) || item.pinyin.includes(normalized)
    );
  }

  async getQuote(symbol: string): Promise<StockQuote | null> {
    const quote = MOCK_QUOTES[symbol];
    if (!quote) return null;
    return {
      ...quote,
      updatedAt: new Date().toISOString(),
    };
  }

  async getHistory(symbol: string, range: 5 | 20): Promise<PricePoint[]> {
    return makeMockHistory(symbol, range);
  }
}

export class RealQuoteGatewayAdapter implements QuoteGateway {
  async searchStocks(_query: string): Promise<StockSearchItem[]> {
    throw new Error('待接入真实A股搜索接口');
  }

  async getQuote(_symbol: string): Promise<StockQuote | null> {
    throw new Error('待接入真实A股实时行情接口');
  }

  async getHistory(_symbol: string, _range: 5 | 20): Promise<PricePoint[]> {
    throw new Error('待接入真实A股历史K线接口');
  }
}

export const quoteGateway: QuoteGateway = new MockQuoteGateway();
