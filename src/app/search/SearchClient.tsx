'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, Calendar } from 'lucide-react';
import { NewsCard } from '@/components/NewsCard';
import { useFeedback } from '@/hooks/useFeedback';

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

function SearchContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const { getVote, vote } = useFeedback();

  const doSearch = useCallback(async (q: string) => {
    if (!q.trim()) return;
    setLoading(true);
    setSearched(true);

    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q.trim())}&limit=100`);
      const json = await res.json();
      if (json.success) {
        setResults(json.data || []);
      }
    } catch (err) {
      console.error('Search failed:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const q = searchParams.get('q') || '';
    setQuery(q);
    if (q) {
      doSearch(q);
    }
  }, [searchParams, doSearch]);

  const handleMove = async (url: string, fromCategory: string, toCategory: string) => {
    try {
      const res = await fetch('/api/mapping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, fromCategory, toCategory, type: 'move' }),
      });
      const json = await res.json();
      if (json.success) {
        setResults(prev => prev.filter(item => item.url !== url));
      }
    } catch (err) {
      console.error('Move failed:', err);
    }
  };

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
      doSearch(query.trim());
    }
  };

  const groupedResults = results.reduce((groups, item) => {
    const date = item.fetch_date;
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(item);
    return groups;
  }, {} as Record<string, NewsItem[]>);

  const sortedDates = Object.keys(groupedResults).sort((a, b) => b.localeCompare(a));

  return (
    <>
      <form onSubmit={handleSubmit} className="mb-8">
        <div className="relative">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="输入关键词搜索所有历史新闻..."
            className="w-full px-4 py-3 pl-11 bg-white border border-loey-border rounded-md text-loey-ink placeholder:text-loey-muted/60 focus:outline-none focus:border-loey-red transition-colors"
            autoFocus
          />
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-loey-muted" />
          <button
            type="submit"
            className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-1.5 bg-loey-red text-white text-sm rounded hover:bg-loey-red/90 transition-colors"
          >
            搜索
          </button>
        </div>
      </form>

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
      ) : searched && results.length === 0 ? (
        <div className="bg-white border border-loey-border rounded-md p-12 text-center">
          <p className="text-loey-muted text-sm">未找到与「{query}」相关的新闻</p>
        </div>
      ) : sortedDates.length > 0 ? (
        <div className="space-y-8">
          <p className="text-sm text-loey-muted">
            共找到 <span className="text-loey-red font-medium">{results.length}</span> 条结果
          </p>
          {sortedDates.map(date => (
            <div key={date}>
              <div className="flex items-center gap-2 mb-4 pb-2 border-b border-loey-border">
                <Calendar size={14} className="text-loey-red" />
                <span className="text-sm font-medium text-loey-ink">{date}</span>
                <span className="text-xs text-loey-muted">({groupedResults[date].length} 条)</span>
              </div>
              <div className="space-y-4">
                {groupedResults[date].map(item => (
                  <NewsCard
                    key={item.id}
                    item={item}
                    currentVote={getVote(item.url)}
                    onVote={vote}
                    onMove={handleMove}
                    onCopy={handleCopy}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-loey-border rounded-md p-12 text-center">
          <p className="text-loey-muted text-sm">输入关键词开始搜索</p>
        </div>
      )}
    </>
  );
}

export default function SearchPageClient() {
  return (
    <React.Suspense fallback={
      <div className="space-y-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="bg-white border border-loey-border rounded-md p-5 animate-pulse">
            <div className="h-4 bg-loey-bg rounded w-16 mb-3" />
            <div className="h-5 bg-loey-bg rounded w-3/4 mb-2" />
            <div className="h-4 bg-loey-bg rounded w-1/2" />
          </div>
        ))}
      </div>
    }>
      <SearchContent />
    </React.Suspense>
  );
}
