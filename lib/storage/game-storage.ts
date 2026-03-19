import { GameSession } from '@/lib/types';

const SESSION_KEY = 'monster-stock-sim:session';
const RECENTS_KEY = 'monster-stock-sim:recent';

export function saveSession(session: GameSession) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function loadSession() {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(SESSION_KEY);
  return raw ? (JSON.parse(raw) as GameSession) : null;
}

export function clearSession() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(SESSION_KEY);
}

export function pushRecent(symbol: { symbol: string; name: string }) {
  if (typeof window === 'undefined') return;
  const raw = localStorage.getItem(RECENTS_KEY);
  const list = raw ? (JSON.parse(raw) as { symbol: string; name: string }[]) : [];
  const next = [symbol, ...list.filter((item) => item.symbol !== symbol.symbol)].slice(0, 5);
  localStorage.setItem(RECENTS_KEY, JSON.stringify(next));
}

export function loadRecents() {
  if (typeof window === 'undefined') return [] as { symbol: string; name: string }[];
  const raw = localStorage.getItem(RECENTS_KEY);
  return raw ? (JSON.parse(raw) as { symbol: string; name: string }[]) : [];
}
