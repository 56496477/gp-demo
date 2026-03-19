import { DeveloperTuning } from '@/lib/types';

export const DEFAULT_PLAYER_CASH = 100000;
export const DEFAULT_MAX_TURNS = 20;
export const DEFAULT_TARGET_NET_WORTH = 180000;

export const ENGINE_CONFIG = {
  baseRandomSwing: 0.022,
  buyImpactWeight: 0.00012,
  sellImpactWeight: 0.0001,
  moodBias: {
    '恐慌': -0.028,
    '谨慎': -0.01,
    '中性': 0,
    'FOMO': 0.032,
  },
  heatImpactWeight: 0.00055,
  riskCrashThreshold: 75,
  riskPenaltyBase: 0.018,
  stabilizeBonus: 0.015,
  penaltyLockTurns: 1,
  penaltyHeatDrop: 22,
  penaltyRiskSpike: 10,
  injectFundsRisk: 10,
  boostHypeRisk: 8,
  boostHypeHeat: 14,
  stabilizeHeatDrop: 5,
  stabilizeRiskDrop: 6,
  bullishEventInfluence: 0.024,
  eventTemplates: [
    { title: '概念热搜冲榜', description: '讨论热度外溢，散户关注度快速抬升。', tone: 'positive' as const, impact: 0.018 },
    { title: '神秘资金点火', description: '盘口出现强势扫单，市场开始猜测后续动作。', tone: 'positive' as const, impact: 0.022 },
    { title: '媒体质疑升温', description: '舆论开始关注异常波动，情绪迅速转冷。', tone: 'warning' as const, impact: -0.02 },
    { title: '论坛情绪分裂', description: '短线玩家分歧加剧，波动率明显抬升。', tone: 'neutral' as const, impact: 0.008 },
    { title: '监管窗口指导', description: '市场传闻监管将收紧异常交易，恐慌抛压上升。', tone: 'negative' as const, impact: -0.03 },
  ],
};

export const DEFAULT_TUNING: DeveloperTuning = {
  volatilityMultiplier: 1,
  riskPenaltyMultiplier: 1,
  hypeDecay: 0.12,
  moodWeight: 1,
};
