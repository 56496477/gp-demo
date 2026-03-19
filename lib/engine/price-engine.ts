import { DEFAULT_PLAYER_CASH, DEFAULT_TARGET_NET_WORTH, DEFAULT_MAX_TURNS, DEFAULT_TUNING, ENGINE_CONFIG } from '@/lib/config';
import { clamp, uid } from '@/lib/utils';
import { DeveloperTuning, GameEvent, GameMode, GameSession, PlayerActionType, RetailMood, StockQuote } from '@/lib/types';

const moodOrder: RetailMood[] = ['恐慌', '谨慎', '中性', 'FOMO'];

function shiftMood(current: RetailMood, direction: 1 | -1): RetailMood {
  const index = moodOrder.indexOf(current);
  return moodOrder[clamp(index + direction, 0, moodOrder.length - 1)];
}

export function createGameSession(quote: StockQuote, mode: GameMode): GameSession {
  const initialNetWorth = DEFAULT_PLAYER_CASH;
  return {
    id: uid('game'),
    symbol: quote.symbol,
    stockName: quote.name,
    mode,
    targetNetWorth: mode === 'target' ? DEFAULT_TARGET_NET_WORTH : undefined,
    startingPrice: quote.price,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    status: 'active',
    maxTurns: DEFAULT_MAX_TURNS,
    player: {
      cash: DEFAULT_PLAYER_CASH,
      position: 0,
      averageCost: 0,
      netWorth: initialNetWorth,
      influence: 48,
      injectionsUsed: 0,
      actionLockedTurns: 0,
    },
    market: {
      currentPrice: quote.price,
      heat: quote.volatilityLevel === '高' ? 62 : quote.volatilityLevel === '中' ? 48 : 34,
      regulatoryRisk: 10,
      retailMood: '中性',
      volatility: quote.volatilityLevel === '高' ? 72 : quote.volatilityLevel === '中' ? 48 : 30,
      turn: 1,
      eventImpact: 0,
    },
    history: [{ turn: 1, price: quote.price, netWorth: initialNetWorth, heat: 48, risk: 10 }],
    events: [{ id: uid('event'), turn: 1, title: '市场开局', description: `以 ${quote.symbol} 当前价格创建新局。`, tone: 'neutral', impact: 0, createdAt: new Date().toISOString() }],
    actions: [],
    maxDrawdown: 0,
    peakRisk: 10,
  };
}

export function getRandomEvent() {
  const item = ENGINE_CONFIG.eventTemplates[Math.floor(Math.random() * ENGINE_CONFIG.eventTemplates.length)];
  return { ...item };
}

export function applyPlayerAction(session: GameSession, type: PlayerActionType, value = 0): GameSession {
  const next = structuredClone(session);
  const price = next.market.currentPrice;
  const now = new Date().toISOString();
  if (next.player.actionLockedTurns > 0 && type !== 'endTurn') {
    next.events.unshift({ id: uid('event'), turn: next.market.turn, title: '行动被冻结', description: '监管处罚生效，本回合只能结束回合。', tone: 'warning', impact: -0.01, createdAt: now });
    return next;
  }

  switch (type) {
    case 'buy': {
      const amount = Math.max(0, Math.floor(value));
      const cost = amount * price;
      if (amount > 0 && cost <= next.player.cash) {
        const totalCost = next.player.averageCost * next.player.position + cost;
        next.player.position += amount;
        next.player.cash -= cost;
        next.player.averageCost = next.player.position === 0 ? 0 : totalCost / next.player.position;
        next.player.influence = clamp(next.player.influence + amount * 0.02);
        next.market.eventImpact += amount * ENGINE_CONFIG.buyImpactWeight;
      }
      break;
    }
    case 'sell': {
      const amount = Math.max(0, Math.floor(value));
      if (amount > 0 && amount <= next.player.position) {
        next.player.position -= amount;
        next.player.cash += amount * price;
        if (next.player.position === 0) next.player.averageCost = 0;
        next.market.eventImpact -= amount * ENGINE_CONFIG.sellImpactWeight;
      }
      break;
    }
    case 'injectFunds':
      next.player.cash += value || 20000;
      next.player.injectionsUsed += 1;
      next.market.regulatoryRisk = clamp(next.market.regulatoryRisk + ENGINE_CONFIG.injectFundsRisk);
      break;
    case 'boostHype':
      next.market.heat = clamp(next.market.heat + ENGINE_CONFIG.boostHypeHeat);
      next.market.regulatoryRisk = clamp(next.market.regulatoryRisk + ENGINE_CONFIG.boostHypeRisk);
      next.market.retailMood = shiftMood(next.market.retailMood, 1);
      break;
    case 'stabilize':
      next.market.heat = clamp(next.market.heat - ENGINE_CONFIG.stabilizeHeatDrop);
      next.market.regulatoryRisk = clamp(next.market.regulatoryRisk - ENGINE_CONFIG.stabilizeRiskDrop);
      next.market.eventImpact += ENGINE_CONFIG.stabilizeBonus;
      break;
    case 'bullishEvent': {
      const event = getRandomEvent();
      next.events.unshift({ id: uid('event'), turn: next.market.turn, title: `利好卡：${event.title}`, description: event.description, tone: 'positive', impact: ENGINE_CONFIG.bullishEventInfluence + Math.max(event.impact, 0), createdAt: now });
      next.market.eventImpact += ENGINE_CONFIG.bullishEventInfluence + Math.max(event.impact, 0);
      next.market.heat = clamp(next.market.heat + 8);
      next.market.retailMood = shiftMood(next.market.retailMood, 1);
      break;
    }
    case 'endTurn':
    case 'penalty':
      break;
  }

  next.actions.unshift({ type, value, createdAt: now, summary: `${type}${value ? `:${value}` : ''}` });
  next.player.netWorth = next.player.cash + next.player.position * next.market.currentPrice;
  next.updatedAt = now;
  return next;
}

