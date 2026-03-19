'use client';

import { useEffect } from 'react';
import { useQuoteStore } from '@/stores/quote-store';
import { useSavesStore } from '@/stores/saves-store';
import { useGameStore } from '@/stores/game-store';

export function useHydrateApp() {
  const hydrateRecent = useQuoteStore((s) => s.hydrateRecent);
  const hydrateSaves = useSavesStore((s) => s.hydrate);
  const hydrateTuning = useGameStore((s) => s.hydrateTuning);

  useEffect(() => {
    hydrateRecent();
    hydrateSaves();
    hydrateTuning();
  }, [hydrateRecent, hydrateSaves, hydrateTuning]);
}
