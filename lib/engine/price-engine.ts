import { ACTION_SPECS, DEFAULT_ENGINE_CONFIG, EVENT_TEMPLATES, INITIAL_CASH, PHASES, RETAIL_PROFILES, TOTAL_TURNS } from '@/lib/config';
import { ActionType, EngineConfig, GameActionRecord, GameEvent, GameSession, PricePoint, QuoteSnapshot, StockQuote } from '@/lib/types';
import { clamp, getPhaseByTurn, getTimeLabel, moodLabel, uid } from '@/lib/utils';

const STARTING_BARRAGES = ['兄弟们今天干一票大的！', '这票有妖气，盯住分时！', '谁是全场最强情绪票？'];

function createEvent(phase: GameSession['marketState']['currentPhase'], template = EVENT_TEMPLATES[Math.floor(Math.random() * EVENT_TEMPLATES.length)]): GameEvent {
  return {
    id: uid('event'),
    title: template.title,
    description: template.description,
    tone: template.tone,
    createdAt: new Date().toISOString(),
    phase,
    priceDelta: template.priceDelta,
    heatDelta: template.heatDelta,
    panicDelta: template.panicDelta,
    followDelta: template.followDelta,
    regulationDelta: template.regulationDelta,
    spectacleDelta: template.spectacleDelta,
    tags: template.tags,
  };
}

function createHistoryPoint(snapshot: QuoteSnapshot, netWorth: number): PricePoint {
  return {
    tick: 1,
    phase: '集合竞价',
    timeLabel: snapshot.time,
    price: snapshot.price,
    heat: 42,
    panic: 24,
    followStrength: 38,
    regulation: 12,
    netWorth,
  };
}

export function createGameSession(quote: StockQuote, snapshot: QuoteSnapshot): GameSession {
  const now = new Date().toISOString();
  const netWorth = INITIAL_CASH;
  return {
    id: uid('session'),
    symbol: quote.symbol,
    name: quote.name,
    market: quote.market,
    exchange: quote.exchange,
    status: 'active',
    quoteSnapshot: snapshot,
    phaseOrder: [...PHASES],
    player: {
      cash: INITIAL_CASH,
      position: 0,
      averageCost: 0,
      netWorth,
      influence: 40,
      spectacle: 18,
      combo: 0,
      highestCombo: 0,
      actionCooldowns: {},
    },
    marketState: {
      currentPrice: snapshot.price,
      anchorPrice: snapshot.price,
      heat: 42,
      panic: 24,
      followStrength: 38,
      regulation: 12,
      strength: 35,
      retailMood: '观望',
      currentPhase: '集合竞价',
      currentTurn: 1,
      countdown: TOTAL_TURNS,
    },
    retailProfiles: RETAIL_PROFILES,
    actionHistory: [],
    events: [
      {
        id: uid('event'),
        title: '真实价格开局',
        description: `${quote.name} 以真实参考价 ${snapshot.price.toFixed(2)} 元开局，之后一切涨跌仅发生在游戏内。`,
        tone: 'neutral',
        createdAt: now,
        phase: '集合竞价',
        priceDelta: 0,
        heatDelta: 0,
        panicDelta: 0,
        followDelta: 0,
        regulationDelta: 0,
        spectacleDelta: 0,
        tags: ['真实开局价'],
      },
    ],
    barrage: STARTING_BARRAGES,
    history: [createHistoryPoint(snapshot, netWorth)],
    maxHeat: 42,
    maxRegulation: 12,
    maxDrawdown: 0,
    peakNetWorth: netWorth,
    createdAt: now,
    updatedAt: now,
  };
}

function updateCooldowns(session: GameSession) {
  for (const key of Object.keys(session.player.actionCooldowns) as ActionType[]) {
    session.player.actionCooldowns[key] = Math.max(0, (session.player.actionCooldowns[key] ?? 0) - 1);
  }
}

function addBarrage(session: GameSession, text: string) {
  session.barrage = [text, ...session.barrage].slice(0, 12);
}

function recalcPlayer(session: GameSession) {
  session.player.netWorth = session.player.cash + session.player.position * session.marketState.currentPrice;
  session.peakNetWorth = Math.max(session.peakNetWorth, session.player.netWorth);
  const drawdown = session.peakNetWorth === 0 ? 0 : ((session.peakNetWorth - session.player.netWorth) / session.peakNetWorth) * 100;
  session.maxDrawdown = Math.max(session.maxDrawdown, drawdown);
}

