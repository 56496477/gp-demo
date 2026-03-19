import { AppShell } from '@/components/layout/app-shell';
import { QuoteSearch } from '@/components/game/quote-search';

export default function HomePage() {
  return (
    <AppShell title="今天，选一只A股，开一局" subtitle="真实 A 股价格只用于开局锚点；之后的涨跌、事件、散户反应与监管压力全部发生在游戏内。">
      <QuoteSearch />
    </AppShell>
  );
}
