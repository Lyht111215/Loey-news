'use client';

import React from 'react';
import { ThumbsUp, Minus, ThumbsDown } from 'lucide-react';

interface FeedbackButtonsProps {
  url: string;
  category: string;
  currentVote: 'like' | 'neutral' | 'dislike' | null;
  onVote: (url: string, category: string, type: 'like' | 'neutral' | 'dislike') => void;
}

export function FeedbackButtons({ url, category, currentVote, onVote }: FeedbackButtonsProps): React.ReactElement {
  return (
    <div className="flex items-center gap-1 mt-3">
      <button
        onClick={() => onVote(url, category, 'like')}
        className={`flex items-center gap-1 px-3 py-1.5 rounded text-xs transition-all duration-200 ${
          currentVote === 'like'
            ? 'bg-loey-red text-white'
            : 'bg-loey-bg text-loey-muted hover:bg-loey-red/10 hover:text-loey-red'
        }`}
        title="喜欢"
      >
        <ThumbsUp size={13} />
        <span>喜欢</span>
      </button>
      <button
        onClick={() => onVote(url, category, 'neutral')}
        className={`flex items-center gap-1 px-3 py-1.5 rounded text-xs transition-all duration-200 ${
          currentVote === 'neutral'
            ? 'bg-loey-celadon text-white'
            : 'bg-loey-bg text-loey-muted hover:bg-loey-celadon/10 hover:text-loey-celadon'
        }`}
        title="一般"
      >
        <Minus size={13} />
        <span>一般</span>
      </button>
      <button
        onClick={() => onVote(url, category, 'dislike')}
        className={`flex items-center gap-1 px-3 py-1.5 rounded text-xs transition-all duration-200 ${
          currentVote === 'dislike'
            ? 'bg-loey-muted text-white'
            : 'bg-loey-bg text-loey-muted hover:bg-loey-muted/10'
        }`}
        title="不喜欢"
      >
        <ThumbsDown size={13} />
        <span>不喜欢</span>
      </button>
    </div>
  );
}
