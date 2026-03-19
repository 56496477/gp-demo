'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useGameStore } from '@/store/game-store';
import { formatCurrency, formatPercent } from '@/lib/utils';

export function SettlementScreen() {
  const { activeSession, hydrate, resetGame } = useGameStore();

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  if (!activeSession?.settlement) {
    return (
      <div className="mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center px-4 text-center text-white">
        <h1 className="text-3xl font-black">本局尚未结算</h1>
        <p className="mt-3 text-slate-400">继续推进回合，直到收盘结算阶段。</p>
        <Link href="/game" className="mt-6 text-cyan-300">返回游戏 →</Link>
      </div>
    );
  }

  const { settlement, player, market, quote } = activeSession;
  return (
    <div className="mx-auto min-h-screen max-w-5xl px-4 py-10 text-white">
      <Card className="overflow-hidden border-fuchsia-500/20 bg-[radial-gradient(circle_at_top,rgba(217,70,239,.18),transparent_32%),rgba(2,6,23,.92)]">
        <CardContent className="p-8 text-center">
          <p className="text-sm uppercase tracking-[0.45em] text-fuchsia-300">封面式结算</p>
          <h1 className="mt-3 text-5xl font-black">{settlement.title}</h1>
          <p className="mt-4 text-slate-300">{quote.name} · {quote.symbol} 本局收官，自动生成适合短视频封面的标签战报。</p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {settlement.tags.map((tag) => <Badge key={tag} className="border-fuchsia-500/30 text-fuchsia-200">#{tag}</Badge>)}
          </div>
        </CardContent>
      </Card>

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Stat title="最终净值" value={formatCurrency(player.netWorth)} />
        <Stat title="收益率" value={formatPercent(settlement.returnRate)} />
        <Stat title="最高热度" value={`${settlement.highestHeat}`} />
        <Stat title="最高监管值" value={`${settlement.highestRegulation}`} />
        <Stat title="最大回撤" value={formatPercent(settlement.maxDrawdown)} />
        <Stat title="节目效果值" value={`${player.showmanship}`} />
        <Stat title="最大连击" value={`x${player.maxCombo}`} />
        <Stat title="最终情绪" value={market.mood} />
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/game"><Button variant="secondary">回看战局</Button></Link>
        <Link href="/"><Button onClick={resetGame}>再来一局</Button></Link>
        <Link href="/"><Button variant="ghost">继续挑战另一只A股</Button></Link>
      </div>
    </div>
  );
}

function Stat({ title, value }: { title: string; value: string }) {
  return (
    <Card>
      <CardHeader><CardTitle>{title}</CardTitle></CardHeader>
      <CardContent><div className="text-2xl font-black text-cyan-200">{value}</div></CardContent>
    </Card>
  );
}
