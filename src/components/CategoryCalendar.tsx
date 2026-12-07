'use client';

import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface CategoryCalendarProps {
  availableDates: string[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
}

export function CategoryCalendar({ availableDates, selectedDate, onSelectDate }: CategoryCalendarProps): React.ReactElement {
  const today = new Date();
  const chinaToday = new Date(today.getTime() + 8 * 60 * 60 * 1000);

  const [viewYear, setViewYear] = useState(chinaToday.getUTCFullYear());
  const [viewMonth, setViewMonth] = useState(chinaToday.getUTCMonth());

  const dateSet = useMemo(() => new Set(availableDates), [availableDates]);

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewYear(viewYear - 1);
      setViewMonth(11);
    } else {
      setViewMonth(viewMonth - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewYear(viewYear + 1);
      setViewMonth(0);
    } else {
      setViewMonth(viewMonth + 1);
    }
  };

  const formatDate = (day: number): string => {
    return `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  };

  const todayStr = formatDate(chinaToday.getUTCDate());
  const isToday = (day: number) => formatDate(day) === todayStr;
  const isSelected = (day: number) => formatDate(day) === selectedDate;
  const hasData = (day: number) => dateSet.has(formatDate(day));

  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];
  const monthNames = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];

  return (
    <div className="bg-white border border-loey-border rounded p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={prevMonth}
          className="p-1.5 rounded hover:bg-loey-bg text-loey-muted transition-colors"
        >
          <ChevronLeft size={16} />
        </button>
        <span className="text-sm font-medium text-loey-ink">
          {viewYear}年 {monthNames[viewMonth]}
        </span>
        <button
          onClick={nextMonth}
          className="p-1.5 rounded hover:bg-loey-bg text-loey-muted transition-colors"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {weekDays.map(d => (
          <div key={d} className="text-center text-xs text-loey-muted py-1">{d}</div>
        ))}
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 gap-1">
        {/* Empty cells for offset */}
        {Array.from({ length: firstDayOfWeek }).map((_, i) => (
          <div key={`empty-${i}`} className="aspect-square" />
        ))}

        {/* Day cells */}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const dateStr = formatDate(day);
          const available = hasData(day);
          const selected = isSelected(day);
          const todayMark = isToday(day);

          return (
            <button
              key={day}
              onClick={() => available && onSelectDate(dateStr)}
              disabled={!available}
              className={`aspect-square flex flex-col items-center justify-center rounded text-xs transition-all duration-150 relative
                ${selected ? 'bg-loey-red text-white' : ''}
                ${!selected && available ? 'hover:bg-loey-bg text-loey-ink cursor-pointer' : ''}
                ${!available ? 'text-loey-border cursor-default' : ''}
                ${todayMark && !selected ? 'font-bold text-loey-red' : ''}
              `}
            >
              <span>{day}</span>
              {available && !selected && (
                <span className="calendar-dot mt-0.5" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
