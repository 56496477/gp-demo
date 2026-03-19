'use client';

import { Card, Badge, Progress } from '@/components/ui/primitives';
import { GameSession } from '@/lib/types';
import { formatCurrency, formatPercent } from '@/lib/utils';

export function LeftInfoPanel({ session }: { session: GameSession }) {
  const pnl = ((session.market.currentPrice - session.market.referencePrice) / session.market.referencePrice) * 100;
  return (
    <div className="space-y-4">
      <Card>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-muted">股票代码</p>
            <h2 className="text-2xl font-semibold">{session.symbol}</h2>
          </div>
          <Badge className={pnl >= 0 ? 'text-neon' : 'text-danger'}>{formatPercent(pnl)}</Badge>
        </div>
        <p className="mt-2 text-sm text-muted">{session.stockName}</p>
        <div className="mt-5 grid gap-3 text-sm">
          <Metric label="当前股价" value={formatCurrency(session.market.currentPrice)} highlight />
          <Metric label="玩家净值" value={formatCurrency(session.player.netWorth)} highlight />
          <Metric label="现金" value={formatCurrency(session.player.cash)} />
          <Metric label="持仓" value={`${session.player.holdings} 股`} />
          <Metric label="平均成本" value={formatCurrency(session.player.avgCost)} />
          <Metric label="影响力" value={`${session.player.influence.toFixed(0)}`} />
        </div>
      </Card>
      <Card>
        <h3 className="mb-4 text-lg font-semibold">情绪与风险</h3>
        <div className="space-y-4">
          <div>
            <div className="mb-2 flex items-center justify-between"><span className="text-sm text-muted">监管风险</span><span className="text-danger">{session.market.regulatoryRisk.toFixed(0)}</span></div>
            <Progress value={session.market.regulatoryRisk} indicatorClassName="bg-danger" />
          </div>
          <div>
            <div className="mb-2 flex items-center justify-between"><span className="text-sm text-muted">市场热度</span><span className="text-gold">{session.market.heat.toFixed(0)}</span></div>
            <Progress value={session.market.heat} indicatorClassName="bg-gold" />
          </div>
          <div className="rounded-xl border border-border bg-black/20 p-3">
            <p className="text-xs text-muted">散户情绪</p>
            <p className="mt-2 text-lg font-semibold">{session.market.mood}</p>
          </div>
        </div>
      </Card>
    </div>
  );
}

function Metric({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return <div className="flex items-center justify-between rounded-xl border border-border bg-black/20 px-3 py-2"><span className="text-muted">{label}</span><span className={highlight ? 'font-semibold text-neon' : 'font-medium'}>{value}</span></div>;
}
