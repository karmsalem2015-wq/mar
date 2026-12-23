// src/components/compare/ComparePickerModal.tsx
'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Image from 'next/image';
import { X, Search, Plus, Check, MapPin, Bed, Ruler, Layers } from 'lucide-react';
import type { Property, Project } from '@/lib/mockData';
import { MAX_COMPARE_ITEMS, type CompareType } from '@/store/useCompareStore';
import {
  getPropertyDisplayImage,
  getProjectDisplayImage,
  formatAreaWithUnit,
} from '@/lib/compareUtils';
import { SarPrice } from '@/components/ui/SaudiRiyalSymbol';

interface ComparePickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: CompareType;
  allProperties: Property[];
  allProjects: Project[];
  selectedSlugs: string[];
  onToggleProperty: (property: Property) => void;
  onToggleProject: (project: Project) => void;
}

export default function ComparePickerModal({
  isOpen,
  onClose,
  type,
  allProperties,
  allProjects,
  selectedSlugs,
  onToggleProperty,
  onToggleProject,
}: ComparePickerModalProps) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      return;
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const filteredProperties = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allProperties;
    return allProperties.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.location.district.toLowerCase().includes(q) ||
        p.location.city.toLowerCase().includes(q) ||
        p.project.name.toLowerCase().includes(q),
    );
  }, [allProperties, query]);

  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allProjects;
    return allProjects.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.location.district.toLowerCase().includes(q) ||
        p.location.city.toLowerCase().includes(q),
    );
  }, [allProjects, query]);

  if (!isOpen) return null;

  const isFull = selectedSlugs.length >= MAX_COMPARE_ITEMS;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-picker-title"
      dir="rtl"
      className="fixed inset-0 z-[75] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md font-cairo"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[84dvh] flex flex-col bg-[#111315] border border-[#C98A42]/40 rounded-3xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-white/12 flex items-center justify-between gap-4">
          <div>
            <h2
              id="compare-picker-title"
              className="text-[length:var(--pf-type-h3)] font-bold text-white font-heading"
            >
              {type === 'properties' ? 'إضافة وحدة للمقارنة' : 'إضافة مشروع للمقارنة'}
            </h2>
            <p className="text-xs text-[#C6CDD8] mt-1">
              تم اختيار {selectedSlugs.length} من أصل {MAX_COMPARE_ITEMS} كحد أقصى
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق النافذة"
            className="p-0 w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl bg-white/[0.06] border border-white/15 hover:border-[#C98A42]/60 text-white flex items-center justify-center cursor-pointer transition-colors shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Search Input */}
        <div className="p-4 border-b border-white/12 bg-[#0B0D10]">
          <div className="flex items-center bg-[#181C22] border border-[#C98A42]/35 focus-within:border-[#DA9A4E] rounded-xl ps-3 transition-colors">
            <Search className="w-4 h-4 text-[#DA9A4E] shrink-0" aria-hidden="true" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                type === 'properties'
                  ? 'ابحث باسم الوحدة أو الحي أو المشروع...'
                  : 'ابحث باسم المشروع أو الحي...'
              }
              aria-label="البحث في القائمة"
              className="flex-1 min-w-0 min-h-[45px] bg-transparent border-0 px-4 py-3 text-sm text-white placeholder:text-white/55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#309EED] rounded-xl font-cairo"
            />
          </div>
        </div>

        {/* Scrollable List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {type === 'properties' ? (
            filteredProperties.length === 0 ? (
              <p className="text-center text-base text-[#C6CDD8] py-8">
                لا توجد وحدات مطابقة للبحث.
              </p>
            ) : (
              filteredProperties.map((prop) => {
                const selected = selectedSlugs.includes(prop.slug);
                const disabled = !selected && isFull;
                return (
                  <div
                    key={prop.id}
                    className={`flex items-center justify-between gap-3 p-3 rounded-2xl border transition-colors ${
                      selected
                        ? 'bg-[#C98A42]/12 border-[#C98A42]/65'
                        : 'bg-white/[0.04] border-white/12 hover:border-[#C98A42]/40'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative w-16 h-14 rounded-xl overflow-hidden shrink-0 bg-[#181C22] border border-white/10">
                        <Image
                          src={getPropertyDisplayImage(prop)}
                          alt={prop.title}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 text-start">
                        <h3 className="text-base font-bold text-white font-heading truncate">
                          {prop.title}
                        </h3>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-[#C6CDD8] mt-1">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-[#DA9A4E] shrink-0" aria-hidden="true" />
                            <span>{prop.location.district}</span>
                          </span>
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Bed className="w-3.5 h-3.5 text-[#DA9A4E] shrink-0" aria-hidden="true" />
                            <span>{prop.specs.bedrooms} غرف</span>
                          </span>
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Ruler className="w-3.5 h-3.5 text-[#DA9A4E] shrink-0" aria-hidden="true" />
                            <span>{formatAreaWithUnit(prop.specs.area)}</span>
                          </span>
                        </div>
                        <span className="block text-sm font-bold text-[#F7D894] mt-1 tabular-nums">
                          {prop.pricing.price > 0 ? (
                            <SarPrice amount={prop.pricing.price} symbolClassName="text-[#DA9A4E]" />
                          ) : (
                            'السعر عند التواصل'
                          )}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => onToggleProperty(prop)}
                      className={`pf-control min-h-[45px] rounded-xl text-sm font-bold flex items-center gap-2 shrink-0 cursor-pointer transition-colors ${
                        selected
                          ? 'bg-[#C98A42] text-[#111315]'
                          : disabled
                            ? 'bg-white/5 text-white/40 border border-white/10 cursor-not-allowed'
                            : 'bg-white/[0.08] hover:bg-white/[0.15] text-white border border-white/20'
                      }`}
                    >
                      {selected ? (
                        <>
                          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>مضاف</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>إضافة</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })
            )
          ) : filteredProjects.length === 0 ? (
            <p className="text-center text-base text-[#C6CDD8] py-8">
              لا توجد مشاريع مطابقة للبحث.
            </p>
          ) : (
            filteredProjects.map((proj) => {
              const selected = selectedSlugs.includes(proj.slug);
              const disabled = !selected && isFull;
              return (
                <div
                  key={proj.id}
                  className={`flex items-center justify-between gap-3 p-3 rounded-2xl border transition-colors ${
                    selected
                      ? 'bg-[#C98A42]/12 border-[#C98A42]/65'
                      : 'bg-white/[0.04] border-white/12 hover:border-[#C98A42]/40'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative w-16 h-14 rounded-xl overflow-hidden shrink-0 bg-[#181C22] border border-white/10">
                      <Image
                        src={getProjectDisplayImage(proj)}
                        alt={proj.name}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 text-start">
                      <h3 className="text-base font-bold text-white font-heading truncate">
                        {proj.name}
                      </h3>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-[#C6CDD8] mt-1">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#DA9A4E] shrink-0" aria-hidden="true" />
                          <span>
                            {proj.location.district}، {proj.location.city}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Layers className="w-3.5 h-3.5 text-[#DA9A4E] shrink-0" aria-hidden="true" />
                          <span>{proj.specs.totalUnits} وحدة</span>
                        </span>
                      </div>
                      <span className="block text-sm font-bold text-[#F7D894] mt-1 tabular-nums">
                        {proj.priceRange.min > 0 ? (
                          <span className="inline-flex items-center gap-1">
                            <span>يبدأ من</span>
                            <SarPrice amount={proj.priceRange.min} symbolClassName="text-[#DA9A4E]" />
                          </span>
                        ) : (
                          'الأسعار عند التواصل'
                        )}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onToggleProject(proj)}
                    className={`pf-control min-h-[45px] rounded-xl text-sm font-bold flex items-center gap-2 shrink-0 cursor-pointer transition-colors ${
                      selected
                        ? 'bg-[#C98A42] text-[#111315]'
                        : disabled
                          ? 'bg-white/5 text-white/40 border border-white/10 cursor-not-allowed'
                          : 'bg-white/[0.08] hover:bg-white/[0.15] text-white border border-white/20'
                    }`}
                  >
                    {selected ? (
                      <>
                        <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>مضاف</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>إضافة</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/12 bg-[#0B0D10] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="pf-control min-h-[45px] text-sm font-bold btn-premium-gold rounded-full cursor-pointer"
          >
            تم
          </button>
        </div>
      </div>
    </div>
  );
}
