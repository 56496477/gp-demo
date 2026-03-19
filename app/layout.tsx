import './globals.css';
import { ReactNode } from 'react';

export const metadata = {
  title: 'A股妖王模拟器',
  description: '基于真实A股开局价格的市场情绪模拟游戏',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN" className="dark">
      <body>{children}</body>
    </html>
  );
}
