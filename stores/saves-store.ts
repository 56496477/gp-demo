'use client';

import { create } from 'zustand';
import { GameSession } from '@/lib/types';
import { loadSaves, persistSaves } from '@/lib/storage';

interface SavesStore {
  saves: GameSession[];
  hydrated: boolean;
  hydrate: () => void;
  upsertSave: (session: GameSession) => void;
  removeSave: (id: string) => void;
  getSave: (id: string) => GameSession | undefined;
}

export const useSavesStore = create<SavesStore>((set, get) => ({
  saves: [],
  hydrated: false,
  hydrate: () => set({ saves: loadSaves(), hydrated: true }),
  upsertSave: (session) => {
    const current = get().saves.filter((item) => item.id !== session.id);
    const saves = [session, ...current].slice(0, 12);
    persistSaves(saves);
    set({ saves });
  },
  removeSave: (id) => {
    const saves = get().saves.filter((item) => item.id !== id);
    persistSaves(saves);
    set({ saves });
  },
  getSave: (id) => get().saves.find((item) => item.id === id),
}));
