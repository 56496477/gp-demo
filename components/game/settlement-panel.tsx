'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useGameStore } from '@/lib/store/game-store';
import { formatCurrency } from '@/lib/utils';

export function SettlementPanel() {
  const game = useGameStore((state) => state.currentGame);
  if (!game) return null;
  const totalReturn = ((game.player.netWorth - 100000) / 100000) * 100;
  const rating = game.player.netWorth > 180000 ? '市场操盘大师' : game.player.netWorth > 120000 ? '情绪节奏手' : '韭感共鸣体';

  return (
    <Card className="mx-auto max-w-3xl p-8">
      <h2 className="mb-6 text-3xl font-semibold">本局结算</h2>
      <div className="grid gap-4 md:grid-cols-2">
        <Metric label="最终净值" value={formatCurrency(game.player.netWorth)} />
        <Metric label="累计收益率" value={`${totalReturn.toFixed(2)}%`} />
        <Metric label="最大回撤" value={`${game.maxDrawdown.toFixed(2)}%`} />
        <Metric label="监管风险峰值" value={`${game.peakRisk.toFixed(0)}%`} />
        <Metric label="注资次数" value={`${game.player.injectionsUsed} 次`} />
        <Metric label="本局评级" value={rating} />
      </div>
      <div className="mt-6 flex gap-3">
        <Link href="/"><Button>再来一局</Button></Link>
        <Link href="/games"><Button>查看存档</Button></Link>
      </div>
    </Card>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return <div className="rounded-xl border border-border bg-background/60 p-4"><p className="text-sm text-muted">{label}</p><p className="mt-2 text-xl font-semibold">{value}</p></div>;
}
