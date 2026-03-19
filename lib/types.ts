export type MarketType = '主板' | '创业板' | '科创板' | '北交所';
export type ExchangeType = 'SSE' | 'SZSE' | 'BSE';
export type RetailMood = '极度恐慌' | '观望' | '亢奋追涨' | '一致看多';
export type RetailProfileType = '打板党' | '抄底党' | '龙头信徒' | '套牢盘';
export type ActionType =
  | '试盘吸筹'
  | '情绪点火'
  | '资金注入'
  | '稳盘护航'
  | '利好放送'
  | '舆情反制'
  | '一键梭哈';
export type GameStage = '集合竞价' | '早盘发酵' | '午间博弈' | '尾盘决战' | '收盘结算';
export type EventTone = 'positive' | 'negative' | 'neutral' | 'warning' | 'legendary';

export interface StockSearchItem {
  symbol: string;
  name: string;
  market: MarketType;
  exchange: ExchangeType;
  pinyin: string;
  currentPrice: number;
  changePercent: number;
  amplitude: number;
}

export interface StockQuote {
  symbol: string;
  name: string;
  market: MarketType;
  exchange: ExchangeType;
  price: number;
  changePercent: number;
  amplitude: number;
  open: number;
  high: number;
  low: number;
  preClose: number;
  updatedAt: string;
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

export interface PricePoint {
  tick: number;
  phase: GameStage;
  label: string;
  price: number;
  heat: number;
  panic: number;
  followStrength: number;
  netWorth: number;
}

export interface RetailProfile {
  type: RetailProfileType;
  chaseBias: number;
  dipBias: number;
  holdBias: number;
  smashBias: number;
  slogan: string;
}

export interface PlayerState {
  cash: number;
  position: number;
  averageCost: number;
  netWorth: number;
  influence: number;
  showmanship: number;
  combo: number;
  maxCombo: number;
}

export interface MarketState {
  currentPrice: number;
  heat: number;
  panic: number;
  followStrength: number;
  regulation: number;
  strength: number;
  mood: RetailMood;
  currentStage: GameStage;
  currentTurn: number;
  highestHeat: number;
  highestRegulation: number;
  lowestDrawdown: number;
}

export interface GameEvent {
  id: string;
  type: 'system' | 'action' | 'retail' | 'warning';
  title: string;
  description: string;
  tone: EventTone;
  stage: GameStage;
  turn: number;
  createdAt: string;
  effects: Partial<Record<'price' | 'heat' | 'panic' | 'followStrength' | 'regulation' | 'showmanship', number>>;
}

export interface GameSession {
  id: string;
  quote: QuoteSnapshot;
  stageIndex: number;
  startedAt: string;
  endedAt?: string;
  status: 'idle' | 'active' | 'settled';
  player: PlayerState;
  market: MarketState;
  retailProfiles: RetailProfile[];
  history: PricePoint[];
  events: GameEvent[];
  barrage: string[];
  actionCooldowns: Partial<Record<ActionType, number>>;
  settlement?: {
    returnRate: number;
    highestHeat: number;
    highestRegulation: number;
    maxDrawdown: number;
    title: string;
    tags: string[];
  };
}

export interface EngineTuningConfig {
  volatility: number;
  heatWeight: number;
  panicWeight: number;
  regulationPenalty: number;
  followWeight: number;
  closeAmplifier: number;
  eventShockWeight: number;
}

export interface DeveloperConfig extends EngineTuningConfig {
  baseCash: number;
  maxTurns: number;
}

export interface QuoteGateway {
  searchStocks(query: string): Promise<StockSearchItem[]>;
  getQuote(symbol: string): Promise<StockQuote | null>;
  getHistory(symbol: string, range: 5 | 20): Promise<PricePoint[]>;
}
