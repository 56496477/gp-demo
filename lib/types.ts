export type RetailMood = '恐慌' | '谨慎' | '中性' | 'FOMO';
export type GameMode = 'sandbox' | 'target';
export type GameEventType = 'system' | 'player' | 'market' | 'risk';
export type PlayerAction = '买入' | '卖出' | '注资' | '提升热度' | '稳定市场' | '使用利好卡' | '结束回合';

export interface StockQuote {
  symbol: string;
  name: string;
  price: number;
  changePercent: number;
  volatilityLevel: '低' | '中' | '高';
  marketCapHint: string;
}

export interface PricePoint {
  turn: number;
  price: number;
  heat: number;
  risk: number;
}

export interface GameEvent {
  id: string;
  turn: number;
  type: GameEventType;
  title: string;
  description: string;
  impact: number;
  createdAt: string;
}

export interface PlayerState {
  cash: number;
  holdings: number;
  avgCost: number;
  netWorth: number;
  influence: number;
  capitalInjectionCount: number;
  bullishCards: number;
  frozenTurns: number;
}

export interface MarketState {
  currentPrice: number;
  referencePrice: number;
  heat: number;
  regulatoryRisk: number;
  mood: RetailMood;
  trendStreak: number;
  volatility: number;
}

export interface GameSession {
  id: string;
  symbol: string;
  stockName: string;
  mode: GameMode;
  targetNetWorth?: number;
  turn: number;
  maxTurns?: number;
  createdAt: string;
  updatedAt: string;
  isFinished: boolean;
  player: PlayerState;
  market: MarketState;
  history: PricePoint[];
  events: GameEvent[];
  lastAction?: PlayerAction;
  maxDrawdown: number;
  peakNetWorth: number;
  riskPeak: number;
}

export interface EngineTuning {
  volatilityBase: number;
  riskPenaltyWeight: number;
  heatDecay: number;
  moodWeight: number;
}
