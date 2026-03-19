'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ActionPanel } from '@/components/game/action-panel';
import { ChartPanel } from '@/components/game/chart-panel';
import { LayoutShell } from '@/components/game/layout-shell';
import { LeftInfoPanel } from '@/components/game/side-panels';
import { Badge } from '@/components/ui/primitives';
import { useHydrateApp } from '@/hooks/use-hydrate';
import { useGameStore } from '@/stores/game-store';
import { useSavesStore } from '@/stores/saves-store';
import { formatCurrency, formatPercent } from '@/lib/utils';

export default function GamePage() {
  useHydrateApp();
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const session = useGameStore((s) => s.currentSession);
  const loadSession = useGameStore((s) => s.loadSession);
  const save = useSavesStore((s) => s.getSave(params.id));

  useEffect(() => {
    if (save) loadSession(save);
  }, [save, loadSession]);

  useEffect(() => {
    if (session?.isFinished) router.push(`/settlement/${session.id}`);
  }, [router, session]);

  if (!save && !session) {
    return <LayoutShell><div className="rounded-xl border border-border p-6">未找到该局，返回 <Link href="/games" className="text-neon">游戏列表</Link>。</div></LayoutShell>;
  }

  const active = session ?? save!;
  const delta = ((active.market.currentPrice - active.market.referencePrice) / active.market.referencePrice) * 100;

  return (
    <LayoutShell>
      <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-border bg-panel/90 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-2xl font-semibold">{active.symbol}</h2>
          <Badge>{active.mode === 'sandbox' ? '沙盒模式' : '目标净值模式'}</Badge>
          <Badge className={delta >= 0 ? 'text-neon' : 'text-danger'}>{formatPercent(delta)}</Badge>
        </div>
        <div className="flex flex-wrap gap-6 text-sm">
          <div><p className="text-muted">当前价格</p><p className="text-xl font-semibold">{formatCurrency(active.market.currentPrice)}</p></div>
          <div><p className="text-muted">玩家净值</p><p className="text-xl font-semibold text-neon">{formatCurrency(active.player.netWorth)}</p></div>
          <div><p className="text-muted">散户情绪</p><p className="text-xl font-semibold">{active.market.mood}</p></div>
        </div>
      </div>
      <div className="grid gap-4 xl:grid-cols-[300px,minmax(0,1fr),320px]">
        <LeftInfoPanel session={active} />
        <ChartPanel session={active} />
        <ActionPanel session={active} />
      </div>
    </LayoutShell>
  );
}
