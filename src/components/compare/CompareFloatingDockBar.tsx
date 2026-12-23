// src/components/compare/CompareFloatingDockBar.tsx
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeftRight, X, Trash2, ChevronUp, ChevronDown, ArrowLeft } from 'lucide-react';
import { useCompareStore, MAX_COMPARE_ITEMS } from '@/store/useCompareStore';

export default function CompareFloatingDockBar() {
  const [expanded, setExpanded] = useState(false);

  const propertySlugs = useCompareStore((s) => s.propertySlugs);
  const projectSlugs = useCompareStore((s) => s.projectSlugs);
  const previews = useCompareStore((s) => s.previews);
  const activeType = useCompareStore((s) => s.activeType);
  const notice = useCompareStore((s) => s.notice);
  const setActiveType = useCompareStore((s) => s.setActiveType);
  const removeItem = useCompareStore((s) => s.removeItem);
  const clearType = useCompareStore((s) => s.clearType);

  const totalCount = propertySlugs.length + projectSlugs.length;
  if (totalCount === 0 && !notice) return null;

  const effectiveType =
    activeType === 'properties' && propertySlugs.length > 0
      ? 'properties'
      : activeType === 'projects' && projectSlugs.length > 0
        ? 'projects'
        : propertySlugs.length > 0
          ? 'properties'
          : 'projects';

  const activeSlugs = effectiveType === 'properties' ? propertySlugs : projectSlugs;

  const params = new URLSearchParams();
  params.set('type', effectiveType);
  if (propertySlugs.length > 0) params.set('props', propertySlugs.join(','));
  if (projectSlugs.length > 0) params.set('projects', projectSlugs.join(','));
  const compareHref = `/compare?${params.toString()}`;

  return (
    <div
      dir="rtl"
      className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-[55] w-auto max-w-[calc(100%-8.5rem)] sm:max-w-[34rem] pointer-events-none flex flex-col items-center gap-2 font-cairo"
    >
      {notice && (
        <div
          role="status"
          className="pointer-events-auto px-4 py-2 rounded-xl bg-[#111315]/95 border border-[#C98A42]/55 backdrop-blur-xl shadow-xl text-[#F7D894] text-xs font-bold text-center"
        >
          {notice}
        </div>
      )}

      {totalCount > 0 && (
        <div className="pointer-events-auto w-full bg-[#111315]/95 border border-[#C98A42]/45 backdrop-blur-xl shadow-[0_20px_50px_rgba(0,0,0,0.45)] rounded-2xl overflow-hidden">
          {expanded && (
            <div className="overflow-hidden border-b border-white/12">
              <div className="p-3 space-y-3">
                {propertySlugs.length > 0 && projectSlugs.length > 0 && (
                  <div className="grid grid-cols-2 gap-2 p-1 bg-white/[0.05] rounded-xl border border-white/10">
                    <button
                      type="button"
                      onClick={() => setActiveType('properties')}
                      className={`pf-control min-h-[44px] rounded-lg text-sm font-bold cursor-pointer transition-colors ${
                        effectiveType === 'properties'
                          ? 'bg-[#C98A42] text-[#111315]'
                          : 'text-white/80 hover:text-white'
                      }`}
                    >
                      الوحدات ({propertySlugs.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveType('projects')}
                      className={`pf-control min-h-[44px] rounded-lg text-sm font-bold cursor-pointer transition-colors ${
                        effectiveType === 'projects'
                          ? 'bg-[#C98A42] text-[#111315]'
                          : 'text-white/80 hover:text-white'
                      }`}
                    >
                      المشاريع ({projectSlugs.length})
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[12rem] overflow-y-auto">
                  {activeSlugs.map((slug) => {
                    const item = previews[`${effectiveType}:${slug}`];
                    return (
                      <div
                        key={slug}
                        className="flex items-center justify-between gap-2 p-2 rounded-xl bg-white/[0.05] border border-white/10 min-w-0"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {item?.thumbnail && (
                            <div className="relative w-9 h-9 rounded-lg overflow-hidden shrink-0 bg-[#1B1F26]">
                              <Image
                                src={item.thumbnail}
                                alt={item.title}
                                fill
                                sizes="36px"
                                className="object-cover"
                              />
                            </div>
                          )}
                          <span className="text-xs font-bold text-white truncate">
                            {item?.title || slug}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(effectiveType, slug)}
                          aria-label={`إزالة ${item?.title || slug}`}
                          className="p-0 w-11 h-11 min-w-[44px] min-h-[44px] rounded-lg bg-white/5 hover:bg-rose-500/20 text-white/75 hover:text-rose-300 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                        >
                          <X className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="text-xs text-white/70 tabular-nums">
                    {activeSlugs.length} من {MAX_COMPARE_ITEMS} كحد أقصى
                  </span>
                  <button
                    type="button"
                    onClick={() => clearType(effectiveType)}
                    className="pf-control min-h-[44px] rounded-lg text-sm font-semibold text-rose-300 hover:bg-rose-500/15 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                    <span>مسح</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="p-2 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              aria-expanded={expanded}
              className="pf-control min-h-[45px] rounded-xl hover:bg-white/[0.08] text-white transition-colors cursor-pointer min-w-0"
            >
              <ArrowLeftRight className="w-4 h-4 text-[#DA9A4E] shrink-0" aria-hidden="true" />
              <span className="text-sm font-bold whitespace-nowrap">
                <span className="hidden sm:inline">
                  {effectiveType === 'properties' ? 'مقارنة الوحدات' : 'مقارنة المشاريع'}
                </span>
                <span className="sm:hidden">مقارنة</span>
              </span>
              <span className="px-2 py-1 rounded-full bg-[#C98A42]/20 border border-[#C98A42]/45 text-xs font-bold text-[#F7D894] tabular-nums shrink-0 leading-none">
                {activeSlugs.length}/{MAX_COMPARE_ITEMS}
              </span>
              {expanded ? (
                <ChevronDown className="w-4 h-4 text-white/70 shrink-0" aria-hidden="true" />
              ) : (
                <ChevronUp className="w-4 h-4 text-white/70 shrink-0" aria-hidden="true" />
              )}
            </button>

            <Link
              href={compareHref}
              prefetch={false}
              className="pf-control min-h-[45px] text-sm font-bold btn-premium-gold rounded-xl flex items-center justify-center gap-2 shrink-0 whitespace-nowrap"
            >
              <span>قارن الآن</span>
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
