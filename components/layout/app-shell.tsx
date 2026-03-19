import Link from 'next/link';

export function AppShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen px-4 py-6 md:px-6">
      <header className="mx-auto mb-6 flex max-w-7xl items-center justify-between rounded-2xl border border-border bg-card/70 px-5 py-4 shadow-panel">
        <div>
          <Link href="/" className="text-lg font-semibold tracking-wide text-primary">Market Vibe Simulator</Link>
          <p className="text-sm text-muted">{subtitle}</p>
        </div>
        <nav className="flex gap-3 text-sm text-muted">
          <Link href="/">首页</Link>
          <Link href="/games">股票池</Link>
        </nav>
      </header>
      <main className="mx-auto max-w-7xl">
        <div className="mb-4">
          <h1 className="text-2xl font-semibold">{title}</h1>
        </div>
        {children}
      </main>
    </div>
  );
}
