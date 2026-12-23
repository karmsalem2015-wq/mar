'use client';

import React from 'react';
import Image from 'next/image';
import { motion, useReducedMotion } from 'framer-motion';
import { Compass } from 'lucide-react';
import { Property } from '@/lib/mockData';
import {
  LUXURY_EASE,
  RevealEyebrow,
  RevealTitle,
  RevealText,
  SmoothNumber,
} from '@/components/motion/LuxuryMotion';

interface CitiesSectionProps {
  selectedCity: string;
  setSelectedCity: (city: string) => void;
  properties: Property[];
  cityCounts?: Record<string, number>;
  isLoading?: boolean;
}

export default function CitiesSection({
  selectedCity,
  setSelectedCity,
  properties,
  cityCounts = {},
  isLoading = false,
}: CitiesSectionProps) {
  const shouldReduceMotion = useReducedMotion();

  const getCityCount = (city: string) => {
    return cityCounts[city] ?? properties.filter((p) => p.location.city === city).length;
  };

  const CITIES = [
    {
      id: 'جدة',
      name: 'جدة',
      subtitle: 'عروس البحر الأحمر',
      image: '/cities/jeddah.webp',
      alt: 'واجهة مدينة جدة',
      count: getCityCount('جدة'),
      delay: 0,
    },
    {
      id: 'الرياض',
      name: 'الرياض',
      subtitle: 'عاصمة الحداثة والفرص',
      image: '/cities/riyadh.webp',
      alt: 'أبراج مدينة الرياض',
      count: getCityCount('الرياض'),
      delay: 0.06,
    },
    {
      id: 'مكه',
      name: 'مكة المكرمة',
      subtitle: 'قبلة العالم وبوابة الإيمان',
      image: '/cities/makkah.webp',
      alt: 'المسجد الحرام بمكة المكرمة',
      count: getCityCount('مكه'),
      delay: 0.12,
    },
  ];

  return (
    <div className="relative z-10 w-full bg-[#FAF8F5] mar-section-space md:border-t md:border-gray-200/80">
      <section className="mar-container">
        <div className="flex flex-col items-center text-center mb-8 sm:mb-12">
          <RevealEyebrow className="mb-3 sm:mb-4">
            <span className="inline-flex items-center gap-2 py-2 px-4 text-xs sm:text-sm font-bold text-white bg-[#111315] border border-white/20 rounded-full font-cairo shadow-sm">
              <Compass className="w-3.5 h-3.5 text-[#DA9A4E] shrink-0" aria-hidden="true" />
              <span>وجهاتنا الرئيسية</span>
            </span>
          </RevealEyebrow>
          <RevealTitle accentLine="center" className="mb-4">
            <h2 className="mar-section-title font-bold text-brand-black font-heading heading-engraved">
              اختر وجهتك المفضلة في المملكة
            </h2>
          </RevealTitle>
          <RevealText delay={0.18}>
            <p className="mar-section-lead max-w-md mx-auto font-cairo text-balance">
              نساعدك على امتلاك منزل أحلامك في أرقى أحياء المدن الرئيسية
            </p>
          </RevealText>
        </div>

        <div id="cities-destinations-grid" className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
          {CITIES.map((city) => {
            const isSelected = selectedCity === city.id;
            return (
              <motion.article
                key={city.id}
                initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 20, scale: shouldReduceMotion ? 1 : 0.985 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 'some', margin: '0px 0px -15% 0px' }}
                transition={{
                  duration: shouldReduceMotion ? 0.05 : 0.58,
                  delay: shouldReduceMotion ? 0 : city.delay,
                  ease: LUXURY_EASE,
                }}
                className={`group relative block w-full h-44 sm:h-56 md:h-72 rounded-[1.5rem] overflow-hidden bg-[#0E1116] border text-start cursor-pointer transition-[transform,border-color,box-shadow,opacity] duration-400 shadow-[0_12px_32px_-12px_rgba(17,19,21,0.22)] ${
                  isSelected
                    ? 'ring-2 ring-[#C98A42] border-[#C98A42] scale-[1.015] shadow-[0_16px_40px_rgba(201,138,66,0.28)] z-20'
                    : selectedCity !== 'all'
                      ? 'opacity-55 scale-[0.985] border-[#E6E0D4]'
                      : 'border-[#E6E0D4] hover:-translate-y-1.5 hover:border-[#C98A42] hover:shadow-[0_22px_48px_-14px_rgba(17,19,21,0.3)]'
                }`}
                onClick={() => setSelectedCity(isSelected ? 'all' : city.id)}
              >
                {isSelected && (
                  <span
                    className="absolute top-4 end-4 z-30 bg-[#111315] text-[#DA9A4E] border border-[#C98A42] p-2 rounded-full shadow-lg flex items-center justify-center"
                    aria-hidden="true"
                  >
                    <svg className="w-3.5 h-3.5 text-[#DA9A4E] stroke-[3.5]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                )}

                <div
                  className={`absolute inset-0 bg-[#C98A42]/10 transition-opacity duration-300 z-15 ${isSelected ? 'opacity-100' : 'opacity-0'}`}
                  aria-hidden="true"
                />

                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090B0E]/92 via-[#090B0E]/42 to-[#090B0E]/10 z-10"
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute inset-0 mar-card-img-zoom"
                  aria-hidden="true"
                >
                  <Image
                    src={city.image}
                    alt=""
                    aria-hidden="true"
                    fill
                    loading="lazy"
                    sizes="(max-width: 768px) 85vw, 33vw"
                    className="object-cover"
                  />
                </div>

                <div className="absolute bottom-4 inset-x-4 sm:bottom-6 sm:inset-x-6 z-20 flex items-end justify-between gap-2 text-start">
                  <div className="transition-transform duration-300 group-hover:-translate-y-0.5">
                    <h3 className="text-[length:var(--pf-type-h3)] font-bold text-white mb-0 font-heading drop-shadow-sm">
                      <button
                        type="button"
                        aria-pressed={isSelected}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedCity(isSelected ? 'all' : city.id);
                        }}
                        className="min-h-[45px] inline-flex items-end bg-transparent border-0 p-0 text-start text-inherit font-inherit cursor-pointer focus-visible:outline-2 focus-visible:outline-[#DA9A4E] rounded-md"
                      >
                        {city.name}
                      </button>
                    </h3>
                    <p className="text-sm text-[#DA9A4E] font-medium font-cairo">{city.subtitle}</p>
                  </div>
                  {isLoading ? (
                    <span className="inline-block h-6 w-20 rounded-full skeleton-luxury" />
                  ) : (
                    <span className="mar-glass-badge px-3 py-1 rounded-full text-sm font-semibold font-cairo tabular-nums shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5">
                      <SmoothNumber value={city.count} /> عقار متاح
                    </span>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
