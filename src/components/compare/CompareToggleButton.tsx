// src/components/compare/CompareToggleButton.tsx
'use client';

import React from 'react';
import { ArrowLeftRight, Check } from 'lucide-react';
import {
  useCompareStore,
  type CompareType,
  type CompareItemPreview,
} from '@/store/useCompareStore';

interface CompareToggleButtonProps {
  type: CompareType;
  item: CompareItemPreview;
  variant?: 'icon' | 'pill';
  surface?: 'dark' | 'light';
  className?: string;
}

export default function CompareToggleButton({
  type,
  item,
  variant = 'icon',
  surface = 'dark',
  className = '',
}: CompareToggleButtonProps) {
  const slugs = useCompareStore((s) =>
    type === 'properties' ? s.propertySlugs : s.projectSlugs,
  );
  const toggleItem = useCompareStore((s) => s.toggleItem);

  const isSelected = slugs.includes(item.slug);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    toggleItem(type, item);
  };

  if (variant === 'pill') {
    const pillPalette = isSelected
      ? 'bg-[#C98A42] text-[#111315] border-[#DA9A4E] shadow-[0_6px_18px_rgba(201,138,66,0.35)]'
      : surface === 'light'
        ? 'bg-[#FAF8F5] text-[#111315] border-[#E5DEC9] hover:border-[#C98A42] hover:bg-[#111315] hover:text-[#DA9A4E]'
        : 'bg-[#111315]/85 text-white border-[#C98A42]/45 hover:border-[#DA9A4E] hover:bg-[#111315] backdrop-blur-md';

    return (
      <button
        type="button"
        onClick={handleClick}
        aria-pressed={isSelected}
        aria-label={isSelected ? `إزالة ${item.title} من المقارنة` : `إضافة ${item.title} للمقارنة`}
        title={isSelected ? 'في قائمة المقارنة (اضغط للإزالة)' : 'إضافة للمقارنة الذكية'}
        className={`pf-control min-h-[45px] text-sm font-bold rounded-full border transition-[background-color,color,border-color,box-shadow] duration-200 cursor-pointer font-cairo whitespace-nowrap shrink-0 ${pillPalette} ${className}`}
      >
        {isSelected ? (
          <>
            <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>في المقارنة</span>
          </>
        ) : (
          <>
            <ArrowLeftRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>قارن</span>
          </>
        )}
      </button>
    );
  }

  const iconPalette = isSelected
    ? 'bg-[#C98A42] border-[#DA9A4E] text-[#111315] shadow-[0_6px_18px_rgba(0,0,0,0.42)]'
    : surface === 'light'
      ? 'bg-[#FAF8F5] border-[#E5DEC9] text-[#2E333B] hover:bg-[#111315] hover:text-[#DA9A4E] hover:border-[#C98A42]'
      : 'bg-[#111315]/78 border-white/25 text-white hover:bg-[#111315] hover:text-[#DA9A4E] hover:border-[#C98A42]/70 backdrop-blur-md shadow-[0_6px_18px_rgba(0,0,0,0.32)]';

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={isSelected}
      aria-label={isSelected ? `إزالة ${item.title} من المقارنة` : `إضافة ${item.title} للمقارنة`}
      title={isSelected ? 'في المقارنة (اضغط للإزالة)' : 'إضافة للمقارنة الذكية'}
      className={`p-0 w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl border flex items-center justify-center shrink-0 transition-[background-color,color,border-color,box-shadow] duration-200 cursor-pointer ${iconPalette} ${className}`}
    >
      {isSelected ? (
        <Check className="w-4 h-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
      ) : (
        <ArrowLeftRight className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
      )}
    </button>
  );
}
