'use client';

import { LayoutShell } from '@/components/game/layout-shell';
import { SettlementPanel } from '@/components/game/settlement-panel';
import { useHydrateApp } from '@/hooks/use-hydrate';
import { useParams } from 'next/navigation';
import { useSavesStore } from '@/stores/saves-store';

export default function SettlementPage() {
  useHydrateApp();
  const params = useParams<{ id: string }>();
  const session = useSavesStore((s) => s.getSave(params.id));

  return <LayoutShell>{session ? <SettlementPanel session={session} /> : <div>结算数据不存在。</div>}</LayoutShell>;
}
