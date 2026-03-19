'use client';

import Link from 'next/link';
import { Card, Badge, Progress } from '@/components/ui/primitives';
import { formatCurrency } from '@/lib/utils';
import { useSavesStore } from '@/stores/saves-store';

export function GameList() {
  const { saves, removeSave } = useSavesStore();

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-semibold">股票池 / 游戏列表</h2>
        <p className="text-sm text-muted">继续你的局，或清理本地存档。</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {saves.map((save) => (
          <Card key={save.id}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-semibold">{save.symbol}</h3>
                  <Badge>{save.market.mood}</Badge>
                </div>
                <p className="text-sm text-muted">{save.stockName}</p>
              </div>
              <Badge className={save.mode === 'sandbox' ? 'text-neon' : 'text-gold'}>{save.mode === 'sandbox' ? '沙盒' : '目标'}</Badge>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-4 text-sm">
              <div><p className="text-muted">当前价格</p><p className="text-lg font-semibold">{formatCurrency(save.market.currentPrice)}</p></div>
              <div><p className="text-muted">玩家净值</p><p className="text-lg font-semibold text-neon">{formatCurrency(save.player.netWorth)}</p></div>
              <div><p className="text-muted">当前回合</p><p>{save.turn}</p></div>
              <div><p className="text-muted">热度</p><Progress value={save.market.heat} /></div>
            </div>
            <div className="mt-4 flex gap-3">
              <Link href={`/game/${save.id}`} className="rounded-xl bg-neon px-4 py-2 font-medium text-black">继续游戏</Link>
              <button onClick={() => removeSave(save.id)} className="rounded-xl border border-danger/40 px-4 py-2 text-danger">删除存档</button>
            </div>
          </Card>
        ))}
      </div>
      {!saves.length && <Card>暂无存档，先去首页搜索股票并创建新局。</Card>}
    </div>
  );
}