function settleIfNeeded(session: GameSession) {
  if (session.marketState.currentTurn < TOTAL_TURNS || session.status !== 'active') return;
  const returnRate = ((session.player.netWorth - INITIAL_CASH) / INITIAL_CASH) * 100;
  const title = session.maxRegulation > 90 ? '监管盯防型妖王' : returnRate > 30 ? '全场最强情绪票' : returnRate > 10 ? '回封大师' : returnRate > -5 ? '分歧承接王' : '天地板体验官';
  const keywords = [
    session.maxHeat > 85 ? '全场热度第一' : '热度拉扯',
    session.maxRegulation > 70 ? '监管来了' : '监管边缘试探',
    session.player.highestCombo >= 3 ? `连击${session.player.highestCombo}次` : '单点爆破',
    session.marketState.strength > 70 ? '回封了' : '炸板了',
  ];
  session.status = session.maxRegulation >= 100 ? 'busted' : 'settled';
  session.settlement = { returnRate, title, keywords };
}

export function canUseAction(session: GameSession, type: ActionType) {
  return (session.player.actionCooldowns[type] ?? 0) <= 0 && session.status === 'active';
}

export function applyAction(session: GameSession, type: ActionType): GameSession {
  const next = structuredClone(session);
  const spec = ACTION_SPECS.find((item) => item.type === type);
  if (!spec || !canUseAction(next, type)) return next;

  const price = next.marketState.currentPrice;
  const phase = next.marketState.currentPhase;
  const quantity = type === '一键梭哈' ? Math.floor(next.player.cash / price) : Math.max(100, Math.floor(next.player.cash * 0.08 / price / 100) * 100);

  if (type === '资金注入') {
    next.player.cash += 80000;
  } else {
    const cost = quantity * price;
    if (cost <= next.player.cash) {
      const totalCost = next.player.averageCost * next.player.position + cost;
      next.player.position += quantity;
      next.player.cash -= cost;
      next.player.averageCost = totalCost / Math.max(next.player.position, 1);
    }
  }

  next.marketState.currentPrice = Number((price * (1 + spec.deltas.price)).toFixed(2));
  next.marketState.heat = clamp(next.marketState.heat + spec.deltas.heat);
  next.marketState.panic = clamp(next.marketState.panic + spec.deltas.panic);
  next.marketState.followStrength = clamp(next.marketState.followStrength + spec.deltas.follow);
  next.marketState.regulation = clamp(next.marketState.regulation + spec.deltas.regulation);
  next.marketState.strength = clamp(next.marketState.strength + spec.deltas.strength);
  next.player.spectacle = clamp(next.player.spectacle + spec.deltas.spectacle);
  next.player.influence = clamp(next.player.influence + spec.deltas.influence);
  next.player.combo += 1;
  next.player.highestCombo = Math.max(next.player.highestCombo, next.player.combo);
  next.player.actionCooldowns[type] = spec.cooldown + 1;

  const record: GameActionRecord = {
    id: uid('action'),
    type,
    createdAt: new Date().toISOString(),
    phase,
    summary: `${type}发动，节目效果 +${spec.deltas.spectacle}`,
  };
  next.actionHistory = [record, ...next.actionHistory].slice(0, 20);
  addBarrage(next, `${type}！现在就看市场给不给溢价了！`);
  next.events = [
    {
      id: uid('event'),
      title: type,
      description: `${spec.description}${spec.danger ? ` 风险提示：${spec.danger}` : ''}`,
      tone: (spec.deltas.regulation >= 10 ? 'warning' : 'positive') as const,
      createdAt: new Date().toISOString(),
      phase,
      priceDelta: spec.deltas.price,
      heatDelta: spec.deltas.heat,
      panicDelta: spec.deltas.panic,
      followDelta: spec.deltas.follow,
      regulationDelta: spec.deltas.regulation,
      spectacleDelta: spec.deltas.spectacle,
      tags: next.player.combo >= 3 ? ['连击触发'] : undefined,
    },
    ...next.events,
  ].slice(0, 40);
  recalcPlayer(next);
  next.maxHeat = Math.max(next.maxHeat, next.marketState.heat);
  next.maxRegulation = Math.max(next.maxRegulation, next.marketState.regulation);
  next.updatedAt = new Date().toISOString();
  return next;
}

