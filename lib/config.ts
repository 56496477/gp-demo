import { DeveloperConfig, GameStage, RetailProfile } from '@/lib/types';

export const GAME_STAGES: GameStage[] = ['集合竞价', '早盘发酵', '午间博弈', '尾盘决战', '收盘结算'];

export const DEFAULT_CONFIG: DeveloperConfig = {
  baseCash: 300000,
  maxTurns: 20,
  volatility: 1.8,
  heatWeight: 0.3,
  panicWeight: 0.36,
  regulationPenalty: 0.28,
  followWeight: 0.22,
  closeAmplifier: 1.8,
  eventShockWeight: 1.2,
};

export const RETAIL_ARCHETYPES: RetailProfile[] = [
  { type: '打板党', chaseBias: 0.92, dipBias: 0.1, holdBias: 0.24, smashBias: 0.45, slogan: '有板就打，慢一步都不行。' },
  { type: '抄底党', chaseBias: 0.28, dipBias: 0.88, holdBias: 0.52, smashBias: 0.21, slogan: '越跌越香，跌停敢接。' },
  { type: '龙头信徒', chaseBias: 0.78, dipBias: 0.44, holdBias: 0.76, smashBias: 0.18, slogan: '龙头不死，行情不止。' },
  { type: '套牢盘', chaseBias: 0.16, dipBias: 0.24, holdBias: 0.68, smashBias: 0.83, slogan: '回本就跑，绝不格局。' },
];

export const ACTION_DEFINITIONS = {
  试盘吸筹: { price: 0.012, heat: 6, panic: -3, followStrength: 4, regulation: 3, showmanship: 5, cooldown: 1 },
  情绪点火: { price: 0.028, heat: 16, panic: -2, followStrength: 14, regulation: 8, showmanship: 15, cooldown: 2 },
  资金注入: { price: 0.035, heat: 10, panic: -5, followStrength: 12, regulation: 10, showmanship: 12, cooldown: 2 },
  稳盘护航: { price: 0.008, heat: 3, panic: -14, followStrength: 3, regulation: 4, showmanship: 6, cooldown: 1 },
  利好放送: { price: 0.022, heat: 14, panic: -4, followStrength: 9, regulation: 6, showmanship: 18, cooldown: 2 },
  舆情反制: { price: 0.01, heat: 8, panic: -10, followStrength: 5, regulation: -3, showmanship: 10, cooldown: 2 },
  一键梭哈: { price: 0.055, heat: 24, panic: 8, followStrength: 22, regulation: 18, showmanship: 30, cooldown: 3 },
} as const;

export const SYSTEM_EVENT_TEMPLATES = [
  { title: '板块异动', description: '同题材突然被点燃，情绪资金开始做联动。', tone: 'positive' as const, price: 0.018, heat: 12, panic: -4, followStrength: 10, regulation: 2, showmanship: 8 },
  { title: '龙头涨停带动', description: '龙头上板，全场资金试图寻找最强补涨。', tone: 'legendary' as const, price: 0.026, heat: 20, panic: -6, followStrength: 18, regulation: 4, showmanship: 18 },
  { title: '大盘跳水', description: '指数急挫，短线情绪瞬间冰点。', tone: 'negative' as const, price: -0.03, heat: -8, panic: 18, followStrength: -12, regulation: 1, showmanship: 10 },
  { title: '监管关注', description: '异动上榜，资金开始担心问询函。', tone: 'warning' as const, price: -0.018, heat: -2, panic: 10, followStrength: -8, regulation: 22, showmanship: 14 },
  { title: '利空传闻', description: '市场流出小作文，抛压立刻加重。', tone: 'negative' as const, price: -0.024, heat: -5, panic: 16, followStrength: -10, regulation: 3, showmanship: 12 },
  { title: '盘后澄清', description: '澄清公告刷屏，情绪开始修复。', tone: 'positive' as const, price: 0.02, heat: 10, panic: -10, followStrength: 8, regulation: -2, showmanship: 12 },
  { title: '资金回流', description: '高辨识度个股获回流承接，封单再起。', tone: 'positive' as const, price: 0.024, heat: 14, panic: -8, followStrength: 13, regulation: 2, showmanship: 14 },
  { title: '尾盘偷袭', description: '神秘资金最后时刻急拉，节目效果拉满。', tone: 'legendary' as const, price: 0.032, heat: 18, panic: -3, followStrength: 16, regulation: 9, showmanship: 20 },
  { title: '炸板恐慌', description: '封单被砸，恐慌盘瞬间夺门而出。', tone: 'warning' as const, price: -0.034, heat: -6, panic: 24, followStrength: -15, regulation: 7, showmanship: 22 },
  { title: '地天反转', description: '从深水区被硬生生捞起，情绪全面反包。', tone: 'legendary' as const, price: 0.04, heat: 24, panic: -16, followStrength: 20, regulation: 10, showmanship: 26 },
  { title: '高开低走', description: '冲高后承接不足，分时一路回落。', tone: 'negative' as const, price: -0.022, heat: -4, panic: 14, followStrength: -11, regulation: 4, showmanship: 16 },
  { title: '回封成功', description: '分歧后重新回封，全场再度沸腾。', tone: 'legendary' as const, price: 0.028, heat: 17, panic: -9, followStrength: 15, regulation: 8, showmanship: 18 },
];

export const DEMO_SYMBOLS = ['000001', '300750', '600519'] as const;
