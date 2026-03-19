'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useGameStore } from '@/lib/store/game-store';
import { useQuoteStore } from '@/lib/store/quote-store';
import { useSavesStore } from '@/lib/store/saves-store';
import { formatCurrency, formatPercent } from '@/lib/utils';

export function QuoteSearch() {
  const router = useRouter();
  const { query, results, trending, error, loading, setQuery, search, loadTrending, loadHistory } = useQuoteStore();
  const { recentSymbols, hydrate } = useSavesStore();
  const startGame = useGameStore((state) => state.startGame);

  useEffect(() => {
    loadTrending();
    hydrate();
  }, [loadTrending, hydrate]);

  const handleStart = async (symbol: string) => {
    const stock = [...results, ...trending].find((item) => item.symbol === symbol || item.code === symbol);
    if (!stock) return;
    const game = await startGame(stock);
    if (game) router.push(`/game/${game.id}`);
  };

  return (
    <div className="space-y-6">
      <Card className="mx-auto max-w-5xl border-white/10 bg-[#07111f]/90 p-6 shadow-[0_0_45px_rgba(16,145,255,0.15)] md:p-8">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div>
            <p className="mb-2 text-xs uppercase tracking-[0.38em] text-cyan-300/80">短视频节目效果专用版</p>
            <h2 className="text-3xl font-black md:text-5xl">今天，选一只A股，开一局</h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400 md:text-base">
              输入 A 股代码、股票名称、拼音首字母，系统读取真实价格作为开局参考。之后所有涨跌、事件、情绪、炸板与回封都只发生在这个游戏宇宙里。
            </p>
            <div className="mt-5 flex flex-col gap-3 md:flex-row">
              <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="输入 300750 / 宁德时代 / NDSD" className="border-white/10 bg-black/30" />
              <Button onClick={() => search()} disabled={loading} className="bg-cyan-400 text-black hover:bg-cyan-300">{loading ? '搜索中...' : '搜索A股'}</Button>
            </div>
            {error ? <p className="mt-3 text-sm text-rose-400">{error}</p> : null}
          </div>
          <div className="rounded-3xl border border-rose-400/20 bg-gradient-to-br from-rose-500/10 to-cyan-400/10 p-5">
            <p className="text-sm font-semibold text-white">传播性提示</p>
            <ul className="mt-3 space-y-2 text-sm text-slate-300">
              <li>• 大字提示：炸板了 / 回封了 / 监管来了</li>
              <li>• 连击操作会提高节目效果与封面标签</li>
              <li>• 尾盘阶段波动明显放大，更适合拍高潮镜头</li>
            </ul>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <Card className="border-white/10 bg-[#07111f]/85 p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-bold">热门A股推荐</h3>
            <Badge className="border-cyan-400/40 text-cyan-300">预置 3 只演示股</Badge>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {trending.map((item) => (
              <div key={item.symbol} className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-lg font-bold">{item.name}</p>
                    <p className="text-xs text-slate-400">{item.code} · {item.exchange} · {item.market}</p>
                  </div>
                  <Badge className={item.changePercent >= 0 ? 'border-rose-400/60 text-rose-300' : 'border-emerald-400/60 text-emerald-300'}>{formatPercent(item.changePercent)}</Badge>
                </div>
                <div className="mt-4 space-y-1 text-sm text-slate-300">
                  <p>当前价：<span className="font-semibold text-white">{formatCurrency(item.price)}</span></p>
                  <p>振幅：{formatPercent(item.amplitude)}</p>
                  <p>标签：{item.tags.slice(0, 2).join(' / ')}</p>
                </div>
                <Button className="mt-4 w-full bg-rose-500 text-white hover:bg-rose-400" onClick={() => handleStart(item.symbol)}>立即开局</Button>
              </div>
            ))}
          </div>
        </Card>

        <Card className="border-white/10 bg-[#07111f]/85 p-5">
          <h3 className="text-lg font-bold">最近玩过</h3>
          <div className="mt-4 flex min-h-24 flex-wrap gap-2">
            {recentSymbols.length ? recentSymbols.map((symbol) => (
              <Badge key={symbol} className="border-white/10 px-3 py-1 text-slate-300">{symbol}</Badge>
            )) : <p className="text-sm text-slate-400">还没有本地战绩，先挑一只 A 股进场。</p>}
          </div>
        </Card>
      </div>

      <Card className="border-white/10 bg-[#07111f]/85 p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold">搜索结果</h3>
          <p className="text-xs text-slate-400">仅限中国 A 股，支持代码 / 名称 / 拼音首字母</p>
        </div>
        <div className="space-y-3">
          {results.length ? results.map((item) => (
            <div key={item.symbol} className="grid gap-3 rounded-2xl border border-white/10 bg-black/20 p-4 md:grid-cols-[1.2fr_1fr_1fr_auto] md:items-center" onMouseEnter={() => loadHistory(item.symbol)}>
              <div>
                <p className="text-lg font-bold">{item.name}</p>
                <p className="text-sm text-slate-400">{item.code} · {item.exchange} · {item.market}</p>
              </div>
              <div className="text-sm text-slate-300">
                <p>当前价：<span className="font-semibold text-white">{formatCurrency(item.price)}</span></p>
                <p>涨跌幅：{formatPercent(item.changePercent)}</p>
              </div>
              <div className="text-sm text-slate-300">
                <p>振幅：{formatPercent(item.amplitude)}</p>
                <p>拼音：{item.pinyin}</p>
              </div>
              <Button onClick={() => handleStart(item.symbol)} className="bg-cyan-400 text-black hover:bg-cyan-300">立即开局</Button>
            </div>
          )) : <p className="text-sm text-slate-400">输入关键词后查看结果。</p>}
        </div>
      </Card>
    </div>
  );
}