function retailReaction(session: GameSession) {
  const score = session.marketState.heat - session.marketState.panic + session.marketState.followStrength * 0.6 - session.marketState.regulation * 0.4;
  const lines = session.retailProfiles.map((profile) => {
    const risingBias = score > 35 ? profile.chaseBias : profile.dipBias;
    const smashRisk = session.marketState.panic > 65 ? profile.smashBias : 0.1;
    if (smashRisk > 0.65) return profile.noise[2] ?? profile.noise[0];
    if (risingBias > 0.7) return profile.noise[0];
    if (profile.holdBias > 0.7 && session.marketState.heat > 70) return profile.noise[1];
    return profile.noise[Math.floor(Math.random() * profile.noise.length)];
  });
  session.barrage = [...lines, ...session.barrage].slice(0, 16);
}

export function advanceTurn(session: GameSession, tuning: EngineConfig = DEFAULT_ENGINE_CONFIG): GameSession {
  const next = structuredClone(session);
  if (next.status !== 'active') return next;

  updateCooldowns(next);
  const turn = Math.min(next.marketState.currentTurn + 1, TOTAL_TURNS);
  const phase = getPhaseByTurn(turn);
  const tailFactor = phase === '尾盘决战' ? tuning.tailAmplifier : 1;
  const momentum = (next.marketState.heat - 50) * tuning.heatWeight + next.marketState.followStrength * tuning.followerWeight * 0.01;
  const fear = next.marketState.panic * tuning.panicWeight * 0.01 + Math.max(0, next.marketState.regulation - 60) * tuning.regulationPenalty * 0.01;
  const strengthBoost = next.marketState.strength * 0.0008;
  const noise = (Math.random() - 0.5) * 0.035 * tuning.volatility;
  const move = (momentum - fear + strengthBoost + noise) * tailFactor;

  next.marketState.currentPrice = Number(Math.max(1, next.marketState.currentPrice * (1 + move)).toFixed(2));
  next.marketState.currentTurn = turn;
  next.marketState.currentPhase = phase;
  next.marketState.countdown = TOTAL_TURNS - turn;
  next.marketState.heat = clamp(next.marketState.heat - 2 + Math.random() * 4);
  next.marketState.followStrength = clamp(next.marketState.followStrength + (move > 0 ? 4 : -5));
  next.marketState.panic = clamp(next.marketState.panic + (move < 0 ? 9 : -6) + (next.marketState.regulation > 70 ? 5 : 0));
  next.marketState.regulation = clamp(next.marketState.regulation + (next.marketState.heat > 80 ? 4 : -1) + (phase === '尾盘决战' ? 2 : 0));
  next.marketState.strength = clamp(next.marketState.strength + (move > 0 ? 5 : -7));
  next.marketState.retailMood = moodLabel(next.marketState.heat - next.marketState.panic * 0.4 + next.marketState.followStrength * 0.2);

  if (Math.random() > 0.42) {
    const event = createEvent(phase);
    next.marketState.currentPrice = Number(Math.max(1, next.marketState.currentPrice * (1 + event.priceDelta * tuning.eventImpactWeight)).toFixed(2));
    next.marketState.heat = clamp(next.marketState.heat + event.heatDelta);
    next.marketState.panic = clamp(next.marketState.panic + event.panicDelta);
    next.marketState.followStrength = clamp(next.marketState.followStrength + event.followDelta);
    next.marketState.regulation = clamp(next.marketState.regulation + event.regulationDelta);
    next.player.spectacle = clamp(next.player.spectacle + event.spectacleDelta);
    next.events = [event, ...next.events].slice(0, 40);
    addBarrage(next, event.tags?.[0] ?? event.title);
  }

  if (next.marketState.regulation > 88) {
    next.marketState.currentPrice = Number((next.marketState.currentPrice * 0.955).toFixed(2));
    next.marketState.panic = clamp(next.marketState.panic + 12);
    next.player.combo = 0;
    addBarrage(next, '监管来了！快看会不会直接炸板！');
  }

  retailReaction(next);
  recalcPlayer(next);
  next.maxHeat = Math.max(next.maxHeat, next.marketState.heat);
  next.maxRegulation = Math.max(next.maxRegulation, next.marketState.regulation);
  next.history = [...next.history, {
    tick: turn,
    phase,
    timeLabel: getTimeLabel(turn),
    price: next.marketState.currentPrice,
    heat: next.marketState.heat,
    panic: next.marketState.panic,
    followStrength: next.marketState.followStrength,
    regulation: next.marketState.regulation,
    netWorth: next.player.netWorth,
  }];
  next.updatedAt = new Date().toISOString();
  settleIfNeeded(next);
  return next;
}
