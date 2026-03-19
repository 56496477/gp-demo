'use client';

import { useEffect } from 'react';
import { useParams } from 'next/navigation';
import { SettlementPanel } from '@/components/game/settlement-panel';
import { AppShell } from '@/components/layout/app-shell';
import { useGameStore } from '@/lib/store/game-store';
import { useSavesStore } from '@/lib/store/saves-store';

export default function SettlementPage() {
  const params = useParams<{ id: string }>();
  const hydrate = useSavesStore((state) => state.hydrate);
  const saves = useSavesStore((state) => state.saves);
  const loadGame = useGameStore((state) => state.loadGame);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    const found = saves.find((item) => item.id === params.id);
    if (found) loadGame(found);
  }, [params.id, saves, loadGame]);

  return (
    <AppShell title="收盘结算" subtitle="复盘你这局到底是地天板神话，还是监管高压下的节目事故。">
      <SettlementPanel />
    </AppShell>
  );
}
