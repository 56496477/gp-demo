export type MarketType = '主板' | '创业板' | '科创板' | '北交所';
export type ExchangeType = 'SH' | 'SZ' | 'BJ';
export type RetailMood = '冰点' | '谨慎' | '观望' | '亢奋' | '疯狂';
export type ActionType = '试盘吸筹' | '情绪点火' | '资金注入' | '稳盘护航' | '利好放送' | '舆情反制' | '一键梭哈';
export type GamePhase = '集合竞价' | '早盘发酵' | '午间博弈' | '尾盘决战' | '收盘结算';
export type EventTone = 'positive' | 'negative' | 'neutral' | 'warning';
export type SessionStatus = 'active' | 'settled' | 'busted';

export interface PricePoint {
  tick: number;
  phase: GamePhase;
  timeLabel: string;
  price: number;
  heat: number;
  panic: number;
  followStrength: number;
  regulation: number;
  netWorth: number;
}

export interface StockSearchItem {
  symbol: string;
  code: string;
  name: string;
  market: MarketType;
  exchange: ExchangeType;
  pinyin: string;
  tags: string[];
  price: number;
  changePercent: number;
  amplitude: number;
}

export interface StockQuote extends StockSearchItem {
  open: number;
  high: number;
  low: number;
  prevClose: number;
  timestamp: string;
}

export interface QuoteSnapshot {
  price: number;
  date: string;
  time: string;
  symbol: string;
  name: string;
  market: MarketType;
  exchange: ExchangeType;
}

export interface RetailProfile {
  key: '打板党' | '抄底党' | '龙头信徒' | '套牢盘';
  title: string;
  description: string;
  chaseBias: number;
  dipBias: number;
  holdBias: number;
  smashBias: number;
  noise: string[];
}

export interface PlayerState {
  cash: number;
  position: number;
  averageCost: number;
  netWorth: number;
  influence: number;
  spectacle: number;
  combo: number;
  highestCombo: number;
  actionCooldowns: Partial<Record<ActionType, number>>;
}

export interface MarketState {
  currentPrice: number;
  anchorPrice: number;
  heat: number;
  panic: number;
  followStrength: number;
  regulation: number;
  strength: number;
  retailMood: RetailMood;
  currentPhase: GamePhase;
  currentTurn: number;
  countdown: number;
}

export interface GameEvent {
  id: string;
  title: string;
  description: string;
  tone: EventTone;
  createdAt: string;
  phase: GamePhase;
  priceDelta: number;
  heatDelta: number;
  panicDelta: number;
  followDelta: number;
  regulationDelta: number;
  spectacleDelta: number;
  tags?: string[];
}

export interface GameActionRecord {
  id: string;
  type: ActionType;
  createdAt: string;
  phase: GamePhase;
  summary: string;
}

export interface GameSession {
  id: string;
  symbol: string;
  name: string;
  market: MarketType;
  exchange: ExchangeType;
  status: SessionStatus;
  quoteSnapshot: QuoteSnapshot;
  phaseOrder: GamePhase[];
  player: PlayerState;
  marketState: MarketState;
  retailProfiles: RetailProfile[];
  actionHistory: GameActionRecord[];
  events: GameEvent[];
  barrage: string[];
  history: PricePoint[];
  maxHeat: number;
  maxRegulation: number;
  maxDrawdown: number;
  peakNetWorth: number;
  createdAt: string;
  updatedAt: string;
  settlement?: {
    returnRate: number;
    title: string;
    keywords: string[];
  };
}

export interface EngineConfig {
  volatility: number;
  heatWeight: number;
  panicWeight: number;
  regulationPenalty: number;
  followerWeight: number;
  tailAmplifier: number;
  eventImpactWeight: number;
}

export interface ActionSpec {
  type: ActionType;
  label: string;
  description: string;
  cooldown: number;
  danger?: string;
  deltas: {
    price: number;
    heat: number;
    panic: number;
    follow: number;
    regulation: number;
    spectacle: number;
    influence: number;
    strength: number;
  };
}

export interface QuoteGateway {
  searchStocks: (keyword: string) => Promise<StockSearchItem[]>;
  getQuote: (symbol: string) => Promise<StockQuote | null>;
  getQuoteSnapshot: (symbol: string) => Promise<QuoteSnapshot | null>;
  getHistory: (symbol: string, range: '5D' | '20D') => Promise<PricePoint[]>;
  getTrendingStocks: () => Promise<StockSearchItem[]>;
}
