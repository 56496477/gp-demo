import './globals.css';
import { ReactNode } from 'react';

export const metadata = {
  title: 'Market Vibe Simulator',
  description: '暗黑交易终端风格的市场情绪博弈模拟器',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN" className="dark">
      <body>{children}</body>
    </html>
  );
}
