'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useGameStore } from '@/store/game-store';
import { formatCurrency, formatPercent } from '@/lib/utils';

export function HomePageClient() {
  const { searchQuery, searchResults, hotStocks, recents, setSearchQuery, searchStocks, startGame, hydrate } = useGameStore();

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return (
    <div className="mx-auto min-h-screen max-w-7xl px-4 py-8 text-white">
      <div className="mb-8 grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        <Card className="overflow-hidden border-cyan-500/20 bg-[radial-gradient(circle_at_top,rgba(34,211,238,.16),transparent_40%),rgba(2,6,23,.92)]">
          <CardContent className="p-8">
            <p className="mb-4 text-sm uppercase tracking-[0.4em] text-cyan-300">A股妖王模拟器</p>
            <h1 className="text-4xl font-black leading-tight md:text-6xl">今天，选一只A股，开一局</h1>
            <p className="mt-4 max-w-3xl text-sm text-slate-300 md:text-base">
              基于真实A股当前价格开局，但后续涨跌、情绪、散户反应、监管风暴都只发生在游戏里。它不是交易工具，也不提供投资建议。
            </p>
            <div className="mt-8 flex flex-col gap-3 md:flex-row">
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="输入股票代码 / 名称 / 拼音首字母，例如：300750 / 宁德时代 / NDSD"
                className="h-14 text-base"
              />
              <Button className="h-14 px-8 text-base" onClick={() => searchStocks(searchQuery)}>
                搜索A股
              </Button>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {['000001', '300750', '600519', 'AI', '龙头'].map((item) => (
                <Badge key={item} className="border-cyan-500/20 text-cyan-200">{item}</Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>最近玩过</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {recents.length ? recents.map((item) => (
              <div key={item.symbol} className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-3">
                <div>
                  <div className="font-semibold">{item.name}</div>
                  <div className="text-xs text-slate-400">{item.symbol}</div>
                </div>
                <Button variant="secondary" onClick={() => startGame(item.symbol)}>继续</Button>
              </div>
            )) : <p className="text-sm text-slate-400">尚无存档，先选一只股票开局。</p>}
            <Link href="/game" className="block text-sm text-cyan-300 hover:text-cyan-200">进入当前对局 →</Link>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.7fr_1.3fr]">
        <Card>
          <CardHeader>
            <CardTitle>热门A股推荐</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3">
            {hotStocks.map((stock) => (
              <div key={stock.symbol} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold">{stock.name}</div>
                    <div className="text-xs text-slate-400">{stock.symbol} · {stock.exchange} · {stock.market}</div>
                  </div>
                  <Badge className="border-emerald-500/20 text-emerald-300">热门标的</Badge>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 text-sm">
                  <div><div className="text-slate-500">现价</div><div>{formatCurrency(stock.currentPrice)}</div></div>
                  <div><div className="text-slate-500">涨跌幅</div><div className={stock.changePercent >= 0 ? 'text-rose-300' : 'text-emerald-300'}>{formatPercent(stock.changePercent)}</div></div>
                  <div><div className="text-slate-500">振幅</div><div>{formatPercent(stock.amplitude)}</div></div>
                </div>
                <Button className="mt-4 w-full" onClick={() => startGame(stock.symbol)}>立即开局</Button>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>搜索结果</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3">
            {searchResults.map((stock) => (
              <div key={stock.symbol} className="grid gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4 md:grid-cols-[1.5fr_1fr_auto] md:items-center">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold">{stock.name}</span>
                    <Badge>{stock.symbol}</Badge>
                  </div>
                  <div className="mt-1 text-xs text-slate-400">{stock.exchange} · {stock.market} · 拼音首字母 {stock.pinyin}</div>
                </div>
                <div className="grid grid-cols-3 gap-3 text-sm">
                  <div><div className="text-slate-500">当前价格</div><div>{formatCurrency(stock.currentPrice)}</div></div>
                  <div><div className="text-slate-500">涨跌幅</div><div className={stock.changePercent >= 0 ? 'text-rose-300' : 'text-emerald-300'}>{formatPercent(stock.changePercent)}</div></div>
                  <div><div className="text-slate-500">振幅</div><div>{formatPercent(stock.amplitude)}</div></div>
                </div>
                <div className="flex gap-2">
                  <Button onClick={() => startGame(stock.symbol)}>立即开局</Button>
                  <Link href="/game" className="inline-flex items-center text-sm text-cyan-300">前往对局</Link>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
