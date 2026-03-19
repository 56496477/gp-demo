'use client';

import { LayoutShell } from '@/components/game/layout-shell';
import { SearchPanel } from '@/components/game/search-panel';
import { useHydrateApp } from '@/hooks/use-hydrate';

export default function HomePage() {
  useHydrateApp();
  return (
    <LayoutShell>
      <SearchPanel />
    </LayoutShell>
  );
}
