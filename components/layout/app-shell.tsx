import Link from 'next/link';
import { ReactNode } from 'react';

export function AppShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#020611] px-3 py-4 text-white md:px-6 md:py-6">
      <header className="mx-auto mb-6 flex max-w-7xl flex-col gap-4 rounded-3xl border border-white/10 bg-[#07111f]/85 px-5 py-4 shadow-[0_0_0_1px_rgba(17,211,255,0.08),0_20px_80px_rgba(0,0,0,0.35)] backdrop-blur md:flex-row md:items-center md:justify-between">
        <div>
          <p className="mb-1 text-[11px] uppercase tracking-[0.38em] text-cyan-300/80">A Share Demon King Simulator</p>
          <Link href="/" className="text-2xl font-black tracking-wide text-[#5bf6ff]">《A股妖王模拟器》</Link>
          <p className="mt-1 text-sm text-slate-400">{subtitle}</p>
        </div>
        <nav className="flex items-center gap-3 text-sm text-slate-300">
          <Link href="/" className="rounded-full border border-white/10 px-3 py-1.5 hover:border-cyan-400/50">首页</Link>
          <Link href="/games" className="rounded-full border border-white/10 px-3 py-1.5 hover:border-cyan-400/50">最近战绩</Link>
        </nav>
      </header>
      <main className="mx-auto max-w-7xl">
        <div className="mb-5">
          <h1 className="text-2xl font-bold md:text-3xl">{title}</h1>
        </div>
        {children}
      </main>
    </div>
  );
}
