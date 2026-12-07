'use client';

import React from 'react';

interface LogoProps {
  variant?: 1 | 2 | 3;
  size?: number;
}

export function Logo({ variant = 1, size = 48 }: LogoProps): React.ReactElement {
  if (variant === 1) {
    // Seal stamp style
    return (
      <svg width={size} height={size} viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="4" y="4" width="112" height="112" rx="4" stroke="#C0392B" strokeWidth="3" />
        <rect x="12" y="12" width="96" height="96" rx="2" stroke="#C0392B" strokeWidth="1" />
        <text x="60" y="72" textAnchor="middle" fill="#C0392B" fontSize="42" fontFamily="'Noto Serif SC', serif" fontWeight="700">
          Loey
        </text>
        <line x1="20" y1="88" x2="100" y2="88" stroke="#C0392B" strokeWidth="1" />
        <text x="60" y="104" textAnchor="middle" fill="#C0392B" fontSize="10" fontFamily="'Noto Serif SC', serif">
          NEWS
        </text>
      </svg>
    );
  }

  if (variant === 2) {
    // Brush stroke style
    return (
      <svg width={size * 2.5} height={size} viewBox="0 0 240 96" fill="none" xmlns="http://www.w3.org/2000/svg">
        <text x="8" y="64" fill="#1F1F1F" fontSize="56" fontFamily="'Noto Serif SC', serif" fontWeight="700" letterSpacing="4">
          Loey
        </text>
        <line x1="8" y1="76" x2="180" y2="76" stroke="#C0392B" strokeWidth="2" />
        <circle cx="196" cy="72" r="6" fill="#C0392B" />
        <text x="8" y="92" fill="#6B6560" fontSize="11" fontFamily="'Noto Sans SC', sans-serif" letterSpacing="6">
          新闻推送
        </text>
      </svg>
    );
  }

  // Minimal circle seal
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="50" cy="50" r="46" stroke="#C0392B" strokeWidth="2.5" />
      <circle cx="50" cy="50" r="40" stroke="#C0392B" strokeWidth="0.5" />
      <text x="50" y="56" textAnchor="middle" fill="#C0392B" fontSize="28" fontFamily="'Noto Serif SC', serif" fontWeight="600">
        Loey
      </text>
      <path d="M20 50 Q50 20 80 50" stroke="#C0392B" strokeWidth="0.5" fill="none" />
      <path d="M20 55 Q50 85 80 55" stroke="#C0392B" strokeWidth="0.5" fill="none" />
    </svg>
  );
}
