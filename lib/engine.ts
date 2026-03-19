import { EVENT_TEMPLATES, GAME_CONFIG } from '@/lib/config';
import { clamp } from '@/lib/utils';
import { EngineTuning, GameEvent, GameSession, PlayerAction, RetailMood } from '@/lib/types';

const moodSequence: RetailMood[] = ['恐慌', '谨慎', '中性', 'FOMO'];

function randomItem<T>(list: T[]) {
  return list[Math.floor(Math.random() * list.length)];
}

function createEvent(turn: number, type: GameEvent['type'], impact: number, title: string, description: string): GameEvent {
  return { id: crypto.randomUUID(), turn, type, impact, title, description, createdAt: new Date().toISOString() };
}

export function deriveMood(session: GameSession): RetailMood {
  const { trendStreak, heat, regulatoryRisk } = session.market;
  if (regulatoryRisk > 78) return '恐慌';
  if (trendStreak >= 2 && heat > 65) return 'FOMO';
  if (trendStreak <= -2) return '恐慌';
  if (heat > 52) return '中性';
  return '谨慎';
}

export function applyPlayerAction(session: GameSession, action: PlayerAction, amount?: number) {
  const next = structuredClone(session);
  next.lastAction = action;
  const price = next.market.currentPrice;

  if (action === '买入' && amount && amount > 0) {
    const cost = amount * price;
    if (cost <= next.player.cash) {
      const totalCost = next.player.avgCost * next.player.holdings + cost;
      next.player.holdings += amount;
      next.player.cash -= cost;
      next.player.avgCost = next.player.holdings ? totalCost / next.player.holdings : 0;
      next.events.unshift(createEvent(next.turn, 'player', amount * 0.2, '玩家买入', `买入 ${amount} 股，增强市场信心。`));
    }
  }

  if (action === '卖出' && amount && amount > 0) {
    const sellAmount = Math.min(amount, next.player.holdings);
    next.player.holdings -= sellAmount;
    next.player.cash += sellAmount * price;
    if (next.player.holdings === 0) next.player.avgCost = 0;
    next.events.unshift(createEvent(next.turn, 'player', -sellAmount * 0.18, '玩家卖出', `卖出 ${sellAmount} 股，市场开始揣测出货。`));
  }

  if (action === '注资') {
    next.player.cash += GAME_CONFIG.actionEffects.injectCash;
    next.player.capitalInjectionCount += 1;
    next.market.regulatoryRisk = clamp(next.market.regulatoryRisk + GAME_CONFIG.actionEffects.injectRisk, 0, 100);
    next.events.unshift(createEvent(next.turn, 'risk', 0, '影子资金入场', '虚拟资金涌入账户，监管探针被触发。'));
  }

  if (action === '提升热度') {
    next.market.heat = clamp(next.market.heat + GAME_CONFIG.actionEffects.hypeHeat, 0, 100);
    next.market.regulatoryRisk = clamp(next.market.regulatoryRisk + GAME_CONFIG.actionEffects.hypeRisk, 0, 100);
    next.events.unshift(createEvent(next.turn, 'market', 1.5, '话题热度攀升', '短线讨论度飙升，散户更容易追涨。'));
  }

  if (action === '稳定市场') {
    next.market.heat = clamp(next.market.heat + GAME_CONFIG.actionEffects.stabilizeHeat, 0, 100);
    next.market.volatility = clamp(next.market.volatility + GAME_CONFIG.actionEffects.stabilizeVolatility, 0.6, 3.2);
    next.market.regulatoryRisk = clamp(next.market.regulatoryRisk + GAME_CONFIG.actionEffects.stabilizeRisk, 0, 100);
    next.events.unshift(createEvent(next.turn, 'market', -0.8, '护盘信号', '波动被主动压制，市场暂时稳定。'));
  }

  if (action === '使用利好卡' && next.player.bullishCards > 0) {
    next.player.bullishCards -= 1;
    next.events.unshift(createEvent(next.turn, 'market', GAME_CONFIG.actionEffects.bullishEventImpact, ...randomItem(EVENT_TEMPLATES.positive as unknown as [string, string][])));
  }

  return next;
}

export function resolveTurn(session: GameSession, tuning: EngineTuning) {
  const next = structuredClone(session);
  next.turn += 1;
  next.updatedAt = new Date().toISOString();

  const eventImpact = next.events.slice(0, 3).reduce((sum, item) => sum + item.impact, 0);
  const mood = deriveMood(next);
  next.market.mood = mood;

  const moodImpact = GAME_CONFIG.retailMoodDelta[mood] * tuning.moodWeight;
  const heatImpact = ((next.market.heat - 50) / 50) * 1.6;
  const holdingImpact = (next.player.holdings * next.market.currentPrice) / Math.max(next.player.netWorth, 1) * 0.8;
  const riskPenalty = (next.market.regulatoryRisk / 100) * tuning.riskPenaltyWeight;
  const randomSwing = (Math.random() - 0.5) * tuning.volatilityBase * next.market.volatility;
  const deltaPercent = moodImpact + heatImpact + holdingImpact + eventImpact - riskPenalty + randomSwing;

  const prevPrice = next.market.currentPrice;
  const newPrice = clamp(prevPrice * (1 + deltaPercent / 100), 1, prevPrice * 1.35 + 12);
  next.market.currentPrice = Number(newPrice.toFixed(2));
  next.market.referencePrice ||= prevPrice;
  next.market.heat = clamp(next.market.heat - tuning.heatDecay + Math.max(0, deltaPercent), 0, 100);
  next.market.regulatoryRisk = clamp(next.market.regulatoryRisk + Math.max(0, holdingImpact * 4) - 2, 0, 100);
  next.market.trendStreak = newPrice > prevPrice ? Math.max(1, next.market.trendStreak + 1) : newPrice < prevPrice ? Math.min(-1, next.market.trendStreak - 1) : 0;

  if (next.market.regulatoryRisk >= 85) {
    next.player.frozenTurns = 1;
    next.market.heat = clamp(next.market.heat - 15, 0, 100);
    next.events.unshift(createEvent(next.turn, 'risk', -2.8, ...randomItem(EVENT_TEMPLATES.negative as unknown as [string, string][])));
  }

  next.player.netWorth = Number((next.player.cash + next.player.holdings * next.market.currentPrice).toFixed(2));
  next.peakNetWorth = Math.max(next.peakNetWorth, next.player.netWorth);
  next.maxDrawdown = Math.max(next.maxDrawdown, (next.peakNetWorth - next.player.netWorth) / next.peakNetWorth);
  next.riskPeak = Math.max(next.riskPeak, next.market.regulatoryRisk);
  next.history.push({ turn: next.turn, price: next.market.currentPrice, heat: next.market.heat, risk: next.market.regulatoryRisk });

  if (next.mode === 'target' && next.turn >= (next.maxTurns ?? 0)) next.isFinished = true;
  if (next.mode === 'target' && next.player.netWorth >= (next.targetNetWorth ?? Infinity)) next.isFinished = true;
  if (next.mode === 'sandbox' && next.turn >= (next.maxTurns ?? 30)) next.isFinished = true;

  const moodIndex = moodSequence.indexOf(next.market.mood);
  next.player.influence = clamp(next.player.influence + (moodIndex - 1) * 1.5 - riskPenalty, 0, 100);

  return next;
}
