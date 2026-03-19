'use client';

import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, Badge } from '@/components/ui/primitives';
import { GameSession } from '@/lib/types';

export function ChartPanel({ session }: { session: GameSession }) {
  return (
    <Card className="h-full min-h-[540px]">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-muted">Price Monitor</p>
          <h3 className="text-xl font-semibold">价格主图</h3>
        </div>
        <Badge className={session.market.currentPrice >= session.market.referencePrice ? 'text-neon' : 'text-danger'}>
          {session.market.currentPrice >= session.market.referencePrice ? '趋势偏强' : '趋势偏弱'}
        </Badge>
      </div>
      <div className="h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={session.history}>
            <XAxis dataKey="turn" stroke="#7f8b9d" />
            <YAxis stroke="#7f8b9d" domain={['auto', 'auto']} />
            <Tooltip contentStyle={{ background: '#0c111d', border: '1px solid #1d2737' }} />
            <Line type="monotone" dataKey="price" stroke="#3dff9c" strokeWidth={3} dot={false} />
            <Line type="monotone" dataKey="heat" stroke="#f6c453" strokeWidth={1.5} dot={false} />
            <Line type="monotone" dataKey="risk" stroke="#ff4d67" strokeWidth={1.5} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-6">
        <h4 className="mb-3 text-sm font-medium text-muted">最近事件流</h4>
        <div className="space-y-3">
          {session.events.slice(0, 5).map((event) => (
            <div key={event.id} className="rounded-xl border border-border bg-black/20 p-3">
              <div className="flex items-center justify-between"><p className="font-medium">{event.title}</p><Badge>{event.turn} 回合</Badge></div>
              <p className="mt-1 text-sm text-muted">{event.description}</p>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
