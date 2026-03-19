import { EngineTuning } from '@/lib/types';

export const GAME_CONFIG = {
  defaultCash: 10000,
  defaultInfluence: 35,
  targetTurns: 12,
  sandboxTurns: 30,
  targetNetWorthMultiplier: 1.8,
  actionEffects: {
    injectCash: 3000,
    injectRisk: 12,
    hypeHeat: 18,
    hypeRisk: 8,
    stabilizeHeat: -6,
    stabilizeVolatility: -0.04,
    stabilizeRisk: -4,
    bullishEventImpact: 2.2,
  },
  retailMoodDelta: {
    恐慌: -1.8,
    谨慎: -0.7,
    中性: 0.1,
    FOMO: 1.9,
  },
  engine: {
    volatilityBase: 1.8,
    riskPenaltyWeight: 1.2,
    heatDecay: 6,
    moodWeight: 0.9,
  } satisfies EngineTuning,
};

export const DEFAULT_QUOTES = [
  { symbol: 'NVDA', name: 'NVIDIA Corp.', price: 126.42, changePercent: 2.34, volatilityLevel: '高', marketCapHint: 'AI 核心龙头' },
  { symbol: 'TSLA', name: 'Tesla Inc.', price: 184.15, changePercent: -1.62, volatilityLevel: '高', marketCapHint: '高情绪弹性' },
  { symbol: 'AAPL', name: 'Apple Inc.', price: 212.6, changePercent: 0.84, volatilityLevel: '中', marketCapHint: '巨头防御资产' },
] as const;

export const EVENT_TEMPLATES = {
  positive: [
    ['热搜引爆', '社交平台突然刷屏，散户开始讨论“还能不能追”。'],
    ['机构唱多', '游戏内研究所抛出超预期看多报告。'],
    ['产品彩蛋曝光', '神秘新产品传闻推升短线情绪。'],
  ],
  negative: [
    ['监管问询', '监管关注异常波动，投机情绪快速降温。'],
    ['大户离场', '市场传出主力减仓传闻，散户开始犹豫。'],
    ['谣言冲击', '真假难辨的利空消息引发短时踩踏。'],
  ],
};
