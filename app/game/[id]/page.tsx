'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';
import { GameDashboard } from '@/components/game/dashboard';
import { useGameStore } from '@/lib/store/game-store';
import { useSavesStore } from '@/lib/store/saves-store';

export default function GamePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const currentGame = useGameStore((state) => state.currentGame);
  const loadGame = useGameStore((state) => state.loadGame);
  const resetGame = useGameStore((state) => state.resetGame);
  const hydrate = useSavesStore((state) => state.hydrate);
  const saves = useSavesStore((state) => state.saves);

  useEffect(() => { hydrate(); }, [hydrate]);
  useEffect(() => {
    const found = saves.find((item) => item.id === params.id);
    if (found) loadGame(found);
  }, [params.id, saves, loadGame]);
  useEffect(() => {
    if (currentGame?.status && currentGame.status !== 'active') router.push(`/settlement/${currentGame.id}`);
  }, [currentGame, router]);
  useEffect(() => () => resetGame(), [resetGame]);

  return (
    <AppShell title="游戏主页面" subtitle="Bloomberg Terminal + 游戏面板。左看仓位，中央看图，右手打操作。">
      <GameDashboard />
    </AppShell>
  );
}
