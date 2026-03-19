'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Card, Badge } from '@/components/ui/primitives';
import { formatCurrency, formatPercent } from '@/lib/utils';
import { useQuoteStore } from '@/stores/quote-store';
import { useGameStore } from '@/stores/game-store';

export function SearchPanel() {
  const router = useRouter();
  const [mode, setMode] = useState<'sandbox' | 'target'>('sandbox');
  const { query, setQuery, search, loading, result, recent } = useQuoteStore();
  const createSession = useGameStore((s) => s.createSession);

  return (
    <div className="space-y-6">
      <Card className="mx-auto max-w-3xl p-6 sm:p-8">
        <div className="mb-6 text-center">
          <p className="text-sm text-neon">金融终端皮肤 + 情绪策略博弈</p>
          <h2 className="mt-2 text-3xl font-semibold">输入真实股票代码，开启你的市场剧本</h2>
          <p className="mt-2 text-sm text-muted">仅使用当前价格作为开局参考。后续涨跌、事件、散户行为都发生在游戏内。</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input value={query} onChange={(e) => setQuery(e.target.value.toUpperCase())} placeholder="例如 NVDA / TSLA / AAPL" className="h-12 flex-1 rounded-xl border border-border bg-black/30 px-4 outline-none ring-0 placeholder:text-muted" />
          <button onClick={() => void search()} className="h-12 rounded-xl bg-neon px-6 font-medium text-black">{loading ? '读取中...' : '搜索股票'}</button>
        </div>
        <div className="mt-4 flex gap-3">
          <button onClick={() => setMode('sandbox')} className={`rounded-xl px-4 py-2 text-sm ${mode === 'sandbox' ? 'bg-neon text-black' : 'bg-white/5 text-text'}`}>沙盒模式</button>
          <button onClick={() => setMode('target')} className={`rounded-xl px-4 py-2 text-sm ${mode === 'target' ? 'bg-gold text-black' : 'bg-white/5 text-text'}`}>目标净值模式</button>
        </div>
      </Card>

      <Card>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-lg font-semibold">最近玩过 / 默认演示股票</h3>
          <Badge className="text-neon">Mock Quote Service</Badge>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {recent.map((quote) => (
            <button key={quote.symbol} onClick={() => setQuery(quote.symbol)} className="rounded-xl border border-border bg-black/20 p-4 text-left transition hover:border-neon/50">
              <div className="flex items-center justify-between"><span className="font-semibold">{quote.symbol}</span><Badge>{quote.volatilityLevel}波动</Badge></div>
              <p className="mt-2 text-sm text-muted">{quote.name}</p>
              <p className="mt-4 text-xl font-semibold text-text">{formatCurrency(quote.price)}</p>
              <p className={quote.changePercent >= 0 ? 'text-neon' : 'text-danger'}>{formatPercent(quote.changePercent)}</p>
            </button>
          ))}
        </div>
      </Card>

      {result && (
        <Card className="mx-auto max-w-3xl">
          <div className="grid gap-4 md:grid-cols-[1.4fr,0.8fr]">
            <div>
              <div className="flex items-center gap-3">
                <h3 className="text-2xl font-semibold">{result.symbol}</h3>
                <Badge className="text-gold">{result.marketCapHint}</Badge>
                <Badge className={result.changePercent >= 0 ? 'text-neon' : 'text-danger'}>{result.volatilityLevel}波动</Badge>
              </div>
              <p className="mt-2 text-muted">{result.name}</p>
              <div className="mt-6 grid grid-cols-2 gap-4">
                <div><p className="text-xs text-muted">当前价格</p><p className="text-2xl font-semibold">{formatCurrency(result.price)}</p></div>
                <div><p className="text-xs text-muted">涨跌幅</p><p className={`text-2xl font-semibold ${result.changePercent >= 0 ? 'text-neon' : 'text-danger'}`}>{formatPercent(result.changePercent)}</p></div>
              </div>
            </div>
            <div className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-black/20 p-4">
              <div>
                <p className="text-xs text-muted">游戏模式</p>
                <p className="text-lg font-semibold">{mode === 'sandbox' ? '沙盒模式' : '目标净值模式'}</p>
              </div>
              <button
                onClick={() => {
                  const id = createSession(result, mode);
                  router.push(`/game/${id}`);
                }}
                className="rounded-xl bg-neon px-4 py-3 font-semibold text-black"
              >
                开始游戏
              </button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
