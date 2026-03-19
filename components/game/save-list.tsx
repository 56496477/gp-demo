'use client';

import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useGameStore } from '@/lib/store/game-store';
import { useSavesStore } from '@/lib/store/saves-store';
import { formatCurrency } from '@/lib/utils';

export function SaveList() {
  const { saves, remove } = useSavesStore();
  const loadGame = useGameStore((state) => state.loadGame);

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {saves.map((save) => (
        <Card key={save.id} className="p-5">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-lg font-semibold">{save.symbol}</h3>
              <p className="text-sm text-muted">{save.stockName}</p>
            </div>
            <Badge>{save.market.retailMood}</Badge>
          </div>
          <div className="mt-4 grid gap-2 text-sm">
            <p>当前游戏价格：{formatCurrency(save.market.currentPrice)}</p>
            <p>玩家净值：{formatCurrency(save.player.netWorth)}</p>
            <p>当前回合：{save.market.turn}</p>
            <p>市场热度：{save.market.heat.toFixed(0)}%</p>
          </div>
          <div className="mt-4 flex gap-2">
            <Link href={`/game/${save.id}`} className="flex-1" onClick={() => loadGame(save)}><Button className="w-full">继续游戏</Button></Link>
            <Button className="border-danger text-danger" onClick={() => remove(save.id)}>删除</Button>
          </div>
        </Card>
      ))}
    </div>
  );
}
