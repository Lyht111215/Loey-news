'use client';

import React, { useState, useEffect, useCallback } from 'react';

interface VoteEntry {
  vote: 'like' | 'neutral' | 'dislike';
  weight: number;
}

interface FeedbackData {
  votes: Record<string, VoteEntry>;
  categoryWeight: Record<string, number>;
}

const STORAGE_KEY = 'loey_feedback';

function loadFeedback(): FeedbackData {
  if (typeof window === 'undefined') {
    return { votes: {}, categoryWeight: {} };
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      // Migrate old format
      if (parsed.votes) return parsed;
      const votes: Record<string, VoteEntry> = {};
      const categoryWeight: Record<string, number> = parsed.categoryWeight || {};
      for (const [key, value] of Object.entries(parsed)) {
        if (key !== 'categoryWeight' && typeof value === 'object' && value !== null) {
          const v = value as VoteEntry;
          if (v.vote) votes[key] = v;
        }
      }
      return { votes, categoryWeight };
    }
  } catch { /* ignore */ }
  return { votes: {}, categoryWeight: {} };
}

function saveFeedback(data: FeedbackData): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function useFeedback() {
  const [feedback, setFeedback] = useState<FeedbackData>({ votes: {}, categoryWeight: {} });

  useEffect(() => {
    setFeedback(loadFeedback());
  }, []);

  const getVote = useCallback((url: string): 'like' | 'neutral' | 'dislike' | null => {
    return feedback.votes[url]?.vote || null;
  }, [feedback]);

  const getCategoryWeight = useCallback((category: string): number => {
    return feedback.categoryWeight?.[category] || 100;
  }, [feedback]);

  const vote = useCallback((url: string, category: string, type: 'like' | 'neutral' | 'dislike') => {
    setFeedback(prev => {
      const next: FeedbackData = {
        votes: { ...prev.votes },
        categoryWeight: { ...prev.categoryWeight },
      };
      const current = next.votes[url];

      // Toggle off if same vote
      if (current && current.vote === type) {
        delete next.votes[url];
        // Adjust category weight
        const catWeight = next.categoryWeight[category] || 100;
        const delta = type === 'like' ? -5 : type === 'dislike' ? 5 : 0;
        next.categoryWeight[category] = catWeight + delta;
      } else {
        // Calculate weight delta
        const oldVote = current?.vote;
        let weightDelta = 0;
        if (type === 'like') weightDelta = 5;
        else if (type === 'dislike') weightDelta = -5;

        const newWeight = 100 + weightDelta;
        next.votes[url] = { vote: type, weight: newWeight };

        // Adjust category weight
        const catWeight = next.categoryWeight[category] || 100;
        let catDelta = 0;
        if (oldVote === 'like') catDelta -= 5;
        else if (oldVote === 'dislike') catDelta += 5;
        if (type === 'like') catDelta += 5;
        else if (type === 'dislike') catDelta -= 5;

        next.categoryWeight[category] = catWeight + catDelta;
      }

      saveFeedback(next);
      return next;
    });
  }, []);

  return { feedback, getVote, getCategoryWeight, vote };
}
