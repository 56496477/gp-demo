import { ActionSpec, EngineConfig, RetailProfile } from '@/lib/types';

export const STORAGE_KEYS = {
  saves: 'a-share-demon-king-saves',
  recents: 'a-share-demon-king-recents',
  tuning: 'a-share-demon-king-tuning',
};

export const INITIAL_CASH = 300000;
export const TOTAL_TURNS = 20;
export const PHASE_LENGTH = 4;

export const DEFAULT_ENGINE_CONFIG: EngineConfig = {
  volatility: 1,
  heatWeight: 0.018,
  panicWeight: 0.026,
  regulationPenalty: 0.03,
  followerWeight: 0.02,
  tailAmplifier: 1.45,
  eventImpactWeight: 1,
};

export const PHASES = ['集合竞价', '早盘发酵', '午间博弈', '尾盘决战', '收盘结算'] as const;

export const RETAIL_PROFILES: RetailProfile[] = [
  {
    key: '打板党',
    title: '打板党',
    description: '涨得越猛越上头，回撤时撤退也很快。',
    chaseBias: 0.9,
    dipBias: 0.15,
    holdBias: 0.22,
    smashBias: 0.55,
    noise: ['封单像墙一样硬！', '今天必须追龙头！', '这不板明天没机会了！'],
  },
  {
    key: '抄底党',
    title: '抄底党',
    description: '爱在恐慌时出手，但容易抄在半山腰。',
    chaseBias: 0.12,
    dipBias: 0.88,
    holdBias: 0.42,
    smashBias: 0.2,
    noise: ['跌这么多总该有人捞吧？', '我觉得这里就是黄金坑。', '再砸一点我就满仓了。'],
  },
  {
    key: '龙头信徒',
    title: '龙头信徒',
    description: '只认全场辨识度，热度越高越愿意锁仓。',
    chaseBias: 0.65,
    dipBias: 0.4,
    holdBias: 0.82,
    smashBias: 0.1,
    noise: ['真龙不会轻易倒下。', '龙头只看气质，不看分时。', '辨识度第一就是正义。'],
  },
  {
    key: '套牢盘',
    title: '套牢盘',
    description: '反弹就想跑，冲高容易砸出巨大抛压。',
    chaseBias: 0.05,
    dipBias: 0.25,
    holdBias: 0.18,
    smashBias: 0.92,
    noise: ['给我回本我就走。', '终于冲高，先卖为敬。', '别骗我了，我只想解套。'],
  },
];

export const ACTION_SPECS: ActionSpec[] = [
  {
    type: '试盘吸筹',
    label: '试盘吸筹',
    description: '小幅拉抬价格，测试承接和跟风盘。',
    cooldown: 1,
    deltas: { price: 0.011, heat: 6, panic: -3, follow: 7, regulation: 4, spectacle: 8, influence: 5, strength: 5 },
  },
  {
    type: '情绪点火',
    label: '情绪点火',
    description: '强行拉情绪，冲击全场热度第一。',
    cooldown: 2,
    danger: '监管值会明显抬升，分歧也会变大。',
    deltas: { price: 0.028, heat: 18, panic: -4, follow: 15, regulation: 12, spectacle: 20, influence: 8, strength: 10 },
  },
  {
    type: '资金注入',
    label: '资金注入',
    description: '追加现金，直接增强后续操作空间。',
    cooldown: 2,
    danger: '资金异常会抬高监管关注。',
    deltas: { price: 0.006, heat: 8, panic: -2, follow: 6, regulation: 9, spectacle: 12, influence: 4, strength: 3 },
  },
  {
    type: '稳盘护航',
    label: '稳盘护航',
    description: '对抗恐慌，适合分歧转一致时使用。',
    cooldown: 1,
    deltas: { price: 0.008, heat: 4, panic: -12, follow: 3, regulation: -4, spectacle: 7, influence: 3, strength: 6 },
  },
  {
    type: '利好放送',
    label: '利好放送',
    description: '释放利好消息，提升市场想象空间。',
    cooldown: 2,
    deltas: { price: 0.016, heat: 12, panic: -6, follow: 10, regulation: 6, spectacle: 16, influence: 7, strength: 8 },
  },
  {
    type: '舆情反制',
    label: '舆情反制',
    description: '压制利空传闻，修复散户情绪。',
    cooldown: 2,
    deltas: { price: 0.004, heat: 5, panic: -10, follow: 6, regulation: -2, spectacle: 10, influence: 5, strength: 4 },
  },
  {
    type: '一键梭哈',
    label: '一键梭哈',
    description: '孤注一掷，直接把节目效果拉满。',
    cooldown: 3,
    danger: '高收益高风险，监管和尾盘反噬都可能极强。',
    deltas: { price: 0.04, heat: 24, panic: 3, follow: 18, regulation: 18, spectacle: 28, influence: 12, strength: 14 },
  },
];

