'use client';

import { ReactNode, useMemo, useState } from 'react';
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ACTION_SPECS, PHASES } from '@/lib/config';
import { useGameStore } from '@/lib/store/game-store';
import { useQuoteStore } from '@/lib/store/quote-store';
import { formatCurrency, formatPercent } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

const toneMap = {
  positive: 'border-rose-500/40 text-rose-300',
  negative: 'border-emerald-500/40 text-emerald-300',
  neutral: 'border-slate-600 text-slate-300',
  warning: 'border-amber-500/40 text-amber-300',
};

export function GameDashboard() {
  const [historyRange, setHistoryRange] = useState<'5D' | '20D'>('5D');
  const game = useGameStore((state) => state.currentGame);
  const useAction = useGameStore((state) => state.useAction);
  const nextTurn = useGameStore((state) => state.nextTurn);
  const tuning = useGameStore((state) => state.tuning);
  const updateTuning = useGameStore((state) => state.updateTuning);
  const { history5d, history20d } = useQuoteStore();

  const combinedChart = useMemo(() => {
    if (!game) return [];
    const reference = historyRange === '5D' ? history5d : history20d;
    return game.history.map((point, index) => ({
      ...point,
      refPrice: reference[index]?.price,
    }));
  }, [game, history5d, history20d, historyRange]);

  if (!game) return null;
  const tailMode = game.marketState.currentPhase === '尾盘决战';
  const openDiff = ((game.marketState.currentPrice - game.quoteSnapshot.price) / game.quoteSnapshot.price) * 100;

  return (
    <div className={cn('space-y-4', tailMode && 'animate-pulse')}>
      <Card className={cn('border-white/10 bg-[#07111f]/90 p-4', tailMode && 'border-rose-500/30 bg-[#18070b]/90')}>
        <div className="flex flex-wrap items-center gap-3">
          <Badge>{game.name}</Badge>
          <Badge className="border-white/10 text-slate-300">{game.symbol}</Badge>
          <span className="text-3xl font-black text-white">{formatCurrency(game.marketState.currentPrice)}</span>
          <Badge className={openDiff >= 0 ? 'border-rose-500/40 text-rose-300' : 'border-emerald-500/40 text-emerald-300'}>{formatPercent(openDiff)}</Badge>
          <Badge className="border-cyan-400/40 text-cyan-300">{game.marketState.currentPhase}</Badge>
          <Badge className="border-amber-400/40 text-amber-300">尾盘倒计时 {game.marketState.countdown}</Badge>
          <div className="ml-auto text-right">
            <p className="text-xs text-slate-400">真实开局价 {formatCurrency(game.quoteSnapshot.price)} · {game.quoteSnapshot.date} {game.quoteSnapshot.time}</p>
            <p className="text-sm font-semibold text-rose-300">{game.marketState.heat > 85 ? '全场热度第一' : game.marketState.regulation > 80 ? '监管高压预警' : '情绪仍在博弈中'}</p>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 xl:grid-cols-[280px_minmax(0,1fr)_340px]">
        <div className="space-y-4">
          <Panel title="股票信息">
            <Metric label="市场" value={`${game.exchange} · ${game.market}`} />
            <Metric label="当前阶段" value={game.marketState.currentPhase} />
            <Metric label="当前回合" value={`${game.marketState.currentTurn} / 20`} />
            <Metric label="强势度 / 连板感" value={`${game.marketState.strength.toFixed(0)} / 100`} />
          </Panel>
          <Panel title="玩家账户卡片">
            <Metric label="现金" value={formatCurrency(game.player.cash)} />
            <Metric label="持仓" value={`${game.player.position} 股`} />
            <Metric label="平均成本" value={formatCurrency(game.player.averageCost)} />
            <Metric label="玩家净值" value={formatCurrency(game.player.netWorth)} highlight />
            <Metric label="影响力" value={`${game.player.influence.toFixed(0)}`} />
            <Metric label="节目效果值" value={`${game.player.spectacle.toFixed(0)}`} highlight />
            <Metric label="连击" value={`${game.player.combo} / 最高 ${game.player.highestCombo}`} />
          </Panel>
          <Panel title="监管与情绪">
            <Bar label="监管关注值" value={game.marketState.regulation} className="bg-amber-400" />
            <Bar label="市场热度" value={game.marketState.heat} className="bg-rose-500" />
            <Bar label="恐慌值" value={game.marketState.panic} className="bg-emerald-400" />
            <Bar label="跟风盘强度" value={game.marketState.followStrength} className="bg-cyan-400" />
            <Metric label="散户情绪" value={game.marketState.retailMood} />
          </Panel>
        </div>

        <div className="space-y-4">
          <Card className="border-white/10 bg-[#07111f]/85 p-4">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-xl font-black">市场主图</h3>
                <p className="text-sm text-slate-400">中间大图表：价格曲线 + 情绪指标 + 历史参考</p>
              </div>
              <div className="flex gap-2">
                <Button className={historyRange === '5D' ? 'border-cyan-400/50 text-cyan-300' : ''} onClick={() => setHistoryRange('5D')}>近5日参考</Button>
                <Button className={historyRange === '20D' ? 'border-cyan-400/50 text-cyan-300' : ''} onClick={() => setHistoryRange('20D')}>近20日参考</Button>
              </div>
            </div>
            <div className="h-[420px] w-full">
              <ResponsiveContainer>
                <LineChart data={combinedChart}>
                  <CartesianGrid stroke="rgba(148,163,184,0.12)" strokeDasharray="3 3" />
                  <XAxis dataKey="timeLabel" stroke="#94a3b8" />
                  <YAxis yAxisId="left" stroke="#94a3b8" />
                  <YAxis yAxisId="right" orientation="right" stroke="#94a3b8" />
                  <Tooltip contentStyle={{ background: '#030712', border: '1px solid rgba(148,163,184,0.2)' }} />
                  <Legend />
                  <Line yAxisId="left" dataKey="price" name="游戏价格" stroke="#f43f5e" strokeWidth={3} dot={false} />
                  <Line yAxisId="left" dataKey="refPrice" name="背景参考" stroke="#38bdf8" strokeDasharray="4 4" dot={false} />
                  <Line yAxisId="right" dataKey="heat" name="热度" stroke="#f59e0b" dot={false} />
                  <Line yAxisId="right" dataKey="panic" name="恐慌" stroke="#10b981" dot={false} />
                  <Line yAxisId="right" dataKey="followStrength" name="跟风盘" stroke="#22d3ee" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="border-white/10 bg-[#07111f]/85 p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-bold">阶段时间轴</h3>
              <p className="text-sm text-slate-400">尾盘阶段 UI 会更紧张、更红、更有闪烁感</p>
            </div>
            <div className="grid gap-2 md:grid-cols-5">
              {PHASES.map((phase) => (
                <div key={phase} className={cn('rounded-2xl border px-3 py-3 text-sm', game.marketState.currentPhase === phase ? 'border-rose-500/50 bg-rose-500/10 text-white' : 'border-white/10 bg-black/20 text-slate-400')}>
                  {phase}
                </div>
              ))}
            </div>
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            <Panel title="事件流">
              <div className="max-h-[280px] space-y-3 overflow-auto pr-1">
                {game.events.slice(0, 8).map((event) => (
                  <div key={event.id} className="rounded-2xl border border-white/10 bg-black/20 p-3">
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <strong>{event.title}</strong>
                      <Badge className={toneMap[event.tone]}>{event.phase}</Badge>
                    </div>
                    <p className="text-sm text-slate-400">{event.description}</p>
                  </div>
                ))}
              </div>
            </Panel>
            <Panel title="散户弹幕流">
              <div className="max-h-[280px] space-y-2 overflow-auto pr-1">
                {game.barrage.map((line, index) => (
                  <div key={`${line}-${index}`} className="rounded-full border border-cyan-400/15 bg-cyan-400/5 px-4 py-2 text-sm text-cyan-100">{line}</div>
                ))}
              </div>
            </Panel>
          </div>
        </div>

        <div className="space-y-4">
          <Card className={cn('border-white/10 bg-[#07111f]/90 p-4', tailMode && 'border-rose-500/40')}>
            <h3 className="mb-3 text-lg font-black">大动作按钮区</h3>
            <div className="space-y-3">
              {ACTION_SPECS.map((action) => {
                const cooldown = game.player.actionCooldowns[action.type] ?? 0;
                return (
                  <div key={action.type} className="rounded-2xl border border-white/10 bg-black/20 p-3">
                    <div className="mb-2 flex items-start justify-between gap-3">
                      <div>
                        <p className="font-bold">{action.label}</p>
                        <p className="text-xs leading-5 text-slate-400">{action.description}</p>
                      </div>
                      {cooldown > 0 ? <Badge className="border-amber-400/40 text-amber-300">冷却 {cooldown}</Badge> : null}
                    </div>
                    {action.danger ? <p className="mb-3 text-xs text-rose-300">危险提示：{action.danger}</p> : null}
                    <Button disabled={cooldown > 0 || game.status !== 'active'} onClick={() => useAction(action.type)} className="w-full bg-white text-black hover:bg-slate-200">{action.label}</Button>
                  </div>
                );
              })}
            </div>
            <Button onClick={() => nextTurn()} className={cn('mt-4 w-full bg-rose-500 text-white hover:bg-rose-400', tailMode && 'animate-pulse')}>
              推进下一回合
            </Button>
          </Card>

          <Panel title="高潮时刻提示">
            <div className="space-y-2">
              <BigTip active={game.marketState.heat > 80} text="全场热度第一" />
              <BigTip active={game.marketState.panic > 70} text="炸板了" tone="green" />
              <BigTip active={game.marketState.strength > 75} text="回封了" />
              <BigTip active={game.marketState.regulation > 80} text="监管来了" tone="amber" />
            </div>
          </Panel>

          <Panel title="开发者调参面板">
            <Slider label="波动率" value={tuning.volatility} min={0.5} max={2} step={0.05} onChange={(value) => updateTuning({ volatility: value })} />
            <Slider label="热度权重" value={tuning.heatWeight} min={0.005} max={0.05} step={0.001} onChange={(value) => updateTuning({ heatWeight: value })} />
            <Slider label="恐慌权重" value={tuning.panicWeight} min={0.005} max={0.05} step={0.001} onChange={(value) => updateTuning({ panicWeight: value })} />
            <Slider label="监管惩罚" value={tuning.regulationPenalty} min={0.005} max={0.06} step={0.001} onChange={(value) => updateTuning({ regulationPenalty: value })} />
            <Slider label="跟风盘权重" value={tuning.followerWeight} min={0.005} max={0.05} step={0.001} onChange={(value) => updateTuning({ followerWeight: value })} />
            <Slider label="尾盘放大系数" value={tuning.tailAmplifier} min={1} max={2.2} step={0.05} onChange={(value) => updateTuning({ tailAmplifier: value })} />
            <Slider label="事件冲击权重" value={tuning.eventImpactWeight} min={0.5} max={2} step={0.05} onChange={(value) => updateTuning({ eventImpactWeight: value })} />
          </Panel>
        </div>
      </div>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return <Card className="border-white/10 bg-[#07111f]/85 p-4"><h3 className="mb-3 text-lg font-bold">{title}</h3>{children}</Card>;
}

function Metric({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return <div className="flex items-center justify-between py-1.5 text-sm"><span className="text-slate-400">{label}</span><span className={cn('font-semibold text-white', highlight && 'text-cyan-300')}>{value}</span></div>;
}

function Bar({ label, value, className }: { label: string; value: number; className: string }) {
  return <div className="mb-3"><div className="mb-1 flex items-center justify-between text-xs text-slate-400"><span>{label}</span><span>{value.toFixed(0)}</span></div><Progress value={value} indicatorClassName={className} /></div>;
}

function BigTip({ active, text, tone = 'rose' }: { active: boolean; text: string; tone?: 'rose' | 'green' | 'amber' }) {
  const map = {
    rose: 'border-rose-500/40 bg-rose-500/10 text-rose-200',
    green: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200',
    amber: 'border-amber-500/40 bg-amber-500/10 text-amber-100',
  };
  return <div className={cn('rounded-2xl border px-4 py-3 text-center text-lg font-black tracking-wider opacity-40', map[tone], active && 'opacity-100 shadow-[0_0_30px_rgba(244,63,94,0.18)]')}>{text}</div>;
}

function Slider({ label, value, min, max, step, onChange }: { label: string; value: number; min: number; max: number; step: number; onChange: (value: number) => void }) {
  return (
    <label className="mb-3 block text-sm">
      <div className="mb-1 flex justify-between text-slate-300"><span>{label}</span><span>{value.toFixed(3)}</span></div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-cyan-400" />
    </label>
  );
}
