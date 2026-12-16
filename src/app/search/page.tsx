import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Logo } from '@/components/Logo';
import SearchPageClient from './SearchClient';

export default function SearchPage() {
  return (
    <div className="min-h-screen bg-loey-bg">
      {/* Header */}
      <header className="border-b border-loey-border bg-white/80 backdrop-blur-sm sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-sm text-loey-muted hover:text-loey-red transition-colors"
          >
            <ArrowLeft size={16} />
            <span>首页</span>
          </Link>
          <span className="text-loey-border">|</span>
          <Logo variant={3} size={28} />
          <h1 className="text-base font-serif font-semibold text-loey-ink">搜索新闻</h1>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        <SearchPageClient />
      </main>
    </div>
  );
}
