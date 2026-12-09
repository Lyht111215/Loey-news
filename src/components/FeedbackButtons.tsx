'use client';

import React, { useState } from 'react';
import { ThumbsUp, Minus, ThumbsDown, MoveRight, Copy, X } from 'lucide-react';
import { CATEGORIES } from '@/lib/categories';

interface FeedbackButtonsProps {
  url: string;
  category: string;
  currentVote: 'like' | 'neutral' | 'dislike' | null;
  onVote: (url: string, category: string, type: 'like' | 'neutral' | 'dislike') => void;
  onMove?: (url: string, fromCategory: string, toCategory: string) => void;
  onCopy?: (url: string, fromCategory: string, toCategory: string) => void;
}

export function FeedbackButtons({ 
  url, 
  category, 
  currentVote, 
  onVote,
  onMove,
  onCopy 
}: FeedbackButtonsProps): React.ReactElement {
  const [showMoveModal, setShowMoveModal] = useState(false);
  const [showCopyModal, setShowCopyModal] = useState(false);

  const handleMove = (targetCategory: string) => {
    if (onMove && targetCategory !== category) {
      onMove(url, category, targetCategory);
    }
    setShowMoveModal(false);
  };

  const handleCopy = (targetCategory: string) => {
    if (onCopy && targetCategory !== category) {
      onCopy(url, category, targetCategory);
    }
    setShowCopyModal(false);
  };

  const availableCategories = CATEGORIES.filter(c => c.name !== category);

  return (
    <>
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
        
        {/* Spacer */}
        <div className="flex-1" />
        
        {/* Move button */}
        <button
          onClick={() => setShowMoveModal(true)}
          className="flex items-center gap-1 px-3 py-1.5 rounded text-xs bg-loey-bg text-loey-muted hover:bg-blue-50 hover:text-blue-600 transition-all duration-200"
          title="移动到其他板块"
        >
          <MoveRight size={13} />
          <span>移动</span>
        </button>
        
        {/* Copy button */}
        <button
          onClick={() => setShowCopyModal(true)}
          className="flex items-center gap-1 px-3 py-1.5 rounded text-xs bg-loey-bg text-loey-muted hover:bg-green-50 hover:text-green-600 transition-all duration-200"
          title="复制到其他板块"
        >
          <Copy size={13} />
          <span>复制</span>
        </button>
      </div>

      {/* Move Modal */}
      {showMoveModal && (
        <CategorySelectModal
          title="选择目标板块（移动）"
          description="移动后，该新闻及后续相同来源的新闻将归入新板块"
          categories={availableCategories}
          onSelect={handleMove}
          onClose={() => setShowMoveModal(false)}
          actionColor="blue"
        />
      )}

      {/* Copy Modal */}
      {showCopyModal && (
        <CategorySelectModal
          title="选择目标板块（复制）"
          description="复制后，该新闻将同时出现在原板块和新板块中"
          categories={availableCategories}
          onSelect={handleCopy}
          onClose={() => setShowCopyModal(false)}
          actionColor="green"
        />
      )}
    </>
  );
}

interface CategorySelectModalProps {
  title: string;
  description: string;
  categories: Array<{ name: string; icon: string }>;
  onSelect: (category: string) => void;
  onClose: () => void;
  actionColor: 'blue' | 'green';
}

function CategorySelectModal({ 
  title, 
  description, 
  categories, 
  onSelect, 
  onClose,
  actionColor 
}: CategorySelectModalProps): React.ReactElement {
  const colorClasses = actionColor === 'blue' 
    ? 'hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600'
    : 'hover:border-green-300 hover:bg-green-50 hover:text-green-600';

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div className="relative bg-white rounded-lg shadow-xl w-80 max-h-[80vh] overflow-hidden">
        <div className="p-4 border-b border-loey-border">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-loey-ink">{title}</h3>
            <button onClick={onClose} className="p-1 rounded hover:bg-loey-bg">
              <X size={16} className="text-loey-muted" />
            </button>
          </div>
          <p className="text-xs text-loey-muted mt-1">{description}</p>
        </div>
        <div className="p-2 max-h-60 overflow-y-auto">
          {categories.map(cat => (
            <button
              key={cat.name}
              onClick={() => onSelect(cat.name)}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded text-sm text-left text-loey-ink border border-transparent hover:border ${colorClasses} transition-all`}
            >
              <span>{cat.icon}</span>
              <span>{cat.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
