'use client';

import { LayoutShell } from '@/components/game/layout-shell';
import { GameList } from '@/components/game/game-list';
import { useHydrateApp } from '@/hooks/use-hydrate';

export default function GamesPage() {
  useHydrateApp();
  return (
    <LayoutShell>
      <GameList />
    </LayoutShell>
  );
}
