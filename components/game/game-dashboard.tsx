'use client';

import type { ReactNode } from 'react';
import { useEffect, useMemo } from 'react';
import Link from 'next/link';
import { Area, AreaChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AlertTriangle, Flame, Radar, ShieldAlert, Sparkles, Timer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useGameStore } from '@/store/game-store';
import { ACTION_DEFINITIONS, GAME_STAGES } from '@/lib/config';
import { formatCurrency, formatPercent } from '@/lib/utils';
import { ActionType } from '@/lib/types';

const actions = Object.keys(ACTION_DEFINITIONS) as ActionType[];

export function GameDashboard() {
  const { activeSession, referenceHistory, hydrate, nextTick, runAction, devConfig, resetGame } = useGameStore();

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const countdown = useMemo(() => {
    if (!activeSession) return 0;
    return Math.max(0, 21 - activeSession.market.currentTurn);
  }, [activeSession]);

  if (!activeSession) {
    return (
      <div className="mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center px-4 text-center text-white">
        <h1 className="text-3xl font-black">还没有开局</h1>
        <p className="mt-3 text-slate-400">先去首页选一只A股，用真实开局价进入你的情绪战场。</p>
        <Link href="/" className="mt-6 text-cyan-300">返回首页 →</Link>
      </div>
    );
  }

  const { player, market, quote, events, barrage, history, actionCooldowns } = activeSession;
  const dangerMode = market.currentStage === '尾盘决战';

  return (
    <div className="mx-auto min-h-screen max-w-[1600px] px-4 py-6 text-white">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-cyan-300">A股情绪战场</p>
          <h1 className="text-3xl font-black">{quote.name} · {quote.symbol}</h1>
        </div>
        <div className="flex gap-2">
          <Link href="/settlement"><Button variant="secondary">查看结算</Button></Link>
          <Button variant="ghost" onClick={resetGame}>清空本局</Button>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[300px_minmax(0,1fr)_360px]">
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle>股票信息</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between"><span>真实开局价</span><span className="text-xl font-bold text-cyan-300">{formatCurrency(quote.price)}</span></div>
              <div className="flex items-center justify-between text-slate-400"><span>锚定日期</span><span>{quote.date}</span></div>
              <div className="flex items-center justify-between text-slate-400"><span>锚定时间</span><span>{quote.time}</span></div>
              <div className="flex items-center justify-between text-slate-400"><span>市场</span><span>{quote.exchange} · {quote.market}</span></div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>玩家账户</CardTitle></CardHeader>
            <CardContent className="grid gap-3 text-sm">
              <Metric label="现金" value={formatCurrency(player.cash)} />
              <Metric label="持仓" value={`${player.position} 股`} />
              <Metric label="平均成本" value={formatCurrency(player.averageCost)} />
              <Metric label="账户净值" value={formatCurrency(player.netWorth)} emphasis />
              <Metric label="影响力" value={`${player.influence.toFixed(0)}`} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>风险与节目效果</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <Gauge label="监管关注值" value={market.regulation} icon={<ShieldAlert className="h-4 w-4 text-amber-300" />} color="from-amber-500 to-red-500" />
              <Gauge label="节目效果值" value={player.showmanship} icon={<Sparkles className="h-4 w-4 text-fuchsia-300" />} color="from-fuchsia-500 to-rose-500" />
              <Gauge label="强势度 / 连板感" value={market.strength} icon={<Flame className="h-4 w-4 text-rose-300" />} color="from-rose-500 to-orange-500" />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className={dangerMode ? 'border-red-500/40 shadow-[0_0_30px_rgba(239,68,68,.15)]' : ''}>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <CardTitle>市场主图</CardTitle>
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Badge className="border-cyan-500/30 text-cyan-200">当前阶段：{market.currentStage}</Badge>
                  <Badge className={dangerMode ? 'border-red-500/30 text-red-200 animate-pulse' : ''}>尾盘倒计时 {countdown}</Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="mb-4 grid gap-3 md:grid-cols-4">
                <BigStat label="当前价格" value={formatCurrency(market.currentPrice)} valueClassName="text-cyan-300" />
                <BigStat label="相对开局" value={formatPercent(((market.currentPrice - quote.price) / quote.price) * 100)} valueClassName={market.currentPrice >= quote.price ? 'text-rose-300' : 'text-emerald-300'} />
                <BigStat label="市场热度" value={`${market.heat}`} valueClassName="text-rose-300" />
                <BigStat label="散户情绪" value={market.mood} valueClassName="text-yellow-200" />
              </div>
              <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
                <div className="h-[380px] rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={history}>
                      <CartesianGrid stroke="rgba(148,163,184,0.12)" vertical={false} />
                      <XAxis dataKey="label" stroke="#64748b" />
                      <YAxis stroke="#64748b" domain={['auto', 'auto']} />
                      <Tooltip contentStyle={{ background: '#020617', border: '1px solid #1e293b' }} />
                      <Line type="monotone" dataKey="price" stroke="#22d3ee" strokeWidth={3} dot={false} />
                      <Line type="monotone" dataKey="netWorth" stroke="#f43f5e" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div className="h-[380px] rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={referenceHistory.slice(-20)}>
                      <CartesianGrid stroke="rgba(148,163,184,0.12)" vertical={false} />
                      <XAxis dataKey="label" hide />
                      <YAxis stroke="#64748b" domain={['auto', 'auto']} />
                      <Tooltip contentStyle={{ background: '#020617', border: '1px solid #1e293b' }} />
                      <Area type="monotone" dataKey="price" stroke="#38bdf8" fill="rgba(56,189,248,0.18)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>阶段时间轴 / 事件流 / 散户弹幕</CardTitle></CardHeader>
            <CardContent className="grid gap-4 lg:grid-cols-[240px_1fr_280px]">
              <div className="space-y-2">
                {GAME_STAGES.map((stage, index) => (
                  <div key={stage} className={`rounded-xl border px-3 py-3 text-sm ${index === activeSession.stageIndex ? 'border-cyan-400/50 bg-cyan-500/10 text-cyan-100' : 'border-slate-800 bg-slate-900/60 text-slate-400'}`}>
                    {index + 1}. {stage}
                  </div>
                ))}
              </div>
              <div className="max-h-[320px] space-y-3 overflow-auto pr-2">
                {events.slice(0, 10).map((event) => (
                  <div key={event.id} className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-semibold">{event.title}</div>
                      <Badge className={event.tone === 'warning' || event.tone === 'negative' ? 'border-red-500/30 text-red-200' : event.tone === 'legendary' ? 'border-yellow-500/30 text-yellow-200' : 'border-cyan-500/30 text-cyan-200'}>{event.stage}</Badge>
                    </div>
                    <p className="mt-2 text-sm text-slate-300">{event.description}</p>
                  </div>
                ))}
              </div>
              <div className="space-y-3">
                <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                  <div className="mb-3 flex items-center gap-2 text-sm font-semibold"><Timer className="h-4 w-4 text-cyan-300" /> 高潮提示</div>
                  <div className="space-y-2 text-sm">
                    {market.heat > 85 && <p className="text-rose-300">全场热度第一！</p>}
                    {market.regulation > 75 && <p className="text-amber-300">监管来了，注意反噬。</p>}
                    {dangerMode && <p className="animate-pulse text-red-300">尾盘决战开始，波动全面放大！</p>}
                    {player.combo >= 3 && <p className="text-fuchsia-300">连续成功操作，连击感拉满！</p>}
                  </div>
                </div>
                <div className="max-h-[220px] space-y-2 overflow-auto rounded-2xl border border-slate-800 bg-slate-900/60 p-4 text-sm text-slate-300">
                  {barrage.slice(0, 12).map((line, idx) => <p key={`${line}-${idx}`}>• {line}</p>)}
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <MiniGauge label="热度" value={market.heat} icon={<Flame className="h-4 w-4" />} />
                  <MiniGauge label="恐慌" value={market.panic} icon={<AlertTriangle className="h-4 w-4" />} />
                  <MiniGauge label="跟风盘" value={market.followStrength} icon={<Radar className="h-4 w-4" />} />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className={dangerMode ? 'border-red-500/40 bg-red-950/10' : ''}>
            <CardHeader><CardTitle>动作面板</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {actions.map((action) => {
                const cooldown = actionCooldowns[action] ?? 0;
                const danger = action === '一键梭哈' || (market.regulation > 78 && action === '情绪点火');
                return (
                  <button
                    key={action}
                    className={`w-full rounded-2xl border p-4 text-left transition ${danger ? 'border-red-500/40 bg-red-500/10 hover:bg-red-500/15' : 'border-slate-800 bg-slate-900/60 hover:border-cyan-400/30 hover:bg-cyan-500/5'} ${cooldown > 0 ? 'opacity-50' : ''}`}
                    disabled={cooldown > 0 || activeSession.status !== 'active'}
                    onClick={() => runAction(action)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="text-base font-bold">{action}</div>
                      {cooldown > 0 ? <Badge>冷却 {cooldown}</Badge> : danger ? <Badge className="border-red-500/30 text-red-200">危险动作</Badge> : <Badge className="border-cyan-500/20 text-cyan-200">可执行</Badge>}
                    </div>
                    <div className="mt-2 grid grid-cols-3 gap-2 text-xs text-slate-400">
                      <span>价格 {ACTION_DEFINITIONS[action].price > 0 ? '↑' : '↓'}</span>
                      <span>热度 {ACTION_DEFINITIONS[action].heat >= 0 ? '+' : ''}{ACTION_DEFINITIONS[action].heat}</span>
                      <span>监管 {ACTION_DEFINITIONS[action].regulation >= 0 ? '+' : ''}{ACTION_DEFINITIONS[action].regulation}</span>
                    </div>
                  </button>
                );
              })}
              <Button className="w-full" variant="secondary" onClick={nextTick}>推进一个回合</Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>开发者调参面板</CardTitle></CardHeader>
            <CardContent className="space-y-4 text-sm">
              {[
                ['volatility', '波动率'],
                ['heatWeight', '热度权重'],
                ['panicWeight', '恐慌权重'],
                ['regulationPenalty', '监管惩罚'],
                ['followWeight', '跟风盘权重'],
                ['closeAmplifier', '尾盘放大系数'],
                ['eventShockWeight', '事件冲击权重'],
              ].map(([key, label]) => (
                <SliderRow key={key} field={key as keyof typeof devConfig} label={label} />
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

const devConfigFields = {
  volatility: true,
  heatWeight: true,
  panicWeight: true,
  regulationPenalty: true,
  followWeight: true,
  closeAmplifier: true,
  eventShockWeight: true,
};

function Metric({ label, value, emphasis = false }: { label: string; value: string; emphasis?: boolean }) {
  return <div className="flex items-center justify-between"><span className="text-slate-400">{label}</span><span className={emphasis ? 'text-lg font-bold text-cyan-300' : 'font-medium'}>{value}</span></div>;
}

function Gauge({ label, value, icon, color }: { label: string; value: number; icon: ReactNode; color: string }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm"><span className="flex items-center gap-2">{icon}{label}</span><span>{value}</span></div>
      <div className="h-2 rounded-full bg-slate-900">
        <div className={`h-2 rounded-full bg-gradient-to-r ${color}`} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function BigStat({ label, value, valueClassName }: { label: string; value: string; valueClassName?: string }) {
  return <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4"><div className="text-xs text-slate-500">{label}</div><div className={`mt-2 text-2xl font-black ${valueClassName ?? ''}`}>{value}</div></div>;
}

function MiniGauge({ label, value, icon }: { label: string; value: number; icon: ReactNode }) {
  return <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-3 text-sm"><div className="mb-2 flex items-center gap-2 text-slate-400">{icon}{label}</div><div className="text-xl font-bold">{value}</div></div>;
}

function SliderRow({ field, label }: { field: keyof typeof devConfigFields; label: string }) {
  const { devConfig, updateDevConfig } = useGameStore();
  const value = Number(devConfig[field]);
  if (typeof value !== 'number') return null;
  return (
    <div>
      <div className="mb-2 flex items-center justify-between"><span>{label}</span><span className="text-cyan-300">{value.toFixed(2)}</span></div>
      <input
        type="range"
        min={0}
        max={3}
        step={0.05}
        value={value}
        onChange={(e) => updateDevConfig({ [field]: Number(e.target.value) })}
        className="w-full accent-cyan-400"
      />
    </div>
  );
}
