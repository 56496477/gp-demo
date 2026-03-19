import { StockQuote } from '@/lib/types';

export const MOCK_QUOTES: StockQuote[] = [
  { symbol: 'TSLA', name: 'Tesla, Inc.', price: 218.34, changePercent: 2.84, volatilityLevel: '高', updatedAt: new Date().toISOString() },
  { symbol: 'NVDA', name: 'NVIDIA Corporation', price: 942.16, changePercent: 1.42, volatilityLevel: '高', updatedAt: new Date().toISOString() },
  { symbol: 'AAPL', name: 'Apple Inc.', price: 196.27, changePercent: -0.64, volatilityLevel: '中', updatedAt: new Date().toISOString() },
];
