'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { GameDashboard } from '@/components/game/dashboard';
import { AppShell } from '@/components/layout/app-shell';
import { useGameStore } from '@/lib/store/game-store';
import { useQuoteStore } from '@/lib/store/quote-store';
import { useSavesStore } from '@/lib/store/saves-store';

export default function GamePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const hydrate = useSavesStore((state) => state.hydrate);
  const saves = useSavesStore((state) => state.saves);
  const loadGame = useGameStore((state) => state.loadGame);
  const currentGame = useGameStore((state) => state.currentGame);
  const hydrateTuning = useGameStore((state) => state.hydrateTuning);
  const loadHistory = useQuoteStore((state) => state.loadHistory);

  useEffect(() => {
    hydrate();
    hydrateTuning();
  }, [hydrate, hydrateTuning]);

  useEffect(() => {
    const found = saves.find((item) => item.id === params.id);
    if (found) {
      loadGame(found);
      loadHistory(found.symbol);
    }
  }, [params.id, saves, loadGame, loadHistory]);

  useEffect(() => {
    if (currentGame && currentGame.status !== 'active') {
      router.push(`/settlement/${currentGame.id}`);
    }
  }, [currentGame, router]);

  return (
    <AppShell title="A股情绪战场" subtitle="左看账户与监管，中间盯图和弹幕，右手连续点火，把这只票打成全场妖王。">
      <GameDashboard />
    </AppShell>
  );
}
