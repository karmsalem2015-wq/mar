'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, MapPin, Building, Layers, X } from 'lucide-react';
import CustomSelect from '@/components/ui/CustomSelect';
import { SaudiRiyalSymbol } from '@/components/ui/SaudiRiyalSymbol';

const CITY_OPTIONS = [
  { value: 'all', label: 'كل المدن' },
  { value: 'جدة', label: 'جدة' },
  { value: 'الرياض', label: 'الرياض' },
  { value: 'مكه', label: 'مكة المكرمة' }
];

const TYPE_OPTIONS = [
  { value: 'all', label: 'كل الفئات' },
  { value: 'flat', label: 'شقة سكنية' },
  { value: 'villa', label: 'فيلا مستقلة' },
  { value: 'roof', label: 'ملحق روف / بنتهاوس' },
  { value: 'investment', label: 'فرص استثمارية' }
];

const ROOMS_OPTIONS = [
  { value: 'all', label: 'أي عدد' },
  { value: '4', label: '4 غرف' },
  { value: '5', label: '5 غرف' },
  { value: '6', label: '6 غرف' }
];

const PRICE_OPTIONS = [
  { value: 'all', label: 'أي سعر' },
  { value: '600000', label: 'حتى 600,000 ر.س' },
  { value: '800000', label: 'حتى 800,000 ر.س' },
  { value: '1000000', label: 'حتى 1,000,000 ر.س' },
  { value: '2000000', label: 'حتى 2,000,000 ر.س' },
  { value: '20000000', label: 'حتى 20,000,000 ر.س' }
];

interface SearchBarSectionProps {
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  selectedCity: string;
  setSelectedCity: (val: string) => void;
  selectedType: string;
  setSelectedType: (val: string) => void;
  selectedRooms: string;
  setSelectedRooms: (val: string) => void;
  maxPrice: string;
  setMaxPrice: (val: string) => void;
  handleSearch: (e: React.FormEvent) => void;
  mode?: 'docked' | 'flow';
  idPrefix?: string;
}

