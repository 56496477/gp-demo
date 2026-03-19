import { PricePoint, StockQuote, StockSearchItem } from '@/lib/types';

export const MOCK_STOCKS: StockSearchItem[] = [
  {
    symbol: '000001',
    name: '平安银行',
    market: '主板',
    exchange: 'SZSE',
    pinyin: 'PAYH',
    currentPrice: 10.82,
    changePercent: 1.36,
    amplitude: 2.88,
  },
  {
    symbol: '300750',
    name: '宁德时代',
    market: '创业板',
    exchange: 'SZSE',
    pinyin: 'NDSD',
    currentPrice: 182.46,
    changePercent: 3.82,
    amplitude: 5.44,
  },
  {
    symbol: '600519',
    name: '贵州茅台',
    market: '主板',
    exchange: 'SSE',
    pinyin: 'GZMT',
    currentPrice: 1688.88,
    changePercent: 0.78,
    amplitude: 1.95,
  },
  {
    symbol: '002261',
    name: '拓维信息',
    market: '主板',
    exchange: 'SZSE',
    pinyin: 'TWXX',
    currentPrice: 17.24,
    changePercent: 7.12,
    amplitude: 9.65,
  },
  {
    symbol: '603019',
    name: '中科曙光',
    market: '主板',
    exchange: 'SSE',
    pinyin: 'ZKSG',
    currentPrice: 53.61,
    changePercent: 4.19,
    amplitude: 6.21,
  },
];

export const MOCK_QUOTES: Record<string, StockQuote> = Object.fromEntries(
  MOCK_STOCKS.map((item, index) => {
    const preClose = item.currentPrice / (1 + item.changePercent / 100);
    return [
      item.symbol,
      {
        ...item,
        price: item.currentPrice,
        open: Number((preClose * (1 + (index + 1) * 0.002)).toFixed(2)),
        high: Number((item.currentPrice * 1.03).toFixed(2)),
        low: Number((item.currentPrice * 0.97).toFixed(2)),
        preClose: Number(preClose.toFixed(2)),
        updatedAt: new Date().toISOString(),
      },
    ];
  })
);

export function makeMockHistory(symbol: string, range: 5 | 20): PricePoint[] {
  const quote = MOCK_QUOTES[symbol] ?? Object.values(MOCK_QUOTES)[0];
  const length = range;
  return Array.from({ length }).map((_, index) => {
    const drift = Math.sin(index / 2.2) * quote.price * 0.016;
    const noise = ((index % 3) - 1) * quote.price * 0.006;
    const price = Number((quote.price + drift + noise - ((length - index) / length) * quote.price * 0.012).toFixed(2));
    return {
      tick: index,
      phase: '早盘发酵',
      label: `${range}日-${index + 1}`,
      price,
      heat: 45 + index * 2,
      panic: 34 - index * 0.6,
      followStrength: 50 + index,
      netWorth: 0,
    };
  });
}
