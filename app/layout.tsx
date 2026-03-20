import './globals.css';
import { ReactNode } from 'react';

export const metadata = {
  title: '给地球种四季',
  description: '一个温柔、轻盈、可持续种下四季的交互艺术作品。',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
