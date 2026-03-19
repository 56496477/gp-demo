'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { formatCurrency, formatPercent } from '@/lib/utils';
import { useGameStore } from '@/lib/store/game-store';
import { useQuoteStore } from '@/lib/store/quote-store';
import { useSavesStore } from '@/lib/store/saves-store';

export function QuoteSearch() {
  const router = useRouter();
  const [mode, setMode] = useState<'sandbox' | 'target'>('sandbox');
  const { query, result, recent, loading, error, setQuery, search, loadRecent } = useQuoteStore();
  const { recentSymbols, hydrate } = useSavesStore();
  const startGame = useGameStore((state) => state.startGame);

  useEffect(() => { loadRecent(); hydrate(); }, [loadRecent, hydrate]);

  return (
    <div className="space-y-6">
      <Card className="mx-auto max-w-3xl p-8 text-center shadow-glow">
        <p className="mb-2 text-xs uppercase tracking-[0.35em] text-accent">Bloomberg Terminal × Strategy Game</p>
        <h2 className="mb-6 text-4xl font-semibold">市场情绪博弈模拟器</h2>
        <div className="mx-auto flex max-w-xl flex-col gap-3 md:flex-row">
          <Input placeholder="输入真实股票代码，例如 TSLA" value={query} onChange={(e) => setQuery(e.target.value.toUpperCase())} />
          <Button onClick={() => search()} disabled={loading}>{loading ? '搜索中...' : '搜索股票'}</Button>
        </div>
        <div className="mt-4 flex items-center justify-center gap-2 text-sm">
          <span className="text-muted">模式：</span>
          <Button className={mode === 'sandbox' ? 'border-primary text-primary' : ''} onClick={() => setMode('sandbox')}>沙盒模式</Button>
          <Button className={mode === 'target' ? 'border-gold text-gold' : ''} onClick={() => setMode('target')}>目标净值模式</Button>
        </div>
        {error ? <p className="mt-4 text-sm text-danger">{error}</p> : null}
      </Card>

      <Card className="p-5">
        <h3 className="mb-3 text-sm font-semibold text-muted">最近玩过的股票</h3>
        <div className="flex flex-wrap gap-2">
          {recentSymbols.length ? recentSymbols.map((symbol) => <Badge key={symbol}>{symbol}</Badge>) : <span className="text-sm text-muted">还没有历史记录，先搜索一个股票开始。</span>}
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        {recent.map((quote) => (
          <Card key={quote.symbol} className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted">默认演示股票</p>
                <h4 className="text-xl font-semibold">{quote.symbol}</h4>
                <p className="text-sm text-muted">{quote.name}</p>
              </div>
              <Badge className={quote.changePercent >= 0 ? 'border-primary text-primary' : 'border-danger text-danger'}>{formatPercent(quote.changePercent)}</Badge>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <div>
                <p className="text-sm text-muted">当前价格</p>
                <p className="text-2xl font-semibold">{formatCurrency(quote.price)}</p>
              </div>
              <Badge>{quote.volatilityLevel}波动</Badge>
            </div>
            <Button className="mt-4 w-full" onClick={() => { const game = startGame(quote, mode); router.push(`/game/${game.id}`); }}>快速开局</Button>
          </Card>
        ))}
      </div>

      {result ? (
        <Card className="p-6">
          <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
            <div className="grid gap-3 md:grid-cols-4">
              <div><p className="text-sm text-muted">股票代码</p><p className="text-xl font-semibold">{result.symbol}</p></div>
              <div><p className="text-sm text-muted">股票名称</p><p>{result.name}</p></div>
              <div><p className="text-sm text-muted">当前价格</p><p className="text-xl font-semibold text-primary">{formatCurrency(result.price)}</p></div>
              <div><p className="text-sm text-muted">涨跌幅 / 波动</p><p>{formatPercent(result.changePercent)} · {result.volatilityLevel}</p></div>
            </div>
            <Button onClick={() => { const game = startGame(result, mode); router.push(`/game/${game.id}`); }}>开始游戏</Button>
          </div>
        </Card>
      ) : null}
    </div>
  );
}
