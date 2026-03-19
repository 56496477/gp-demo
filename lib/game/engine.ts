import { ACTION_DEFINITIONS, DEFAULT_CONFIG, GAME_STAGES, RETAIL_ARCHETYPES, SYSTEM_EVENT_TEMPLATES } from '@/lib/config';
import { clamp, formatDateTime, toFixed2, uid } from '@/lib/utils';
import { ActionType, EngineTuningConfig, GameEvent, GameSession, QuoteSnapshot, RetailMood } from '@/lib/types';

const moodByHeat = (heat: number, panic: number): RetailMood => {
  if (panic > 72) return '极度恐慌';
  if (heat > 78 && panic < 28) return '一致看多';
  if (heat > 58) return '亢奋追涨';
  return '观望';
};

export function createSession(snapshot: QuoteSnapshot): GameSession {
  return {
    id: uid('session'),
    quote: snapshot,
    stageIndex: 0,
    startedAt: new Date().toISOString(),
    status: 'active',
    player: {
      cash: DEFAULT_CONFIG.baseCash,
      position: 0,
      averageCost: snapshot.price,
      netWorth: DEFAULT_CONFIG.baseCash,
      influence: 38,
      showmanship: 0,
      combo: 0,
      maxCombo: 0,
    },
    market: {
      currentPrice: snapshot.price,
      heat: 42,
      panic: 26,
      followStrength: 34,
      regulation: 18,
      strength: 22,
      mood: '观望',
      currentStage: GAME_STAGES[0],
      currentTurn: 1,
      highestHeat: 42,
      highestRegulation: 18,
      lowestDrawdown: 0,
    },
    retailProfiles: RETAIL_ARCHETYPES,
    history: [
      {
        tick: 0,
        phase: GAME_STAGES[0],
        label: '开局',
        price: snapshot.price,
        heat: 42,
        panic: 26,
        followStrength: 34,
        netWorth: DEFAULT_CONFIG.baseCash,
      },
    ],
    events: [
      {
        id: uid('event'),
        type: 'system',
        title: '真实开局锚定完成',
        description: `${snapshot.name}（${snapshot.symbol}）以真实价格 ${snapshot.price} 元开局，时间 ${snapshot.time}。`,
        tone: 'neutral',
        stage: GAME_STAGES[0],
        turn: 1,
        createdAt: new Date().toISOString(),
        effects: { price: 0 },
      },
    ],
    barrage: ['今天，选一只A股，开一局。', '目标：冲成全场最强情绪票。'],
    actionCooldowns: {},
  };
}

function computeRetailImpulse(session: GameSession) {
  const { heat, panic, followStrength, strength } = session.market;
  return session.retailProfiles.reduce(
    (sum, profile) =>
      sum +
      profile.chaseBias * heat * 0.003 +
      profile.dipBias * Math.max(0, 50 - panic) * 0.002 +
      profile.holdBias * strength * 0.0015 -
      profile.smashBias * panic * 0.0022,
    0
  ) +
    followStrength * 0.004;
}

function settlePlayer(session: GameSession) {
  session.player.netWorth = toFixed2(session.player.cash + session.player.position * session.market.currentPrice);
  const drawdown = ((session.player.netWorth - DEFAULT_CONFIG.baseCash) / DEFAULT_CONFIG.baseCash) * 100;
  session.market.lowestDrawdown = Math.min(session.market.lowestDrawdown, drawdown);
}

function applyEvent(session: GameSession, event: GameEvent, tuning: EngineTuningConfig) {
  const closeFactor = session.market.currentStage === '尾盘决战' ? tuning.closeAmplifier : 1;
  session.market.currentPrice = toFixed2(
    session.market.currentPrice * (1 + ((event.effects.price ?? 0) * tuning.eventShockWeight * closeFactor))
  );
  session.market.heat = clamp(session.market.heat + (event.effects.heat ?? 0));
  session.market.panic = clamp(session.market.panic + (event.effects.panic ?? 0));
  session.market.followStrength = clamp(session.market.followStrength + (event.effects.followStrength ?? 0));
  session.market.regulation = clamp(session.market.regulation + (event.effects.regulation ?? 0));
  session.player.showmanship = clamp(session.player.showmanship + (event.effects.showmanship ?? 0));
}

