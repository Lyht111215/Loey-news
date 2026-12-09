'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, RefreshCw, BarChart3, Search, Calendar } from 'lucide-react';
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

interface DateInfo {
  date: string;
  count: number;
}

// 简单的日历组件
function CategoryCalendar({
  selectedDate,
  availableDates,
  onDateChange,
}: {
  selectedDate: string;
  availableDates: DateInfo[];
  onDateChange: (date: string) => void;
}) {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const d = new Date(selectedDate + 'T00:00:00');
    return { year: d.getFullYear(), month: d.getMonth() };
  });

  const dateMap = new Map(availableDates.map(d => [d.date, d.count]));

  const daysInMonth = new Date(currentMonth.year, currentMonth.month + 1, 0).getDate();
  const firstDayOfWeek = new Date(currentMonth.year, currentMonth.month, 1).getDay();

  const days: (number | null)[] = [];
  for (let i = 0; i < firstDayOfWeek; i++) days.push(null);
  for (let i = 1; i <= daysInMonth; i++) days.push(i);

  const prevMonth = () => {
    setCurrentMonth(prev => {
      if (prev.month === 0) return { year: prev.year - 1, month: 11 };
      return { year: prev.year, month: prev.month - 1 };
    });
  };

  const nextMonth = () => {
    setCurrentMonth(prev => {
      if (prev.month === 11) return { year: prev.year + 1, month: 0 };
      return { year: prev.year, month: prev.month + 1 };
    });
  };

  const formatDate = (day: number) => {
    return `${currentMonth.year}-${String(currentMonth.month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="bg-white border border-loey-border rounded-md p-4">
      <div className="flex items-center justify-between mb-3">
        <button onClick={prevMonth} className="p-1 hover:text-loey-red transition-colors text-sm">
          &lt;
        </button>
        <span className="text-sm font-medium text-loey-ink">
          {currentMonth.year}年{currentMonth.month + 1}月
        </span>
        <button onClick={nextMonth} className="p-1 hover:text-loey-red transition-colors text-sm">
          &gt;
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs">
        {['日', '一', '二', '三', '四', '五', '六'].map(d => (
          <div key={d} className="py-1 text-loey-muted font-medium">{d}</div>
        ))}
        {days.map((day, i) => {
          if (day === null) return <div key={`empty-${i}`} />;
          const dateStr = formatDate(day);
          const count = dateMap.get(dateStr);
          const hasData = count !== undefined;
          const isSelected = dateStr === selectedDate;
          const isToday = dateStr === today;

          return (
            <button
              key={dateStr}
              disabled={!hasData}
              onClick={() => hasData && onDateChange(dateStr)}
              className={`
                py-1.5 rounded text-xs relative transition-all
                ${isSelected
                  ? 'bg-loey-red text-white font-semibold'
                  : hasData
                    ? 'hover:bg-loey-bg text-loey-ink cursor-pointer'
                    : 'text-loey-border cursor-not-allowed'
                }
                ${isToday && !isSelected ? 'ring-1 ring-loey-red/30' : ''}
              `}
            >
              {day}
              {hasData && !isSelected && (
                <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-loey-red" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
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
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    const now = new Date();
    const shanghaiTime = new Date(now.getTime() + 8 * 60 * 60 * 1000);
    return shanghaiTime.toISOString().split('T')[0];
  });
  const [availableDates, setAvailableDates] = useState<DateInfo[]>([]);
  const { getVote, vote } = useFeedback();

  // 移动新闻到其他板块
  const handleMove = async (url: string, fromCategory: string, toCategory: string) => {
    try {
      const res = await fetch('/api/mapping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, fromCategory, toCategory, type: 'move' }),
      });
      const json = await res.json();
      if (json.success) {
        // 从当前列表中移除该新闻
        setNews(prev => prev.filter(item => item.url !== url));
      }
    } catch (err) {
      console.error('Move failed:', err);
    }
  };

  // 复制新闻到其他板块
  const handleCopy = async (url: string, fromCategory: string, toCategory: string) => {
    try {
      const res = await fetch('/api/mapping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, fromCategory, toCategory, type: 'copy' }),
      });
      const json = await res.json();
      if (json.success) {
        // 复制操作不需要从当前列表移除
      }
    } catch (err) {
      console.error('Copy failed:', err);
    }
  };

  // 获取可用日期列表
  const fetchAvailableDates = useCallback(async () => {
    try {
      const res = await fetch(`/api/archive?category=${encodeURIComponent(categoryName)}&dates_only=true`);
      const json = await res.json();
      if (json.success) {
        setAvailableDates(json.dates || []);
      }
    } catch (err) {
      console.error('Failed to fetch dates:', err);
    }
  }, [categoryName]);

  // 获取新闻（支持按日期查询）
  const fetchNews = useCallback(async (date: string, force = false) => {
    if (force) {
      setFetching(true);
    }

    try {
      // 如果是今天，先触发抓取
      const today = new Date().toISOString().split('T')[0];
      if (date === today) {
        const newsRes = await fetch(`/api/news?category=${encodeURIComponent(categoryName)}${force ? '&force=true' : ''}`);
        const newsJson = await newsRes.json();
        if (newsJson.success) {
          setNews(newsJson.data || []);
          if (newsJson.fetchTime) {
            setLastFetchTime(newsJson.fetchTime);
          }
        }
      } else {
        // 查询历史日期
        const archiveRes = await fetch(`/api/archive?category=${encodeURIComponent(categoryName)}&date=${date}`);
        const archiveJson = await archiveRes.json();
        if (archiveJson.success) {
          setNews(archiveJson.data || []);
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
    fetchAvailableDates();
    fetchNews(selectedDate);
  }, [fetchAvailableDates, fetchNews, selectedDate]);

  const handleRefresh = () => {
    const today = new Date().toISOString().split('T')[0];
    setSelectedDate(today);
    fetchNews(today, true);
    fetchAvailableDates();
  };

  const handleDateChange = (date: string) => {
    setSelectedDate(date);
  };

  const isToday = selectedDate === new Date().toISOString().split('T')[0];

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
              className="p-1.5 rounded border border-loey-border text-loey-muted hover:text-loey-red hover:border-loey-red transition-colors disabled:opacity-50"
              title="刷新抓取"
            >
              <RefreshCw size={15} className={fetching ? 'animate-spin' : ''} />
            </button>
            <button
              onClick={() => setStatsOpen(true)}
              className="p-1.5 rounded border border-loey-border text-loey-muted hover:text-loey-red hover:border-loey-red transition-colors"
              title="数据统计"
            >
              <BarChart3 size={15} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* 新闻列表 */}
          <div className="flex-1 min-w-0">
            {/* 日期显示 */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Calendar size={16} className="text-loey-muted" />
                <span className="text-sm text-loey-ink font-medium">
                  {isToday ? '今日实时' : selectedDate}
                </span>
                {isToday && lastFetchTime && (
                  <span className="text-xs text-loey-muted">
                    · 更新于 {lastFetchTime}
                  </span>
                )}
              </div>
              <span className="text-xs text-loey-muted">
                共 {news.length} 条
              </span>
            </div>

            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="bg-white border border-loey-border rounded-md p-5 animate-pulse">
                    <div className="h-4 bg-loey-bg rounded w-16 mb-3" />
                    <div className="h-5 bg-loey-bg rounded w-3/4 mb-2" />
                    <div className="h-4 bg-loey-bg rounded w-1/2" />
                  </div>
                ))}
              </div>
            ) : news.length === 0 ? (
              <div className="bg-white border border-loey-border rounded-md p-12 text-center">
                <p className="text-loey-muted text-sm">
                  {isToday ? '暂无实时新闻，点击刷新按钮抓取' : '该日期暂无新闻数据'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {news.map(item => (
                  <NewsCard
                    key={item.id}
                    item={item}
                    currentVote={getVote(item.url)}
                    onVote={(url, category, type) => vote(url, category, type)}
                    onMove={handleMove}
                    onCopy={handleCopy}
                  />
                ))}
              </div>
            )}
          </div>

          {/* 日历侧栏 */}
          <aside className="lg:w-72 shrink-0">
            <div className="sticky top-24">
              <h3 className="text-sm font-medium text-loey-ink mb-3 flex items-center gap-2">
                <Calendar size={14} className="text-loey-red" />
                日期回溯
              </h3>
              <CategoryCalendar
                selectedDate={selectedDate}
                availableDates={availableDates}
                onDateChange={handleDateChange}
              />
              <p className="mt-3 text-xs text-loey-muted leading-relaxed">
                点击有标记的日期查看该日新闻
              </p>
            </div>
          </aside>
        </div>
      </main>

      {/* 统计面板 */}
      <StatsPanel isOpen={statsOpen} onToggle={() => setStatsOpen(!statsOpen)} />
    </div>
  );
}
