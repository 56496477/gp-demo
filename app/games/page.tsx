'use client';

import { useEffect } from 'react';
import { SaveList } from '@/components/game/save-list';
import { AppShell } from '@/components/layout/app-shell';
import { useSavesStore } from '@/lib/store/saves-store';

export default function GamesPage() {
  const hydrate = useSavesStore((state) => state.hydrate);
  useEffect(() => { hydrate(); }, [hydrate]);

  return (
    <AppShell title="股票池 / 游戏列表" subtitle="管理所有本地存档，继续你的情绪操盘实验。">
      <SaveList />
    </AppShell>
  );
}