export function performAction(session: GameSession, action: ActionType, tuning: EngineTuningConfig = DEFAULT_CONFIG) {
  const definition = ACTION_DEFINITIONS[action];
  const now = new Date().toISOString();
  const actionEvent: GameEvent = {
    id: uid('action'),
    type: 'action',
    title: action,
    description: `${action}发动，全场盯着你的下一步。`,
    tone: action === '一键梭哈' ? 'legendary' : 'positive',
    stage: session.market.currentStage,
    turn: session.market.currentTurn,
    createdAt: now,
    effects: definition,
  };

  if (action === '一键梭哈') {
    const lots = Math.floor(session.player.cash / session.market.currentPrice);
    session.player.position += lots;
    session.player.cash = toFixed2(session.player.cash - lots * session.market.currentPrice);
    session.player.averageCost = session.market.currentPrice;
  } else if (action === '试盘吸筹' || action === '资金注入') {
    const budget = action === '试盘吸筹' ? session.player.cash * 0.12 : session.player.cash * 0.2;
    const lots = Math.max(1, Math.floor(budget / session.market.currentPrice));
    const cost = lots * session.market.currentPrice;
    session.player.position += lots;
    session.player.cash = toFixed2(Math.max(0, session.player.cash - cost));
    session.player.averageCost = toFixed2((session.player.averageCost + session.market.currentPrice) / 2);
  }

  applyEvent(session, actionEvent, tuning);
  session.player.influence = clamp(session.player.influence + definition.followStrength * 0.3);
  session.player.combo += 1;
  session.player.maxCombo = Math.max(session.player.maxCombo, session.player.combo);
  session.actionCooldowns[action] = definition.cooldown;
  session.events.unshift(actionEvent);
  session.barrage.unshift(getImmediateHeadline(actionEvent.title));

  return tickSession(session, tuning, `${action}后市场继续演绎`);
}

function getImmediateHeadline(title: string) {
  if (title === '情绪点火') return '全场热度第一！';
  if (title === '一键梭哈') return '梭哈上车，镜头拉满！';
  if (title === '稳盘护航') return '盘口稳住了，别慌！';
  return `${title}触发，场内资金正在响应。`;
}

