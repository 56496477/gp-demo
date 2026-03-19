import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { GamePhase, RetailMood } from '@/lib/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number) {
  return new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY', maximumFractionDigits: 2 }).format(value);
}

export function formatPercent(value: number) {
  return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
}

export function clamp(value: number, min = 0, max = 100) {
  return Math.min(max, Math.max(min, value));
}

export function uid(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

export function getPhaseByTurn(turn: number): GamePhase {
  if (turn <= 4) return '集合竞价';
  if (turn <= 8) return '早盘发酵';
  if (turn <= 12) return '午间博弈';
  if (turn <= 16) return '尾盘决战';
  return '收盘结算';
}

export function getTimeLabel(turn: number) {
  const labels = ['09:26', '09:28', '09:30', '09:35', '09:50', '10:10', '10:35', '11:00', '11:20', '11:30', '13:10', '13:45', '14:00', '14:20', '14:35', '14:45', '14:52', '14:56', '14:59', '15:00'];
  return labels[Math.max(0, Math.min(labels.length - 1, turn - 1))] ?? '15:00';
}

export function moodLabel(score: number): RetailMood {
  if (score >= 82) return '疯狂';
  if (score >= 65) return '亢奋';
  if (score >= 45) return '观望';
  if (score >= 25) return '谨慎';
  return '冰点';
}
