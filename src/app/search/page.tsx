'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Search as SearchIcon, X } from 'lucide-react';
import { Logo } from '@/components/Logo';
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

export default function SearchPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialQuery = searchParams.get('q') || '';

  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const { getVote, vote } = useFeedback();

  const performSearch = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults([]);
      setSearched(false);
      return;
    }

    setLoading(true);
    setSearched(true);

    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(searchQuery.trim())}`);
      const json = await res.json();
      if (json.success) {
        setResults(json.data || []);
      } else {
        setResults([]);
      }
    } catch (err) {
      console.error('Search failed:', err);
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialQuery) {
      performSearch(initialQuery);
    }
  }, [initialQuery, performSearch]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
      performSearch(query.trim());
    }
  };

  const handleClear = () => {
    setQuery('');
    setResults([]);
    setSearched(false);
    router.push('/search');
  };

  return (
    <div className="min-h-screen bg-loey-bg">
      {/* Header */}
      <header className="border-b border-loey-border bg-white/80 backdrop-blur-sm sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-sm text-loey-muted hover:text-loey-red transition-colors shrink-0"
          >
            <ArrowLeft size={16} />
            <span>首页</span>
          </Link>
          <span className="text-loey-border">|</span>
          <Logo variant={3} size={28} />
          <h1 className="text-base font-serif font-semibold text-loey-ink">搜索新闻</h1>
        </div>
      </header>

      {/* Search bar */}
      <div className="max-w-3xl mx-auto px-4 pt-8 pb-4">
        <form onSubmit={handleSubmit} className="relative">
          <div className="flex items-center bg-white border border-loey-border rounded-lg overflow-hidden focus-within:border-loey-red/50 transition-colors">
            <SearchIcon size={18} className="ml-4 text-loey-muted shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="输入关键词搜索今日实时新闻..."
              className="flex-1 px-4 py-3 text-sm text-loey-ink bg-transparent outline-none placeholder:text-loey-muted/50"
              autoFocus
            />
            {query && (
              <button
                type="button"
                onClick={handleClear}
                className="p-2 text-loey-muted hover:text-loey-red transition-colors"
              >
                <X size={16} />
              </button>
            )}
            <button
              type="submit"
              className="px-5 py-3 bg-loey-red text-white text-sm font-medium hover:bg-loey-red/90 transition-colors"
            >
              搜索
            </button>
          </div>
        </form>
      </div>

      {/* Results */}
      <main className="max-w-3xl mx-auto px-4 pb-8">
        {loading ? (
          <div className="space-y-4 mt-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="bg-white border border-loey-border rounded p-5 animate-pulse">
                <div className="h-4 bg-loey-bg rounded w-16 mb-3" />
                <div className="h-5 bg-loey-bg rounded w-3/4 mb-2" />
                <div className="h-3 bg-loey-bg rounded w-full mb-1" />
                <div className="h-3 bg-loey-bg rounded w-2/3" />
              </div>
            ))}
          </div>
        ) : searched ? (
          <>
            <div className="flex items-center justify-between mb-4 mt-4">
              <p className="text-sm text-loey-muted">
                {results.length > 0
                  ? `找到 ${results.length} 条与「${initialQuery}」相关的新闻`
                  : `未找到与「${initialQuery}」相关的新闻`}
              </p>
            </div>

            {results.length === 0 ? (
              <div className="bg-white border border-loey-border rounded-lg p-12 text-center">
                <p className="text-loey-muted text-sm mb-2">暂无匹配结果</p>
                <p className="text-xs text-loey-muted/70">
                  搜索范围仅限今日30分钟内的实时新闻，请尝试其他关键词
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {results.map((item) => (
                  <NewsCard
                    key={item.id}
                    item={item}
                    currentVote={getVote(item.url)}
                    onVote={vote}
                  />
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-16">
            <SearchIcon size={48} className="mx-auto text-loey-border mb-4" />
            <p className="text-sm text-loey-muted">输入关键词搜索今日实时新闻</p>
            <p className="text-xs text-loey-muted/60 mt-1">支持按标题、摘要、来源搜索</p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-loey-border mt-auto">
        <div className="max-w-6xl mx-auto px-4 py-4 text-center text-xs text-loey-muted">
          Loey 新闻推送 — 不造假、不改写、每条可溯源
        </div>
      </footer>
    </div>
  );
}