export function tickSession(session: GameSession, tuning: EngineTuningConfig = DEFAULT_CONFIG, reason = '自然演化') {
  const retailImpulse = computeRetailImpulse(session);
  const stageFactor = session.market.currentStage === '尾盘决战' ? tuning.closeAmplifier : 1;
  const regulationBacklash = Math.max(0, session.market.regulation - 68) * tuning.regulationPenalty * 0.0012;
  const move =
    ((Math.random() - 0.48) * 0.03 * tuning.volatility +
      session.market.heat * tuning.heatWeight * 0.0008 +
      retailImpulse * tuning.followWeight * 0.0007 -
      session.market.panic * tuning.panicWeight * 0.0009 -
      regulationBacklash) *
    stageFactor;

  session.market.currentPrice = toFixed2(Math.max(0.5, session.market.currentPrice * (1 + move)));
  session.market.heat = clamp(session.market.heat + Math.round(move * 220) - 1);
  session.market.panic = clamp(session.market.panic + Math.round(-move * 180) + (session.market.regulation > 75 ? 6 : 0));
  session.market.followStrength = clamp(session.market.followStrength + Math.round(move * 160));
  session.market.strength = clamp(session.market.strength + Math.round(move * 180) + (session.market.heat > 72 ? 4 : 0));
  session.market.mood = moodByHeat(session.market.heat, session.market.panic);
  session.market.highestHeat = Math.max(session.market.highestHeat, session.market.heat);
  session.market.highestRegulation = Math.max(session.market.highestRegulation, session.market.regulation);

  session.retailProfiles.forEach((profile) => {
    if (Math.random() > 0.72) {
      session.barrage.unshift(`${profile.type}：${profile.slogan}`);
    }
  });

  if (Math.random() > 0.62) {
    const template = SYSTEM_EVENT_TEMPLATES[Math.floor(Math.random() * SYSTEM_EVENT_TEMPLATES.length)];
    const randomEvent: GameEvent = {
      id: uid('sys'),
      type: template.tone === 'warning' ? 'warning' : 'system',
      title: template.title,
      description: template.description,
      tone: template.tone,
      stage: session.market.currentStage,
      turn: session.market.currentTurn,
      createdAt: new Date().toISOString(),
      effects: {
        price: template.price,
        heat: template.heat,
        panic: template.panic,
        followStrength: template.followStrength,
        regulation: template.regulation,
        showmanship: template.showmanship,
      },
    };
    applyEvent(session, randomEvent, tuning);
    session.events.unshift(randomEvent);
    session.barrage.unshift(randomEvent.title === '炸板恐慌' ? '炸板了！' : randomEvent.title === '回封成功' ? '回封了！' : randomEvent.title === '监管关注' ? '监管来了！' : `${randomEvent.title}！`);
  }

  Object.keys(session.actionCooldowns).forEach((key) => {
    const action = key as ActionType;
    session.actionCooldowns[action] = Math.max(0, (session.actionCooldowns[action] ?? 0) - 1);
  });

  settlePlayer(session);
  session.history.push({
    tick: session.history.length,
    phase: session.market.currentStage,
    label: `T${session.market.currentTurn}`,
    price: session.market.currentPrice,
    heat: session.market.heat,
    panic: session.market.panic,
    followStrength: session.market.followStrength,
    netWorth: session.player.netWorth,
  });

  session.events.unshift({
    id: uid('flow'),
    type: 'retail',
    title: reason,
    description: `${session.market.mood}持续发酵，价格来到 ${session.market.currentPrice}。`,
    tone: 'neutral',
    stage: session.market.currentStage,
    turn: session.market.currentTurn,
    createdAt: new Date().toISOString(),
    effects: { price: move },
  });

  session.market.currentTurn += 1;
  const nextStageIndex = Math.min(Math.floor((session.market.currentTurn - 1) / 4), GAME_STAGES.length - 1);
  session.stageIndex = nextStageIndex;
  session.market.currentStage = GAME_STAGES[nextStageIndex];

  if (session.market.regulation > 92) {
    session.barrage.unshift('监管值爆表，反噬开始！');
    session.player.combo = 0;
  }

  if (session.market.currentTurn > DEFAULT_CONFIG.maxTurns || session.market.currentStage === '收盘结算') {
    session.status = 'settled';
    session.endedAt = new Date().toISOString();
    const returnRate = ((session.player.netWorth - DEFAULT_CONFIG.baseCash) / DEFAULT_CONFIG.baseCash) * 100;
    session.settlement = {
      returnRate: toFixed2(returnRate),
      highestHeat: session.market.highestHeat,
      highestRegulation: session.market.highestRegulation,
      maxDrawdown: toFixed2(session.market.lowestDrawdown),
      title: getSettlementTitle(session),
      tags: getSettlementTags(session),
    };
  }

  return session;
}

export function buildSnapshotFromQuote(quote: { symbol: string; name: string; market: QuoteSnapshot['market']; exchange: QuoteSnapshot['exchange']; price: number; updatedAt: string; }) {
  const { date, time } = formatDateTime(quote.updatedAt);
  return {
    price: quote.price,
    date,
    time,
    symbol: quote.symbol,
    name: quote.name,
    market: quote.market,
    exchange: quote.exchange,
  } as QuoteSnapshot;
}

function getSettlementTitle(session: GameSession) {
  if ((session.settlement?.returnRate ?? ((session.player.netWorth - DEFAULT_CONFIG.baseCash) / DEFAULT_CONFIG.baseCash) * 100) > 35) return '妖王缔造者';
  if (session.market.highestHeat > 88) return '全场热度第一';
  if (session.market.highestRegulation > 88) return '监管焦点票';
  return '情绪操盘新秀';
}

function getSettlementTags(session: GameSession) {
  const tags = [session.market.highestHeat > 80 ? '全场热度第一' : '情绪穿越', session.player.maxCombo > 3 ? `连击x${session.player.maxCombo}` : '稳扎稳打'];
  if (session.market.highestRegulation > 80) tags.push('监管来了');
  if (session.market.currentPrice > session.quote.price * 1.18) tags.push('地天反转');
  if (session.player.showmanship > 80) tags.push('节目效果爆炸');
  return tags;
}
