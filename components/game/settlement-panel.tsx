'use client';

import Link from 'next/link';
import { Card, Badge } from '@/components/ui/primitives';
import { GameSession } from '@/lib/types';
import { formatCurrency, formatPercent } from '@/lib/utils';

export function SettlementPanel({ session }: { session: GameSession }) {
  const totalReturn = ((session.player.netWorth - 10000) / 10000) * 100;
  const grade = session.player.netWorth > 18000 ? '传奇操盘手' : session.player.netWorth > 14000 ? '情绪驾驭者' : '高波动冒险家';
  return (
    <Card className="mx-auto max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-neon">结算报告</p>
          <h2 className="text-3xl font-semibold">{session.symbol} 本局收官</h2>
        </div>
        <Badge className="text-gold">{grade}</Badge>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Metric label="最终净值" value={formatCurrency(session.player.netWorth)} />
        <Metric label="累计收益率" value={formatPercent(totalReturn)} />
        <Metric label="最大回撤" value={formatPercent(session.maxDrawdown * -100)} />
        <Metric label="监管风险峰值" value={session.riskPeak.toFixed(0)} />
        <Metric label="注资次数" value={`${session.player.capitalInjectionCount} 次`} />
        <Metric label="本局评级" value={grade} />
      </div>
      <div className="mt-6 flex gap-3">
        <Link href="/" className="rounded-xl bg-neon px-4 py-3 font-semibold text-black">再来一局</Link>
        <Link href="/games" className="rounded-xl border border-border px-4 py-3">返回列表</Link>
      </div>
    </Card>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return <div className="rounded-xl border border-border bg-black/20 p-4"><p className="text-sm text-muted">{label}</p><p className="mt-2 text-xl font-semibold">{value}</p></div>;
}