export default function SearchBarSection({
  searchQuery,
  setSearchQuery,
  selectedCity,
  setSelectedCity,
  selectedType,
  setSelectedType,
  selectedRooms,
  setSelectedRooms,
  maxPrice,
  setMaxPrice,
  handleSearch,
  mode = 'flow',
  idPrefix = '',
}: SearchBarSectionProps) {
  const [showMobileFilters, setShowMobileFilters] = useState<boolean>(false);
  const formRef = useRef<HTMLFormElement>(null);
  const isDocked = mode === 'docked';

  // Close filter overlay when clicking outside or pressing Escape
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (formRef.current && !formRef.current.contains(event.target as Node)) {
        setShowMobileFilters(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setShowMobileFilters(false);
      }
    }
    if (showMobileFilters) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [showMobileFilters]);

  return (
    <section
      id={`${idPrefix}search-filter-section`}
      className={
        isDocked
          ? "relative z-40 w-full max-w-5xl mx-auto px-2"
          : "relative z-40 w-[94%] sm:w-[92%] max-w-5xl mx-auto px-2 sm:px-4 -mt-8 sm:-mt-16 lg:-mt-20"
      }
    >
      <form ref={formRef} onSubmit={handleSearch} className="relative w-full">
        {/* Fully rounded (pill) search bar container */}
        <div className="p-1 sm:p-2 bg-white/95 backdrop-blur-md border border-gray-200/90 rounded-full shadow-[0_15px_45px_rgba(0,0,0,0.08)] hover:border-[#C98A42]/50 relative z-50 transition-colors duration-250">
          <div className="w-full bg-[#EAEAEA] hover:bg-[#E5E5E5] focus-within:bg-white border border-gray-300/90 focus-within:border-[#C98A42] focus-within:ring-2 focus-within:ring-[#C98A42]/25 rounded-full p-1 sm:p-2 flex items-center justify-between gap-1.5 sm:gap-2 shadow-[inset_0_2px_4px_rgba(0,0,0,0.07)] transition-[background-color,border-color,box-shadow] duration-200">
            {/* Search Input */}
            <div className="flex-1 flex items-center gap-1.5 sm:gap-3 px-2 sm:px-4 min-w-0">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white shadow-xs border border-gray-200/80 flex items-center justify-center shrink-0">
                <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#945E24] shrink-0" aria-hidden="true" />
              </div>
              <input
                id={`${idPrefix}hero-search-input`}
                type="text"
                aria-label="ابحث بالحي أو اسم المشروع أو المعالم"
                placeholder="ابحث بالحي، اسم المشروع، أو المعالم..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full min-h-[44px] bg-transparent border-none outline-none text-[length:var(--pf-type-label)] font-semibold text-brand-black placeholder:text-gray-600 font-cairo text-start min-w-0 truncate"
              />
            </div>

            {/* Clear Query button */}
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-gray-600 hover:text-brand-black bg-white/80 hover:bg-white border border-gray-200/80 shrink-0 p-0 cursor-pointer transition-colors duration-200 w-11 h-11 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full shadow-2xs"
                title="مسح البحث"
                aria-label="مسح حقل البحث"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}

            {/* Search Submit Button */}
            <button
              type="submit"
              className="pf-control max-sm:px-2.5 max-sm:py-0 max-sm:h-[45px] font-bold btn-premium-gold shrink-0 cursor-pointer font-cairo rounded-full whitespace-nowrap"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
              <span>بحث</span>
            </button>

            {/* Advanced Filter Toggle Trigger Button */}
            <button
              type="button"
              onClick={() => setShowMobileFilters(!showMobileFilters)}
              className={`w-11 h-11 min-w-[44px] min-h-[44px] p-0 rounded-full flex items-center justify-center border transition-[background-color,border-color,color,transform] duration-200 cursor-pointer shrink-0 ${
                showMobileFilters
                  ? 'bg-[#111315] text-[#DA9A4E] border-[#C98A42] shadow-md scale-95'
                  : 'bg-white text-gray-700 border-gray-300 hover:border-[#C98A42] hover:text-[#945E24] shadow-xs'
              }`}
              title={showMobileFilters ? "إغلاق التصفية" : "تصفية متقدمة"}
              aria-label={showMobileFilters ? "إغلاق التصفية" : "تصفية متقدمة"}
              aria-expanded={showMobileFilters}
            >
              <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75" />
              </svg>
            </button>
          </div>
        </div>

        {/* Collapsible Advanced Filters Card (Absolute Overlay) */}
        <AnimatePresence>
          {showMobileFilters && (
            <motion.div
              initial={isDocked ? { opacity: 0, y: 10, scale: 0.98 } : { opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={isDocked ? { opacity: 0, y: 10, scale: 0.98 } : { opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className={
                isDocked
                  ? "w-full absolute left-0 right-0 bottom-full mb-3 z-50 max-h-[72vh] overflow-y-auto rounded-3xl"
                  : "w-full absolute left-0 right-0 top-full mt-3 z-50 overflow-visible"
              }
            >
              <div className="p-4 sm:p-6 bg-white/98 backdrop-blur-2xl border border-gray-200/90 rounded-3xl shadow-[0_25px_60px_rgba(0,0,0,0.18)] flex flex-col gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
                  {/* City */}
                  <div className="space-y-2">
                    <label htmlFor={`${idPrefix}filter-city`} className="text-[length:var(--pf-type-label)] font-bold text-gray-700 mb-2 flex items-center gap-1 font-cairo">
                      <MapPin className="w-3.5 h-3.5 text-[#C98A42]" aria-hidden="true" /> المدينة
                    </label>
                    <CustomSelect
                      id={`${idPrefix}filter-city`}
                      title="تصفية بالمدينة"
                      options={CITY_OPTIONS}
                      value={selectedCity}
                      onChange={setSelectedCity}
                    />
                  </div>

                  {/* Type */}
                  <div className="space-y-2">
                    <label htmlFor={`${idPrefix}filter-type`} className="text-[length:var(--pf-type-label)] font-bold text-gray-700 mb-2 flex items-center gap-1 font-cairo">
                      <Building className="w-3.5 h-3.5 text-[#C98A42]" aria-hidden="true" /> نوع العقار
                    </label>
                    <CustomSelect
                      id={`${idPrefix}filter-type`}
                      title="تصفية بنوع العقار"
                      options={TYPE_OPTIONS}
                      value={selectedType}
                      onChange={setSelectedType}
                    />
                  </div>

                  {/* Rooms */}
                  <div className="space-y-2">
                    <label htmlFor={`${idPrefix}filter-rooms`} className="text-[length:var(--pf-type-label)] font-bold text-gray-700 mb-2 flex items-center gap-1 font-cairo">
                      <Layers className="w-3.5 h-3.5 text-[#C98A42]" aria-hidden="true" /> عدد الغرف
                    </label>
                    <CustomSelect
                      id={`${idPrefix}filter-rooms`}
                      title="تصفية بعدد الغرف"
                      options={ROOMS_OPTIONS}
                      value={selectedRooms}
                      onChange={setSelectedRooms}
                    />
                  </div>

                  {/* Max Price */}
                  <div className="space-y-2">
                    <label htmlFor={`${idPrefix}filter-price`} className="text-[length:var(--pf-type-label)] font-bold text-gray-700 mb-2 flex items-center gap-1 font-cairo">
                      <SaudiRiyalSymbol className="w-3.5 h-3.5 text-[#945E24]" /> السعر الأقصى
                    </label>
                    <CustomSelect
                      id={`${idPrefix}filter-price`}
                      title="تصفية بالحد الأقصى للسعر"
                      options={PRICE_OPTIONS}
                      value={maxPrice}
                      onChange={setMaxPrice}
                    />
                  </div>

                  {/* Search & Apply CTA Button */}
                  <div className="space-y-2">
                    <span className="text-[length:var(--pf-type-label)] font-bold text-transparent mb-2 hidden lg:block select-none pointer-events-none">&nbsp;</span>
                    <button
                      type="submit"
                      className="w-full pf-control flex font-bold btn-premium-gold cursor-pointer font-cairo rounded-xl sm:rounded-2xl whitespace-nowrap shadow-md"
                    >
                      <Search className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>تطبيق الفلاتر</span>
                    </button>
                  </div>
                </div>

                {/* Reset filters */}
                {(selectedCity !== 'all' || selectedType !== 'all' || selectedRooms !== 'all' || maxPrice !== 'all') && (
                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCity('all');
                        setSelectedType('all');
                        setSelectedRooms('all');
                        setMaxPrice('all');
                      }}
                      className="pf-control text-gray-600 hover:text-[#945E24] transition-colors duration-200 underline cursor-pointer font-cairo"
                    >
                      إعادة تعيين الفلاتر
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </form>
    </section>
  );
}
