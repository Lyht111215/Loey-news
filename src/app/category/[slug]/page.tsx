'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, RefreshCw, BarChart3 } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { NewsCard } from '@/components/NewsCard';
import { CategoryCalendar } from '@/components/CategoryCalendar';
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
}

export default function CategoryPage() {
  const params = useParams();
  const slug = params.slug as string;
  const categoryName = CATEGORY_SLUG_TO_NAME[slug] || slug;

  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetching, setFetching] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [availableDates, setAvailableDates] = useState<string[]>([]);
  const [statsOpen, setStatsOpen] = useState(false);
  const [sourceErrors, setSourceErrors] = useState<string[]>([]);
  const { getVote, vote } = useFeedback();

  // Get today's date in China timezone
  const getToday = () => {
    const now = new Date();
    const china = new Date(now.getTime() + 8 * 60 * 60 * 1000);
    return china.toISOString().slice(0, 10);
  };

  const fetchNews = useCallback(async (date?: string, force = false) => {
    const targetDate = date || getToday();
    setSelectedDate(targetDate);

    if (force) {
      setFetching(true);
    }

    try {
      // First trigger the news fetch API
      const newsRes = await fetch(`/api/news?category=${encodeURIComponent(categoryName)}${force ? '&force=true' : ''}`);
      const newsJson = await newsRes.json();

      if (targetDate === getToday()) {
        // Today's data comes from the news API
        if (newsJson.success) {
          setNews(newsJson.data || []);
        }
      } else {
        // Historical data comes from archive API
        const archiveRes = await fetch(
          `/api/archive?category=${encodeURIComponent(categoryName)}&date=${targetDate}`
        );
        const archiveJson = await archiveRes.json();
        if (archiveJson.success) {
          setNews(archiveJson.data || []);
        }
      }

      // Get stats for available dates
      const statsRes = await fetch('/api/stats');
      const statsJson = await statsRes.json();
      if (statsJson.success) {
        setAvailableDates(statsJson.data.availableDates || []);
      }
    } catch (err) {
      console.error('Failed to fetch news:', err);
      setSourceErrors(['数据加载失败，请稍后重试']);
    } finally {
      setLoading(false);
      setFetching(false);
    }
  }, [categoryName]);

  useEffect(() => {
    setLoading(true);
    fetchNews();
  }, [fetchNews]);

  const handleDateSelect = (date: string) => {
    fetchNews(date);
  };

  const handleRefresh = () => {
    fetchNews(getToday(), true);
  };

  const isToday = selectedDate === getToday();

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
        <div className="flex flex-col lg:flex-row gap-6">
          {/* News list */}
          <div className="flex-1 min-w-0">
            {/* Date indicator */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className={`seal-badge ${!isToday ? 'opacity-70' : ''}`}>
                  {selectedDate}
                </span>
                {!isToday && (
                  <button
                    onClick={() => fetchNews(getToday())}
                    className="text-xs text-loey-red hover:underline"
                  >
                    回到今天
                  </button>
                )}
              </div>
              <span className="text-xs text-loey-muted">
                共 {news.length} 条
              </span>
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
                <p className="text-loey-muted text-sm">
                  {isToday ? '该类别今日暂无新闻推送' : `该类别在 ${selectedDate} 暂无新闻记录`}
                </p>
                {sourceErrors.length > 0 && (
                  <div className="mt-4 space-y-1">
                    {sourceErrors.map((err, i) => (
                      <p key={i} className="text-xs text-loey-red/70">{err}</p>
                    ))}
                  </div>
                )}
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

          {/* Calendar sidebar */}
          <div className="lg:w-72 shrink-0">
            <div className="sticky top-20">
              <h3 className="text-sm font-medium text-loey-ink mb-3 flex items-center gap-2">
                <span className="w-1 h-4 bg-loey-red rounded-full" />
                日期回溯
              </h3>
              <CategoryCalendar
                availableDates={availableDates}
                selectedDate={selectedDate}
                onSelectDate={handleDateSelect}
              />
              <p className="text-xs text-loey-muted mt-3 leading-relaxed">
                点击日历上有标记的日期，查看该日推送的新闻。
              </p>
            </div>
          </div>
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
