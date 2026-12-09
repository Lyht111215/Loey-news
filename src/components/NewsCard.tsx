'use client';

import React from 'react';
import { ExternalLink, Clock } from 'lucide-react';
import { FeedbackButtons } from './FeedbackButtons';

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

interface NewsCardProps {
  item: NewsItem;
  currentVote: 'like' | 'neutral' | 'dislike' | null;
  onVote: (url: string, category: string, type: 'like' | 'neutral' | 'dislike') => void;
  onMove?: (url: string, fromCategory: string, toCategory: string) => void;
  onCopy?: (url: string, fromCategory: string, toCategory: string) => void;
}

export function NewsCard({ item, currentVote, onVote, onMove, onCopy }: NewsCardProps): React.ReactElement {
  // Extract time portion from publish_time (format: "YYYY-MM-DD HH:mm" or "YYYY-MM-DD HH:mm:ss")
  const publishTimeOnly = item.publish_time 
    ? item.publish_time.split(' ')[1] || item.publish_time
    : null;
  const fetchTimeOnly = item.fetch_time 
    ? item.fetch_time.split(' ')[1] || item.fetch_time
    : null;

  return (
    <article className="news-card bg-white border border-loey-border rounded p-5 hover:shadow-[0_2px_8px_rgba(0,0,0,0.06)]">
      {/* Category badge */}
      <div className="flex items-center gap-2 mb-2">
        <span className="seal-badge">{item.category}</span>
        {item.sub_category && (
          <span className="text-xs text-loey-celadon border border-loey-celadon/30 rounded-sm px-1.5 py-0.5">
            {item.sub_category}
          </span>
        )}
      </div>

      {/* Title */}
      <h3 className="text-base font-medium text-loey-ink leading-relaxed mb-2">
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-loey-red transition-colors duration-200 inline-flex items-center gap-1"
        >
          <span>{item.title}</span>
          <ExternalLink size={13} className="shrink-0 opacity-40" />
        </a>
      </h3>

      {/* Summary */}
      {item.summary && (
        <p className="text-sm text-loey-muted leading-relaxed mb-3 line-clamp-2">
          {item.summary}
        </p>
      )}

      {/* Meta - Source */}
      <div className="flex items-center gap-2 text-xs text-loey-muted mb-1">
        <span className="text-loey-celadon font-medium">{item.source}</span>
      </div>

      {/* Meta - Dual timestamps */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-loey-muted">
        <div className="flex items-center gap-1">
          <Clock size={11} className="text-loey-red/60" />
          <span className="text-loey-ink/70">发布：</span>
          <span>{publishTimeOnly || '时间未标注'}</span>
        </div>
        <div className="flex items-center gap-1">
          <Clock size={11} className="text-loey-celadon/60" />
          <span className="text-loey-ink/70">抓取：</span>
          <span>{fetchTimeOnly || item.fetch_date}</span>
        </div>
      </div>

      {/* Feedback */}
      <FeedbackButtons
        url={item.url}
        category={item.category}
        currentVote={currentVote}
        onVote={onVote}
        onMove={onMove}
        onCopy={onCopy}
      />
    </article>
  );
}
