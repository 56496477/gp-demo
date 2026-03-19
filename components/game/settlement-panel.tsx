'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useGameStore } from '@/lib/store/game-store';
import { formatCurrency } from '@/lib/utils';

export function SettlementPanel() {
  const game = useGameStore((state) => state.currentGame);
  if (!game) return null;

  const settlement = game.settlement ?? { returnRate: 0, title: '情绪观察员', keywords: ['尚未结算'] };

  return (
    <div className="space-y-6">
      <Card className="mx-auto max-w-5xl border-white/10 bg-[#07111f]/90 p-8">
        <p className="mb-2 text-xs uppercase tracking-[0.36em] text-cyan-300/80">收盘结算</p>
        <h2 className="text-4xl font-black">{settlement.title}</h2>
        <p className="mt-3 text-slate-400">这不是投资建议，也不是交易工具，只是一次浓缩到 3~6 分钟里的 A 股情绪拉扯实验。</p>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <Metric label="最终净值" value={formatCurrency(game.player.netWorth)} />
          <Metric label="收益率" value={`${settlement.returnRate.toFixed(2)}%`} />
          <Metric label="最高热度" value={`${game.maxHeat.toFixed(0)}`} />
          <Metric label="最高监管值" value={`${game.maxRegulation.toFixed(0)}`} />
          <Metric label="最大回撤" value={`${game.maxDrawdown.toFixed(2)}%`} />
          <Metric label="最高连击" value={`${game.player.highestCombo}`} />
        </div>
      </Card>

      <Card className="mx-auto max-w-5xl border-white/10 bg-gradient-to-r from-rose-500/15 via-transparent to-cyan-400/15 p-8">
        <p className="text-sm text-slate-400">结算页自动生成封面式标签</p>
        <div className="mt-3 flex flex-wrap gap-3">
          {settlement.keywords.map((item) => (
            <span key={item} className="rounded-full border border-white/10 bg-black/20 px-4 py-2 text-lg font-bold text-white">#{item}</span>
          ))}
        </div>
        <p className="mt-6 text-2xl font-black text-rose-300">{game.maxHeat > 85 ? '全场热度第一' : '分歧拉扯到收盘'}</p>
      </Card>

      <div className="mx-auto flex max-w-5xl flex-wrap gap-3">
        <Link href="/"><Button className="bg-cyan-400 text-black hover:bg-cyan-300">再来一局</Button></Link>
        <Link href="/"><Button>继续挑战另一只A股</Button></Link>
        <Link href="/games"><Button>查看最近战绩</Button></Link>
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return <div className="rounded-2xl border border-white/10 bg-black/20 p-4"><p className="text-sm text-slate-400">{label}</p><p className="mt-2 text-2xl font-black text-white">{value}</p></div>;
}
