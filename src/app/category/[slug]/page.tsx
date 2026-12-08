'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, RefreshCw, BarChart3, Search } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { NewsCard } from '@/components/NewsCard';
import { StatsPanel } from '@/components/StatsPanel';
import { useFeedback } from '@/hooks/useFeedback';
import { CATEGORY_SLUG_TO_NAME } from '@/lib/categories';

interface NewsItem {
  id: number;
  url_hash: string;
  url: string;
  title: string;
  summary: string | null;
  source: string;
  category: string;
  sub_category: string | null;
  publish_time: string | null;
  fetch_date: string;
  fetch_time: string | null;
}

export default function CategoryPage() {
  const params = useParams();
  const slug = params.slug as string;
  const categoryName = CATEGORY_SLUG_TO_NAME[slug] || slug;

  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetching, setFetching] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [lastFetchTime, setLastFetchTime] = useState<string>('');
  const { getVote, vote } = useFeedback();

  const fetchNews = useCallback(async (force = false) => {
    if (force) {
      setFetching(true);
    }

    try {
      const newsRes = await fetch(`/api/news?category=${encodeURIComponent(categoryName)}${force ? '&force=true' : ''}`);
      const newsJson = await newsRes.json();

      if (newsJson.success) {
        setNews(newsJson.data || []);
        if (newsJson.fetchTime) {
          setLastFetchTime(newsJson.fetchTime);
        }
      }
    } catch (err) {
      console.error('Failed to fetch news:', err);
    } finally {
      setLoading(false);
      setFetching(false);
    }
  }, [categoryName]);

  useEffect(() => {
    setLoading(true);
    fetchNews();
  }, [fetchNews]);

  const handleRefresh = () => {
    fetchNews(true);
  };

  return (
    <div className="min-h-screen bg-loey-bg">
      {/* Header */}
      <header className="border-b border-loey-border bg-white/80 backdrop-blur-sm sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="flex items-center gap-1.5 text-sm text-loey-muted hover:text-loey-red transition-colors"
            >
              <ArrowLeft size={16} />
              <span>首页</span>
            </Link>
            <span className="text-loey-border">|</span>
            <div className="flex items-center gap-2">
              <Logo variant={3} size={28} />
              <h1 className="text-base font-serif font-semibold text-loey-ink">{categoryName}</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/search"
              className="p-1.5 rounded border border-loey-border text-loey-muted hover:text-loey-red hover:border-loey-red transition-colors"
              title="搜索"
            >
              <Search size={15} />
            </Link>
            <button
              onClick={handleRefresh}
              disabled={fetching}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-loey-border text-xs text-loey-muted hover:text-loey-red hover:border-loey-red transition-colors disabled:opacity-50"
            >
              <RefreshCw size={13} className={fetching ? 'animate-spin' : ''} />
              <span>{fetching ? '抓取中...' : '刷新数据'}</span>
            </button>
            <button
              onClick={() => setStatsOpen(true)}
              className="p-1.5 rounded border border-loey-border text-loey-muted hover:text-loey-red hover:border-loey-red transition-colors"
            >
              <BarChart3 size={15} />
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-6xl mx-auto px-4 py-6">
        <div className="flex-1">
          {/* Realtime indicator */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <span className="seal-badge">今日实时</span>
              <span className="text-xs text-loey-muted flex items-center gap-1">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                仅展示30分钟内发布的新闻
              </span>
            </div>
            <div className="flex items-center gap-3">
              {lastFetchTime && (
                <span className="text-xs text-loey-muted">
                  上次抓取: {lastFetchTime.split(' ')[1]}
                </span>
              )}
              <span className="text-xs text-loey-muted">
                共 {news.length} 条
              </span>
            </div>
          </div>

          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="bg-white border border-loey-border rounded p-5 animate-pulse">
                  <div className="h-4 bg-loey-bg rounded w-16 mb-3" />
                  <div className="h-5 bg-loey-bg rounded w-3/4 mb-2" />
                  <div className="h-3 bg-loey-bg rounded w-full mb-1" />
                  <div className="h-3 bg-loey-bg rounded w-2/3" />
                </div>
              ))}
            </div>
          ) : news.length === 0 ? (
            <div className="bg-white border border-loey-border rounded-lg p-12 text-center">
              <p className="text-loey-muted text-sm mb-2">
                当前暂无30分钟内发布的实时新闻
              </p>
              <p className="text-xs text-loey-muted/70">
                请点击「刷新数据」重新抓取，或稍后再来查看
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {news.map((item) => (
                <NewsCard
                  key={item.id}
                  item={item}
                  currentVote={getVote(item.url)}
                  onVote={vote}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-loey-border mt-8">
        <div className="max-w-6xl mx-auto px-4 py-4 text-center text-xs text-loey-muted">
          Loey 新闻推送 — 不造假、不改写、每条可溯源
        </div>
      </footer>

      {/* Stats Panel */}
      <StatsPanel isOpen={statsOpen} onClose={() => setStatsOpen(false)} />
    </div>
  );
}
