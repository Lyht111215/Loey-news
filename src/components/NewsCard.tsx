'use client';

import React from 'react';
import { ExternalLink } from 'lucide-react';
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
}

interface NewsCardProps {
  item: NewsItem;
  currentVote: 'like' | 'neutral' | 'dislike' | null;
  onVote: (url: string, category: string, type: 'like' | 'neutral' | 'dislike') => void;
}

export function NewsCard({ item, currentVote, onVote }: NewsCardProps): React.ReactElement {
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

      {/* Meta */}
      <div className="flex items-center gap-2 text-xs text-loey-muted mb-1">
        <span className="text-loey-celadon font-medium">{item.source}</span>
        <span className="text-loey-border">·</span>
        <span>{item.publish_time || '时间未标注'}</span>
        <span className="text-loey-border">·</span>
        <span>收录 {item.fetch_date}</span>
      </div>

      {/* Feedback */}
      <FeedbackButtons
        url={item.url}
        category={item.category}
        currentVote={currentVote}
        onVote={onVote}
      />
    </article>
  );
}
