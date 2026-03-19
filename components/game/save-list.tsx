'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useSavesStore } from '@/lib/store/saves-store';
import { formatCurrency } from '@/lib/utils';

export function SaveList() {
  const saves = useSavesStore((state) => state.saves);
  const remove = useSavesStore((state) => state.remove);

  return (
    <div className="grid gap-4">
      {saves.length ? saves.map((save) => (
        <Card key={save.id} className="border-white/10 bg-[#07111f]/85 p-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h3 className="text-xl font-black">{save.name}</h3>
              <p className="text-sm text-slate-400">{save.symbol} · {save.exchange} · {save.market}</p>
              <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-300">
                <span>净值：{formatCurrency(save.player.netWorth)}</span>
                <span>热度峰值：{save.maxHeat.toFixed(0)}</span>
                <span>监管峰值：{save.maxRegulation.toFixed(0)}</span>
                <span>阶段：{save.marketState.currentPhase}</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href={save.status === 'active' ? `/game/${save.id}` : `/settlement/${save.id}`}><Button>继续查看</Button></Link>
              <Button onClick={() => remove(save.id)} className="border-rose-500/40 text-rose-300">删除存档</Button>
            </div>
          </div>
        </Card>
      )) : <Card className="border-white/10 bg-[#07111f]/85 p-8 text-center text-slate-400">还没有存档，先去首页选一只 A 股开局。</Card>}
    </div>
  );
}