export const EVENT_TEMPLATES = [
  { title: '板块异动', description: '同题材个股突然异动，市场开始联想扩散。', tone: 'positive' as const, priceDelta: 0.012, heatDelta: 9, panicDelta: -3, followDelta: 8, regulationDelta: 2, spectacleDelta: 10, tags: ['板块联动'] },
  { title: '龙头涨停带动', description: '前排龙头封板，资金回流辨识度品种。', tone: 'positive' as const, priceDelta: 0.02, heatDelta: 14, panicDelta: -5, followDelta: 12, regulationDelta: 4, spectacleDelta: 14, tags: ['龙头效应'] },
  { title: '大盘跳水', description: '指数突发回落，短线情绪全面承压。', tone: 'negative' as const, priceDelta: -0.018, heatDelta: -6, panicDelta: 14, followDelta: -10, regulationDelta: 0, spectacleDelta: 12, tags: ['指数拖累'] },
  { title: '监管关注', description: '异常波动进入重点监控，资金明显收敛。', tone: 'warning' as const, priceDelta: -0.015, heatDelta: -2, panicDelta: 10, followDelta: -8, regulationDelta: 18, spectacleDelta: 16, tags: ['监管来了'] },
  { title: '利空传闻', description: '市场流出不利消息，承接开始松动。', tone: 'negative' as const, priceDelta: -0.014, heatDelta: -4, panicDelta: 12, followDelta: -7, regulationDelta: 3, spectacleDelta: 10, tags: ['传闻杀伤'] },
  { title: '盘后澄清', description: '不实消息被澄清，筹码情绪短暂回暖。', tone: 'positive' as const, priceDelta: 0.01, heatDelta: 6, panicDelta: -8, followDelta: 7, regulationDelta: -3, spectacleDelta: 8, tags: ['澄清修复'] },
  { title: '资金回流', description: '热点回流，分时承接骤然增强。', tone: 'positive' as const, priceDelta: 0.014, heatDelta: 11, panicDelta: -4, followDelta: 13, regulationDelta: 5, spectacleDelta: 12, tags: ['资金回流'] },
  { title: '尾盘偷袭', description: '神秘买盘尾盘发动突袭，分时快速上翘。', tone: 'positive' as const, priceDelta: 0.022, heatDelta: 16, panicDelta: -2, followDelta: 15, regulationDelta: 8, spectacleDelta: 22, tags: ['尾盘偷袭'] },
  { title: '炸板恐慌', description: '关键价位失守，短线资金争相出逃。', tone: 'negative' as const, priceDelta: -0.025, heatDelta: -10, panicDelta: 20, followDelta: -16, regulationDelta: 6, spectacleDelta: 18, tags: ['炸板了'] },
  { title: '地天反转', description: '绝望中出现超级回流，情绪从冰点瞬间翻多。', tone: 'positive' as const, priceDelta: 0.03, heatDelta: 20, panicDelta: -18, followDelta: 18, regulationDelta: 10, spectacleDelta: 26, tags: ['地天反转'] },
  { title: '高开低走', description: '开盘气势很足，但跟风承接明显不足。', tone: 'warning' as const, priceDelta: -0.012, heatDelta: -5, panicDelta: 9, followDelta: -6, regulationDelta: 4, spectacleDelta: 10, tags: ['高开低走'] },
  { title: '回封成功', description: '分歧充分后再度封死，市场一致性陡增。', tone: 'positive' as const, priceDelta: 0.018, heatDelta: 13, panicDelta: -10, followDelta: 16, regulationDelta: 7, spectacleDelta: 20, tags: ['回封了'] },
];
