'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { X, BarChart3 } from 'lucide-react';

interface StatsData {
  totalCount: number;
  todayCount: number;
  distribution: Array<{ name: string; count: number; percentage: number }>;
  availableDates: string[];
  currentDate: string;
}

interface StatsPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const PIE_COLORS = [
  '#C0392B', '#8B9A8E', '#2C3E50', '#D4A574', '#5B7065',
  '#7F8C8D', '#A0522D', '#4A6741', '#8B4513', '#556B2F',
  '#6B4226', '#4A7043',
];

function PieChart({ data, size = 200 }: { data: Array<{ name: string; count: number; percentage: number }>; size?: number }): React.ReactElement {
  const total = data.reduce((sum, d) => sum + d.count, 0);
  if (total === 0) {
    return (
      <svg width={size} height={size} viewBox="0 0 200 200">
        <circle cx="100" cy="100" r="80" fill="none" stroke="#E8E4DC" strokeWidth="2" />
        <text x="100" y="105" textAnchor="middle" fill="#6B6560" fontSize="14">暂无数据</text>
      </svg>
    );
  }

  let cumulativeAngle = -90; // Start from top
  const slices: React.ReactElement[] = [];

  data.forEach((d, i) => {
    const angle = (d.count / total) * 360;
    const startAngle = cumulativeAngle;
    const endAngle = cumulativeAngle + angle;
    cumulativeAngle = endAngle;

    const startRad = (startAngle * Math.PI) / 180;
    const endRad = (endAngle * Math.PI) / 180;

    const x1 = 100 + 80 * Math.cos(startRad);
    const y1 = 100 + 80 * Math.sin(startRad);
    const x2 = 100 + 80 * Math.cos(endRad);
    const y2 = 100 + 80 * Math.sin(endRad);

    const largeArc = angle > 180 ? 1 : 0;

    const pathD = angle >= 360
      ? `M 100 20 A 80 80 0 1 1 99.99 20 Z`
      : `M 100 100 L ${x1} ${y1} A 80 80 0 ${largeArc} 1 ${x2} ${y2} Z`;

    slices.push(
      <path
        key={i}
        d={pathD}
        fill={PIE_COLORS[i % PIE_COLORS.length]}
        stroke="#FAF8F3"
        strokeWidth="1.5"
      >
        <title>{`${d.name}: ${d.count}条 (${d.percentage.toFixed(1)}%)`}</title>
      </path>
    );
  });

  return (
    <svg width={size} height={size} viewBox="0 0 200 200">
      {slices}
    </svg>
  );
}

export function StatsPanel({ isOpen, onClose }: StatsPanelProps): React.ReactElement {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [granularity, setGranularity] = useState<'day' | 'month' | 'year'>('day');
  const [loading, setLoading] = useState(false);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/stats?granularity=${granularity}`);
      const json = await res.json();
      if (json.success) setStats(json.data);
    } catch (err) {
      console.error('Stats fetch failed:', err);
    } finally {
      setLoading(false);
    }
  }, [granularity]);

  useEffect(() => {
    if (isOpen) fetchStats();
  }, [isOpen, fetchStats]);

  return (
    <>
      {/* Toggle button */}
      <button
        onClick={isOpen ? onClose : undefined}
        className={`fixed right-0 top-1/2 -translate-y-1/2 z-40 ${isOpen ? 'hidden' : ''}`}
      >
        <div className="bg-loey-red text-white rounded-l-lg px-2 py-4 shadow-md hover:bg-loey-red/90 transition-colors">
          <BarChart3 size={18} />
        </div>
      </button>

      {/* Overlay */}
      {isOpen && (
        <div
          className="panel-overlay fixed inset-0 bg-black/20 z-50"
          onClick={onClose}
        />
      )}

      {/* Panel */}
      <div
        className={`panel-slide fixed top-0 right-0 h-full w-80 bg-white border-l border-loey-border z-50 shadow-xl
          ${isOpen ? 'translate-x-0' : 'translate-x-full'}
        `}
      >
        <div className="p-6 h-full overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-serif font-semibold text-loey-ink">数据统计</h2>
            <button
              onClick={onClose}
              className="p-1.5 rounded hover:bg-loey-bg text-loey-muted transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          {/* Summary */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <div className="bg-loey-bg rounded p-3 text-center">
              <div className="text-2xl font-serif font-bold text-loey-red">
                {stats?.totalCount?.toLocaleString() || '-'}
              </div>
              <div className="text-xs text-loey-muted mt-1">总推送量</div>
            </div>
            <div className="bg-loey-bg rounded p-3 text-center">
              <div className="text-2xl font-serif font-bold text-loey-ink">
                {stats?.todayCount?.toLocaleString() || '-'}
              </div>
              <div className="text-xs text-loey-muted mt-1">今日推送</div>
            </div>
          </div>

          {/* Granularity toggle */}
          <div className="flex items-center gap-1 mb-4 bg-loey-bg rounded p-1">
            {(['day', 'month', 'year'] as const).map(g => (
              <button
                key={g}
                onClick={() => setGranularity(g)}
                className={`flex-1 py-1.5 text-xs rounded transition-all ${
                  granularity === g
                    ? 'bg-white text-loey-red shadow-sm font-medium'
                    : 'text-loey-muted hover:text-loey-ink'
                }`}
              >
                {g === 'day' ? '按日' : g === 'month' ? '按月' : '按年'}
              </button>
            ))}
          </div>

          {/* Pie chart */}
          <div className="flex justify-center mb-4">
            {loading ? (
              <div className="w-[200px] h-[200px] flex items-center justify-center text-loey-muted text-sm">
                加载中...
              </div>
            ) : (
              <PieChart data={stats?.distribution || []} />
            )}
          </div>

          {/* Legend with percentages */}
          <div className="space-y-2">
            {(stats?.distribution || []).map((d, i) => (
              <div key={d.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span
                    className="w-3 h-3 rounded-sm shrink-0"
                    style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }}
                  />
                  <span className="text-loey-ink">{d.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-loey-muted font-mono text-xs">{d.count}</span>
                  <span className="text-loey-red font-mono text-xs font-medium min-w-[3rem] text-right">
                    {d.percentage.toFixed(1)}%
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Footer note */}
          <div className="mt-6 pt-4 border-t border-loey-border">
            <p className="text-xs text-loey-muted text-center">
              仅展示今日30分钟内的实时新闻
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
