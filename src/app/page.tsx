'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Landmark, MapPin, Megaphone, Globe, TrendingUp, Cpu,
  Brain, Building2, Lightbulb, GraduationCap, Users, HeartPulse,
  BarChart3, Search,
} from 'lucide-react';
import { Logo } from '@/components/Logo';
import { StatsPanel } from '@/components/StatsPanel';
import { useFeedback } from '@/hooks/useFeedback';

const ICON_MAP: Record<string, React.ComponentType<{ size?: number }>> = {
  Landmark, MapPin, Megaphone, Globe, TrendingUp, Cpu,
  Brain, Building2, Lightbulb, GraduationCap, Users, HeartPulse,
};

interface CategoryInfo {
  name: string;
  slug: string;
  icon: string;
  count: number;
}

export default function HomePage() {
  const router = useRouter();
  const [categories, setCategories] = useState<CategoryInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [statsOpen, setStatsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [lastFetchTime, setLastFetchTime] = useState('');
  const { getCategoryWeight } = useFeedback();

  useEffect(() => {
    async function loadData() {
      try {
        const [newsRes, statsRes] = await Promise.all([
          fetch('/api/news'),
          fetch('/api/stats'),
        ]);

        const newsJson = await newsRes.json();
        const statsJson = await statsRes.json();

        const baseCategories = [
          { name: '国家政策', slug: 'national-policy', icon: 'Landmark' },
          { name: '地方政策', slug: 'local-policy', icon: 'MapPin' },
          { name: '时政要闻', slug: 'political-news', icon: 'Megaphone' },
          { name: '国际时事', slug: 'international', icon: 'Globe' },
          { name: '经济金融', slug: 'economy', icon: 'TrendingUp' },
          { name: '科技前沿', slug: 'tech-frontier', icon: 'Cpu' },
          { name: '人工智能', slug: 'ai', icon: 'Brain' },
          { name: '企业动态', slug: 'business', icon: 'Building2' },
          { name: '新技术新发现', slug: 'new-tech', icon: 'Lightbulb' },
          { name: '文化教育', slug: 'culture-education', icon: 'GraduationCap' },
          { name: '社会民生', slug: 'society', icon: 'Users' },
          { name: '健康环境', slug: 'health-environment', icon: 'HeartPulse' },
        ];

        // Count articles per category
        const countMap: Record<string, number> = {};
        if (newsJson.success && newsJson.data) {
          for (const item of newsJson.data) {
            countMap[item.category] = (countMap[item.category] || 0) + 1;
          }
        }

        if (newsJson.fetchTime) {
          setLastFetchTime(newsJson.fetchTime);
        }

        const enriched = baseCategories.map(c => ({
          ...c,
          count: countMap[c.name] || 0,
        }));

        // Sort by weight + count
        enriched.sort((a, b) => {
          const wa = getCategoryWeight(a.name);
          const wb = getCategoryWeight(b.name);
          return wb - wa || b.count - a.count;
        });

        setCategories(enriched);
      } catch (err) {
        console.error('Failed to load data:', err);
        setCategories([
          { name: '国家政策', slug: 'national-policy', icon: 'Landmark', count: 0 },
          { name: '地方政策', slug: 'local-policy', icon: 'MapPin', count: 0 },
          { name: '时政要闻', slug: 'political-news', icon: 'Megaphone', count: 0 },
          { name: '国际时事', slug: 'international', icon: 'Globe', count: 0 },
          { name: '经济金融', slug: 'economy', icon: 'TrendingUp', count: 0 },
          { name: '科技前沿', slug: 'tech-frontier', icon: 'Cpu', count: 0 },
          { name: '人工智能', slug: 'ai', icon: 'Brain', count: 0 },
          { name: '企业动态', slug: 'business', icon: 'Building2', count: 0 },
          { name: '新技术新发现', slug: 'new-tech', icon: 'Lightbulb', count: 0 },
          { name: '文化教育', slug: 'culture-education', icon: 'GraduationCap', count: 0 },
          { name: '社会民生', slug: 'society', icon: 'Users', count: 0 },
          { name: '健康环境', slug: 'health-environment', icon: 'HeartPulse', count: 0 },
        ]);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [getCategoryWeight]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div className="min-h-screen bg-loey-bg">
      {/* Header */}
      <header className="border-b border-loey-border">
        <div className="max-w-6xl mx-auto px-4 py-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Logo variant={1} size={52} />
            <div>
              <h1 className="text-xl font-serif font-bold text-loey-ink tracking-wide">Loey</h1>
              <p className="text-xs text-loey-muted mt-0.5">真实可溯源的中文实时新闻聚合</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/search"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-loey-border text-sm text-loey-muted hover:text-loey-red hover:border-loey-red transition-colors"
            >
              <Search size={14} />
              <span>搜索</span>
            </Link>
            <button
              onClick={() => setStatsOpen(true)}
              className="flex items-center gap-2 px-4 py-2 rounded border border-loey-border text-sm text-loey-muted hover:text-loey-red hover:border-loey-red transition-colors"
            >
              <BarChart3 size={15} />
              <span>数据面板</span>
            </button>
          </div>
        </div>
        <div className="huiwen-border" />
      </header>

      {/* Search bar - centered, slightly above */}
      <div className="max-w-2xl mx-auto px-4 pt-8 pb-2">
        <form onSubmit={handleSearch}>
          <div className="flex items-center bg-white border border-loey-border rounded-lg overflow-hidden focus-within:border-loey-red/50 transition-colors shadow-sm">
            <Search size={18} className="ml-4 text-loey-muted shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索今日实时新闻..."
              className="flex-1 px-4 py-3 text-sm text-loey-ink bg-transparent outline-none placeholder:text-loey-muted/50"
            />
            <button
              type="submit"
              className="px-5 py-3 bg-loey-red text-white text-sm font-medium hover:bg-loey-red/90 transition-colors"
            >
              搜索
            </button>
          </div>
        </form>
        <p className="text-xs text-loey-muted text-center mt-2">
          仅搜索今日30分钟内的实时新闻
        </p>
      </div>

      {/* Main content - Category grid */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-serif text-loey-ink mb-1">选择新闻板块</h2>
            <p className="text-sm text-loey-muted">点击板块查看该类别今日实时新闻</p>
          </div>
          {lastFetchTime && (
            <div className="flex items-center gap-2 text-xs text-loey-muted">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span>上次抓取: {lastFetchTime}</span>
            </div>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="bg-white border border-loey-border rounded-lg p-6 animate-pulse">
                <div className="w-10 h-10 bg-loey-bg rounded mb-3" />
                <div className="h-4 bg-loey-bg rounded w-2/3 mb-2" />
                <div className="h-3 bg-loey-bg rounded w-1/3" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {categories.map((cat) => {
              const IconComp = ICON_MAP[cat.icon] || Globe;
              return (
                <Link
                  key={cat.slug}
                  href={`/category/${cat.slug}`}
                  className="news-card group bg-white border border-loey-border rounded-lg p-6 hover:shadow-[0_2px_8px_rgba(0,0,0,0.06)]"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="p-2 bg-loey-bg rounded group-hover:bg-loey-red/5 transition-colors">
                      <IconComp size={22} />
                    </div>
                    <span className="text-xs font-mono text-loey-muted bg-loey-bg px-2 py-0.5 rounded">
                      {cat.count}条
                    </span>
                  </div>
                  <h3 className="text-sm font-medium text-loey-ink group-hover:text-loey-red transition-colors">
                    {cat.name}
                  </h3>
                </Link>
              );
            })}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-loey-border mt-auto">
        <div className="max-w-6xl mx-auto px-4 py-4 text-center text-xs text-loey-muted">
          Loey 新闻推送 — 不造假、不改写、每条可溯源 · 仅展示30分钟内实时新闻
        </div>
      </footer>

      {/* Stats Panel */}
      <StatsPanel isOpen={statsOpen} onClose={() => setStatsOpen(false)} />
    </div>
  );
}