export function resolveTurn(session: GameSession, tuning: DeveloperTuning = DEFAULT_TUNING): GameSession {
  const next = structuredClone(session);
  const market = next.market;
  const player = next.player;
  const previous = next.history.at(-1);
  const prev2 = next.history.at(-2);

  let sentimentDrift = ENGINE_CONFIG.moodBias[market.retailMood] * tuning.moodWeight;
  if (previous && prev2) {
    if (previous.price > prev2.price) sentimentDrift += 0.008;
    if (previous.price < prev2.price) sentimentDrift -= 0.008;
  }
  if (market.heat > 70) sentimentDrift += 0.01;
  if (market.regulatoryRisk > 68) sentimentDrift -= 0.015;

  const randomSwing = (Math.random() - 0.5) * ENGINE_CONFIG.baseRandomSwing * market.volatility * 0.01 * tuning.volatilityMultiplier;
  const heatEffect = (market.heat - 50) * ENGINE_CONFIG.heatImpactWeight;
  const riskPenalty = market.regulatoryRisk > ENGINE_CONFIG.riskCrashThreshold
    ? ENGINE_CONFIG.riskPenaltyBase * (market.regulatoryRisk - ENGINE_CONFIG.riskCrashThreshold) * 0.1 * tuning.riskPenaltyMultiplier
    : 0;

  const move = sentimentDrift + heatEffect + market.eventImpact - riskPenalty + randomSwing;
  market.currentPrice = Math.max(1, market.currentPrice * (1 + move));
  market.turn += 1;
  market.heat = clamp(market.heat * (1 - tuning.hypeDecay) + Math.random() * 4);
  market.regulatoryRisk = clamp(market.regulatoryRisk - 2 + Math.random() * 3);
  market.eventImpact *= 0.35;

  if (move > 0.03) market.retailMood = 'FOMO';
  else if (move > 0.005) market.retailMood = '中性';
  else if (move > -0.02) market.retailMood = '谨慎';
  else market.retailMood = '恐慌';

  if (market.regulatoryRisk > 85) {
    player.actionLockedTurns = ENGINE_CONFIG.penaltyLockTurns;
    market.heat = clamp(market.heat - ENGINE_CONFIG.penaltyHeatDrop);
    market.regulatoryRisk = clamp(market.regulatoryRisk + ENGINE_CONFIG.penaltyRiskSpike);
    market.retailMood = '恐慌';
    next.events.unshift({ id: uid('event'), turn: market.turn, title: '监管处罚', description: '异常行为触发处罚，行动冻结且市场情绪崩塌。', tone: 'warning', impact: -0.05, createdAt: new Date().toISOString() });
  } else {
    player.actionLockedTurns = Math.max(0, player.actionLockedTurns - 1);
  }

  if (Math.random() > 0.6) {
    const event = getRandomEvent();
    next.events.unshift({ id: uid('event'), turn: market.turn, title: event.title, description: event.description, tone: event.tone, impact: event.impact, createdAt: new Date().toISOString() });
    market.eventImpact += event.impact;
  }

  player.netWorth = player.cash + player.position * market.currentPrice;
  const peak = Math.max(...next.history.map((item) => item.netWorth), player.netWorth);
  next.maxDrawdown = Math.max(next.maxDrawdown, peak === 0 ? 0 : ((peak - player.netWorth) / peak) * 100);
  next.peakRisk = Math.max(next.peakRisk, market.regulatoryRisk);
  next.history.push({ turn: market.turn, price: market.currentPrice, netWorth: player.netWorth, heat: market.heat, risk: market.regulatoryRisk });
  next.updatedAt = new Date().toISOString();

  if (next.mode === 'target' && player.netWorth >= (next.targetNetWorth ?? DEFAULT_TARGET_NET_WORTH)) next.status = 'won';
  else if (market.turn >= next.maxTurns) next.status = next.mode === 'sandbox' ? 'lost' : player.netWorth >= (next.targetNetWorth ?? DEFAULT_TARGET_NET_WORTH) ? 'won' : 'lost';

  return next;
}
