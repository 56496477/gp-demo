'use client';

import { useMemo, useState } from 'react';
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { formatCurrency } from '@/lib/utils';
import { useGameStore } from '@/lib/store/game-store';

const moodTone: Record<string, string> = {
  '恐慌': 'border-danger text-danger',
  '谨慎': 'border-gold text-gold',
  '中性': 'border-accent text-accent',
  'FOMO': 'border-primary text-primary',
};

export function GameDashboard() {
  const [qty, setQty] = useState('100');
  const game = useGameStore((state) => state.currentGame);
  const performAction = useGameStore((state) => state.performAction);
  const endTurn = useGameStore((state) => state.endTurn);
  const updateTuning = useGameStore((state) => state.updateTuning);
  const tuning = useGameStore((state) => state.tuning);

  const pnl = useMemo(() => !game ? 0 : game.player.netWorth - 100000, [game]);
  if (!game) return null;

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <Badge>{game.symbol}</Badge>
          <span className="text-xl font-semibold">{formatCurrency(game.market.currentPrice)}</span>
          <Badge className={pnl >= 0 ? 'border-primary text-primary' : 'border-danger text-danger'}>净值 {formatCurrency(game.player.netWorth)}</Badge>
          <Badge className="border-gold text-gold">模式：{game.mode === 'sandbox' ? '沙盒' : '目标净值'}</Badge>
          <Badge className={moodTone[game.market.retailMood]}>{game.market.retailMood}</Badge>
        </div>
      </Card>

      <div className="grid gap-4 xl:grid-cols-[280px_1fr_320px]">
        <div className="space-y-4">
          <Card className="p-4">
            <h3 className="mb-3 text-sm font-semibold text-muted">股票基础信息</h3>
            <div className="space-y-2 text-sm">
              <p>{game.stockName}</p>
              <p>回合 {game.market.turn} / {game.maxTurns}</p>
              <p>开局参考价：{formatCurrency(game.startingPrice)}</p>
              {game.targetNetWorth ? <p>目标净值：{formatCurrency(game.targetNetWorth)}</p> : null}
            </div>
          </Card>
          <Card className="p-4">
            <h3 className="mb-3 text-sm font-semibold text-muted">玩家账户</h3>
            <div className="grid gap-3 text-sm">
              <Metric label="现金" value={formatCurrency(game.player.cash)} />
              <Metric label="持仓" value={`${game.player.position} 股`} />
              <Metric label="平均成本" value={formatCurrency(game.player.averageCost)} />
              <Metric label="玩家净值" value={formatCurrency(game.player.netWorth)} strong />
              <Metric label="影响力" value={`${game.player.influence.toFixed(0)} / 100`} />
              <Metric label="注资次数" value={`${game.player.injectionsUsed}`} />
            </div>
            <div className="mt-4 space-y-3">
              <div><div className="mb-1 flex justify-between text-xs text-muted"><span>监管风险</span><span>{game.market.regulatoryRisk.toFixed(0)}%</span></div><Progress value={game.market.regulatoryRisk} indicatorClassName="bg-danger" /></div>
              <div><div className="mb-1 flex justify-between text-xs text-muted"><span>市场热度</span><span>{game.market.heat.toFixed(0)}%</span></div><Progress value={game.market.heat} indicatorClassName="bg-primary" /></div>
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="p-4">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">市场主图表</h3>
                <p className="text-sm text-muted">价格、净值、热度与风险随回合变化</p>
              </div>
              <Badge className="border-accent text-accent">图表焦点区域</Badge>
            </div>
            <div className="h-[420px] w-full">
              <ResponsiveContainer>
                <LineChart data={game.history}>
                  <XAxis dataKey="turn" stroke="#8aa0bf" />
                  <YAxis yAxisId="left" stroke="#8aa0bf" />
                  <YAxis yAxisId="right" orientation="right" stroke="#8aa0bf" />
                  <Tooltip contentStyle={{ background: '#08111d', border: '1px solid #1c2940' }} />
                  <Line yAxisId="left" type="monotone" dataKey="price" stroke="#32ff87" strokeWidth={2.5} dot={false} />
                  <Line yAxisId="left" type="monotone" dataKey="netWorth" stroke="#f9c74f" strokeWidth={2} dot={false} />
                  <Line yAxisId="right" type="monotone" dataKey="heat" stroke="#11d3ff" strokeWidth={1.5} dot={false} />
                  <Line yAxisId="right" type="monotone" dataKey="risk" stroke="#ff5d73" strokeWidth={1.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
          <Card className="p-4">
            <h3 className="mb-3 text-sm font-semibold text-muted">最近事件流</h3>
            <div className="max-h-[280px] space-y-3 overflow-auto pr-2">
              {game.events.slice(0, 8).map((event) => (
                <div key={event.id} className="rounded-xl border border-border bg-background/70 p-3">
                  <div className="mb-1 flex items-center justify-between text-sm"><strong>{event.title}</strong><span className="text-muted">T{event.turn}</span></div>
                  <p className="text-sm text-muted">{event.description}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="p-4">
            <h3 className="mb-3 text-sm font-semibold text-muted">行动面板</h3>
            <div className="space-y-3">
              <Input type="number" value={qty} onChange={(e) => setQty(e.target.value)} placeholder="输入股数或金额" />
              <div className="grid grid-cols-2 gap-2">
                <Button onClick={() => performAction('buy', Number(qty))} disabled={game.player.actionLockedTurns > 0}>买入</Button>
                <Button onClick={() => performAction('sell', Number(qty))} disabled={game.player.actionLockedTurns > 0}>卖出</Button>
                <Button onClick={() => performAction('injectFunds', Number(qty) || 20000)} disabled={game.player.actionLockedTurns > 0}>注入资金</Button>
                <Button onClick={() => performAction('boostHype')} disabled={game.player.actionLockedTurns > 0}>提升热度</Button>
                <Button onClick={() => performAction('stabilize')} disabled={game.player.actionLockedTurns > 0}>稳定市场</Button>
                <Button onClick={() => performAction('bullishEvent')} disabled={game.player.actionLockedTurns > 0}>使用利好卡</Button>
              </div>
              {game.player.actionLockedTurns > 0 ? <p className="text-sm text-danger">监管冻结中：本回合只能结束回合。</p> : null}
              <Button className="w-full border-primary text-primary" onClick={() => endTurn()}>结束回合</Button>
            </div>
          </Card>
          <Card className="p-4">
            <h3 className="mb-3 text-sm font-semibold text-muted">开发者调参面板</h3>
            <Slider label="波动率" value={tuning.volatilityMultiplier} min={0.4} max={2} step={0.1} onChange={(value) => updateTuning({ volatilityMultiplier: value })} />
            <Slider label="风险惩罚" value={tuning.riskPenaltyMultiplier} min={0.5} max={2} step={0.1} onChange={(value) => updateTuning({ riskPenaltyMultiplier: value })} />
            <Slider label="热度衰减" value={tuning.hypeDecay} min={0.02} max={0.4} step={0.01} onChange={(value) => updateTuning({ hypeDecay: value })} />
            <Slider label="情绪影响权重" value={tuning.moodWeight} min={0.4} max={2} step={0.1} onChange={(value) => updateTuning({ moodWeight: value })} />
          </Card>
        </div>
      </div>
    </div>
  );
}

function Metric({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return <div className="flex items-center justify-between"><span className="text-muted">{label}</span><span className={strong ? 'text-lg font-semibold text-primary' : 'font-medium'}>{value}</span></div>;
}

function Slider({ label, value, min, max, step, onChange }: { label: string; value: number; min: number; max: number; step: number; onChange: (value: number) => void }) {
  return (
    <label className="mb-3 block text-sm">
      <div className="mb-1 flex justify-between"><span>{label}</span><span className="text-muted">{value.toFixed(2)}</span></div>
      <input className="w-full accent-[#32ff87]" type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}
