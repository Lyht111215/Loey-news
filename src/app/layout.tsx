import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Loey - 真实可溯源的中文新闻聚合',
  description: 'Loey 新闻推送：不造假、不改写、每条可溯源。聚合23个数据源的中文热点新闻。',
  keywords: ['Loey', '新闻', '新闻聚合', '中文新闻', '热点新闻', 'RSS'],
  openGraph: {
    title: 'Loey - 真实可溯源的中文新闻聚合',
    description: '不造假、不改写、每条可溯源。聚合23个数据源的中文热点新闻。',
    locale: 'zh_CN',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className="antialiased">{children}</body>
    </html>
  );
}
