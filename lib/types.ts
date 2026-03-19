export type RetailMood = '恐慌' | '谨慎' | '中性' | 'FOMO';
export type GameMode = 'sandbox' | 'target';
export type PlayerActionType = 'buy' | 'sell' | 'injectFunds' | 'boostHype' | 'stabilize' | 'bullishEvent' | 'endTurn' | 'penalty';

export interface StockQuote {
  symbol: string;
  name: string;
  price: number;
  changePercent: number;
  volatilityLevel: '低' | '中' | '高';
  updatedAt: string;
}

export interface PricePoint {
  turn: number;
  price: number;
  netWorth: number;
  heat: number;
  risk: number;
}

export interface GameEvent {
  id: string;
  turn: number;
  title: string;
  description: string;
  tone: 'positive' | 'negative' | 'neutral' | 'warning';
  impact: number;
  createdAt: string;
}

export interface PlayerAction {
  type: PlayerActionType;
  value?: number;
  createdAt: string;
  summary: string;
}

export interface PlayerState {
  cash: number;
  position: number;
  averageCost: number;
  netWorth: number;
  influence: number;
  injectionsUsed: number;
  actionLockedTurns: number;
}

export interface MarketState {
  currentPrice: number;
  heat: number;
  regulatoryRisk: number;
  retailMood: RetailMood;
  volatility: number;
  turn: number;
  eventImpact: number;
}

export interface GameSession {
  id: string;
  symbol: string;
  stockName: string;
  mode: GameMode;
  targetNetWorth?: number;
  startingPrice: number;
  createdAt: string;
  updatedAt: string;
  status: 'active' | 'won' | 'lost';
  maxTurns: number;
  player: PlayerState;
  market: MarketState;
  history: PricePoint[];
  events: GameEvent[];
  actions: PlayerAction[];
  maxDrawdown: number;
  peakRisk: number;
}

export interface DeveloperTuning {
  volatilityMultiplier: number;
  riskPenaltyMultiplier: number;
  hypeDecay: number;
  moodWeight: number;
}
