'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/primitives';
import { GameSession } from '@/lib/types';
import { useGameStore } from '@/stores/game-store';

export function ActionPanel({ session }: { session: GameSession }) {
  const [amount, setAmount] = useState('10');
  const { performAction, endTurn } = useGameStore();
  const disabled = session.player.frozenTurns > 0 || session.isFinished;

  return (
    <div className="space-y-4">
      <Card>
        <h3 className="text-lg font-semibold">操作面板</h3>
        <p className="mt-1 text-sm text-muted">操作反馈会直接影响热度、风险与散户行为。</p>
        <div className="mt-4 space-y-3">
          <input value={amount} onChange={(e) => setAmount(e.target.value)} type="number" min="1" className="h-11 w-full rounded-xl border border-border bg-black/30 px-4" />
          <button disabled={disabled} onClick={() => performAction('买入', Number(amount))} className="w-full rounded-xl bg-neon px-4 py-3 font-semibold text-black disabled:opacity-40">买入</button>
          <button disabled={disabled} onClick={() => performAction('卖出', Number(amount))} className="w-full rounded-xl bg-white/5 px-4 py-3 font-semibold text-text disabled:opacity-40">卖出</button>
          <button disabled={disabled} onClick={() => performAction('注资')} className="w-full rounded-xl border border-danger/40 px-4 py-3 text-danger disabled:opacity-40">注入资金</button>
          <button disabled={disabled} onClick={() => performAction('提升热度')} className="w-full rounded-xl border border-gold/40 px-4 py-3 text-gold disabled:opacity-40">提升热度</button>
          <button disabled={disabled} onClick={() => performAction('稳定市场')} className="w-full rounded-xl border border-border px-4 py-3 disabled:opacity-40">稳定市场</button>
          <button disabled={disabled || session.player.bullishCards <= 0} onClick={() => performAction('使用利好卡')} className="w-full rounded-xl bg-gold px-4 py-3 font-semibold text-black disabled:opacity-40">使用利好卡（剩余 {session.player.bullishCards}）</button>
          <button onClick={() => endTurn()} className="w-full rounded-xl bg-danger px-4 py-3 font-semibold text-white">结束回合</button>
        </div>
      </Card>
      <DeveloperTuningPanel />
    </div>
  );
}

function DeveloperTuningPanel() {
  const { tuning, updateTuning } = useGameStore();
  return (
    <Card>
      <h3 className="text-lg font-semibold">开发者调参面板</h3>
      <div className="mt-4 space-y-4 text-sm">
        {[
          ['波动率', 'volatilityBase', tuning.volatilityBase, 0.5, 5, 0.1],
          ['风险惩罚', 'riskPenaltyWeight', tuning.riskPenaltyWeight, 0.2, 3, 0.1],
          ['热度衰减', 'heatDecay', tuning.heatDecay, 1, 15, 1],
          ['情绪影响权重', 'moodWeight', tuning.moodWeight, 0.2, 2.5, 0.1],
        ].map(([label, key, value, min, max, step]) => (
          <label key={String(key)} className="block">
            <div className="mb-2 flex items-center justify-between"><span>{label}</span><span className="text-neon">{Number(value).toFixed(1)}</span></div>
            <input type="range" min={Number(min)} max={Number(max)} step={Number(step)} value={Number(value)} onChange={(e) => updateTuning({ [key]: Number(e.target.value) })} className="w-full accent-neon" />
          </label>
        ))}
      </div>
    </Card>
  );
}
