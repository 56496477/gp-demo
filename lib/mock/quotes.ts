import { PricePoint, QuoteSnapshot, StockQuote, StockSearchItem } from '@/lib/types';

const now = new Date('2026-03-19T14:56:00+08:00').toISOString();

export const MOCK_A_SHARES: StockQuote[] = [
  {
    symbol: 'SZ300750',
    code: '300750',
    name: '宁德时代',
    market: '创业板',
    exchange: 'SZ',
    pinyin: 'NDSD',
    tags: ['新能源', '动力电池', '机构抱团'],
    price: 198.66,
    changePercent: 3.82,
    amplitude: 5.4,
    open: 192.8,
    high: 199.8,
    low: 190.12,
    prevClose: 191.35,
    timestamp: now,
  },
  {
    symbol: 'SH600519',
    code: '600519',
    name: '贵州茅台',
    market: '主板',
    exchange: 'SH',
    pinyin: 'GZMT',
    tags: ['白酒', '权重', '核心资产'],
    price: 1688,
    changePercent: 1.26,
    amplitude: 2.1,
    open: 1672.22,
    high: 1694.2,
    low: 1661.5,
    prevClose: 1667.05,
    timestamp: now,
  },
  {
    symbol: 'SH603019',
    code: '603019',
    name: '中科曙光',
    market: '主板',
    exchange: 'SH',
    pinyin: 'ZKSG',
    tags: ['算力', '国产替代', 'AI'],
    price: 74.52,
    changePercent: 6.88,
    amplitude: 9.7,
    open: 69.88,
    high: 75.01,
    low: 68.92,
    prevClose: 69.72,
    timestamp: now,
  },
];

export const MOCK_TRENDING: StockSearchItem[] = MOCK_A_SHARES;

const makeHistory = (base: number, drift: number, range: number, points: number): PricePoint[] =>
  Array.from({ length: points }).map((_, index) => {
    const wave = Math.sin(index / 1.8) * range;
    const trend = drift * index;
    const price = Number((base + wave + trend).toFixed(2));
    return {
      tick: index + 1,
      phase: '集合竞价',
      timeLabel: `D${index + 1}`,
      price,
      heat: 50 + index,
      panic: 35 - Math.min(index, 15),
      followStrength: 48 + Math.min(index * 1.5, 18),
      regulation: 22 + index * 0.8,
      netWorth: 300000 + index * 1200,
    };
  });

export const MOCK_HISTORIES: Record<string, { '5D': PricePoint[]; '20D': PricePoint[] }> = {
  SZ300750: { '5D': makeHistory(188, 1.8, 2.6, 5), '20D': makeHistory(175, 1.2, 4.8, 20) },
  SH600519: { '5D': makeHistory(1648, 6.5, 10, 5), '20D': makeHistory(1590, 4.6, 18, 20) },
  SH603019: { '5D': makeHistory(68.5, 1.1, 1.8, 5), '20D': makeHistory(61, 0.7, 3.5, 20) },
};

export const toSnapshot = (quote: StockQuote): QuoteSnapshot => ({
  price: quote.price,
  date: quote.timestamp.slice(0, 10),
  time: quote.timestamp.slice(11, 19),
  symbol: quote.symbol,
  name: quote.name,
  market: quote.market,
  exchange: quote.exchange,
});
