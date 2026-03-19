import Link from 'next/link';
import { ReactNode } from 'react';

export function LayoutShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-grid terminal-grid">
      <header className="border-b border-border/80 bg-black/40 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-neon/80">Market Vibe Simulator</p>
            <h1 className="text-lg font-semibold text-text">市场情绪博弈模拟器</h1>
          </div>
          <nav className="flex gap-3 text-sm text-muted">
            <Link href="/">首页</Link>
            <Link href="/games">游戏列表</Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">{children}</main>
    </div>
  );
}
