'use client';

import { useEffect } from 'react';
import { SaveList } from '@/components/game/save-list';
import { AppShell } from '@/components/layout/app-shell';
import { useSavesStore } from '@/lib/store/saves-store';

export default function GamesPage() {
  const hydrate = useSavesStore((state) => state.hydrate);
  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return (
    <AppShell title="最近战绩 / 本地存档" subtitle="所有战绩仅保存在浏览器 localStorage，方便继续挑战、复盘节目效果和做短视频素材。">
      <SaveList />
    </AppShell>
  );
}
