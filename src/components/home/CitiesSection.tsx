'use client';

import React from 'react';
import Image from 'next/image';
import { motion, useReducedMotion } from 'framer-motion';
import { Compass } from 'lucide-react';
import { Property } from '@/lib/mockData';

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

  const fadeUpVariants = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 12 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: shouldReduceMotion ? 0.05 : 0.3, ease: [0.22, 1, 0.36, 1] },
    },
  };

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
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 'some' }}
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.04 } },
          }}
          className="flex flex-col items-center text-center mb-10 sm:mb-14"
        >
          <motion.div variants={fadeUpVariants} className="mb-3 sm:mb-4">
            <span className="inline-flex items-center gap-2 py-1.5 px-4 text-xs sm:text-sm font-bold text-white bg-[#111315] border border-white/20 rounded-full font-cairo shadow-sm">
              <Compass className="w-3.5 h-3.5 text-white shrink-0" aria-hidden="true" />
              <span>وجهاتنا الرئيسية</span>
            </span>
          </motion.div>
          <motion.h2
            variants={fadeUpVariants}
            className="mar-section-title font-bold text-brand-black mb-3.5 font-heading heading-engraved"
          >
            اختر وجهتك المفضلة في المملكة
          </motion.h2>
          <motion.p
            variants={fadeUpVariants}
            className="mar-section-lead text-gray-600 max-w-2xl sm:max-w-3xl mx-auto font-cairo leading-relaxed text-pretty"
          >
            نساعدك على امتلاك منزل أحلامك في أرقى أحياء المدن الرئيسية
          </motion.p>
        </motion.div>

        <div id="cities-destinations-grid" className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
          {CITIES.map((city) => {
            const isSelected = selectedCity === city.id;
            return (
              <motion.button
                type="button"
                key={city.id}
                initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{
                  duration: shouldReduceMotion ? 0.05 : 0.45,
                  delay: shouldReduceMotion ? 0 : city.delay,
                  ease: [0.22, 1, 0.36, 1],
                }}
                aria-pressed={isSelected}
                className={`group relative block w-full h-44 sm:h-56 md:h-72 rounded-2xl overflow-hidden bg-[#0E1116] border text-start cursor-pointer transition-[transform,border-color,box-shadow,opacity] duration-300 shadow-sm ${
                  isSelected
                    ? 'ring-2 ring-[#CAA048] border-[#CAA048] scale-[1.015] shadow-[0_12px_35px_rgba(202,160,72,0.25)] z-20'
                    : selectedCity !== 'all'
                      ? 'opacity-50 scale-[0.98] border-gray-200'
                      : 'border-gray-200/90 hover:border-[#CAA048] hover:shadow-[0_12px_30px_rgba(0,0,0,0.08)]'
                }`}
                onClick={() => setSelectedCity(isSelected ? 'all' : city.id)}
              >
                {isSelected && (
                  <span
                    className="absolute top-3 end-3 z-30 bg-[#111315] text-[#FDE36E] border border-[#CAA048] p-1.5 rounded-full shadow-lg flex items-center justify-center"
                    aria-hidden="true"
                  >
                    <svg className="w-3.5 h-3.5 text-[#FDE36E] stroke-[3.5]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                )}

                <div
                  className={`absolute inset-0 bg-[#CAA048]/10 transition-opacity duration-300 z-15 ${isSelected ? 'opacity-100' : 'opacity-0'}`}
                  aria-hidden="true"
                />

                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/88 via-black/40 to-black/10 z-10"
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-105"
                  aria-hidden="true"
                >
                  <Image
                    src={city.image}
                    alt=""
                    fill
                    loading="lazy"
                    sizes="(max-width: 640px) 100vw, 33vw"
                    className="object-cover"
                  />
                </div>

                <div className="absolute bottom-4 start-4 sm:bottom-6 sm:start-6 z-20 text-start">
                  <h3 className="text-base sm:text-lg font-bold text-white mb-1 font-heading">{city.name}</h3>
                  <p className="text-xs text-[#FDE36E] font-semibold font-cairo">{city.subtitle}</p>
                  {isLoading ? (
                    <span className="inline-block h-3.5 w-16 rounded skeleton-luxury mt-1.5" />
                  ) : (
                    <p className="text-xs text-white/90 font-bold mt-1.5 font-cairo tabular-nums">
                      {city.count} عقار متاح
                    </p>
                  )}
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
