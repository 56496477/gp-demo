import { AppShell } from '@/components/layout/app-shell';
import { QuoteSearch } from '@/components/game/quote-search';

export default function HomePage() {
  return (
    <AppShell title="首页" subtitle="输入真实股票代码，读取当前价格作为游戏开局参考数据。">
      <QuoteSearch />
    </AppShell>
  );
}
