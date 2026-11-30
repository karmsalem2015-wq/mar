'use client';

import React from 'react';
import Image from 'next/image';
import { motion, useReducedMotion } from 'framer-motion';
import { KeyRound } from 'lucide-react';
import {
  LUXURY_EASE,
  RevealEyebrow,
  RevealTitle,
  RevealText,
} from '@/components/motion/LuxuryMotion';

interface RequestPropertyBannerProps {
  onOpenInquiry: () => void;
}

export default function RequestPropertyBanner({ onOpenInquiry }: RequestPropertyBannerProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      data-pf-full-bleed="true"
      className="relative w-full min-h-[clamp(26rem,58svh,38rem)] overflow-hidden py-16 md:py-14 bg-[#0D0E11] flex items-center border-y border-[#C98A42]/30"
    >
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#0a0a0a] via-[#121212] to-[#050505] z-0"
        aria-hidden="true"
      />

      <div
        className="absolute top-1/2 end-1/4 w-[min(520px,80vw)] h-[380px] bg-[#C98A42]/12 rounded-full blur-[110px] -translate-y-1/2 pointer-events-none z-0"
        aria-hidden="true"
      />
      <div
        className="absolute bottom-0 start-12 w-[min(300px,60vw)] h-[300px] bg-[#C98A42]/10 rounded-full blur-[90px] pointer-events-none z-0"
        aria-hidden="true"
      />

      <div
        id="request-banner-split-grid"
        className="relative mar-container z-10 grid grid-cols-1 md:grid-cols-2 items-center gap-8 lg:gap-12 py-4"
      >
        <div className="w-full text-center md:text-start space-y-5 z-10 flex flex-col items-center md:items-start">
          <RevealEyebrow>
            <span className="inline-flex items-center gap-2 py-1.5 px-4 text-xs sm:text-sm font-bold text-white bg-white/12 border border-white/25 rounded-full font-cairo shadow-sm backdrop-blur-sm">
              <KeyRound className="w-3.5 h-3.5 text-[#DA9A4E] shrink-0" aria-hidden="true" />
              <span className="text-white font-bold">خدمة اطلب عقارك المتميزة</span>
            </span>
          </RevealEyebrow>

          <RevealTitle delay={0.08}>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white font-heading leading-tight">
              اطلب عقارك
            </h2>
          </RevealTitle>

          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14, scale: 0.96 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 'some', margin: '0px 0px -15% 0px' }}
            transition={{ duration: shouldReduceMotion ? 0.05 : 0.62, delay: 0.14, ease: LUXURY_EASE }}
            className="relative inline-block px-3 py-1"
          >
            <motion.div
              initial={shouldReduceMotion ? false : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 'some', margin: '0px 0px -15% 0px' }}
              transition={{ duration: shouldReduceMotion ? 0.05 : 0.72, delay: 0.24, ease: LUXURY_EASE }}
              className="origin-right absolute top-[54%] -translate-y-1/2 inset-x-0 h-5 sm:h-6 md:h-7 bg-gradient-to-r from-[#C98A42] via-[#E5AD68] to-[#C98A42] border-y border-white/30 z-0 rounded-[2px] shadow-sm"
              aria-hidden="true"
            />
            <span
              className="text-[clamp(2.5rem,4.8vw,4.5rem)] font-bold text-white relative z-10 font-heading leading-[1.15] [-webkit-text-stroke:4px_#C98A42] sm:[-webkit-text-stroke:5px_#C98A42] [text-shadow:0_8px_20px_rgba(201,138,66,0.45)] select-none"
            >
              بخطوة
            </span>
            <span
              aria-hidden="true"
              className="text-[clamp(2.5rem,4.8vw,4.5rem)] font-bold text-white absolute inset-0 px-3 py-1 z-20 font-heading leading-[1.15] pointer-events-none select-none drop-shadow-[0_4px_12px_rgba(201,138,66,0.45)]"
            >
              بخطوة
            </span>
          </motion.div>

          <RevealText delay={0.22}>
            <p className="text-xs sm:text-sm text-[#D8DCE3] font-medium max-w-md leading-[1.85] font-cairo">
              لا داعي للبحث الطويل والمجهد. حدد مواصفات منزلك أو استثمارك العقاري وسيقوم مستشارونا الماليون والعقاريون بتوفير أفضل الفرص المتوافقة مع تطلعاتك.
            </p>
          </RevealText>

          <RevealText delay={0.28} className="pt-2">
            <button
              type="button"
              onClick={onOpenInquiry}
              className="btn-premium-gold py-3.5 px-10 text-sm font-bold rounded-full shadow-lg hover:shadow-2xl cursor-pointer min-h-[46px] font-cairo"
            >
              اطلب الآن
            </button>
          </RevealText>
        </div>

        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 22, scale: 0.96 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 'some', margin: '0px 0px -15% 0px' }}
          transition={{ duration: shouldReduceMotion ? 0.05 : 0.72, ease: LUXURY_EASE }}
          className="w-full h-[240px] sm:h-[320px] md:h-[clamp(22rem,46svh,31rem)] relative z-10 group bg-transparent"
        >
          <Image
            src="/projects/villa_3d_render.webp"
            alt="تصميم ثلاثي الأبعاد لفيلا فخمة"
            fill
            loading="lazy"
            sizes="(max-width: 768px) 100vw, 45vw"
            className="object-contain object-center lg:object-left lg:scale-[1.18] lg:-translate-x-[9%] transition-transform duration-700 ease-out group-hover:-translate-y-2 lg:group-hover:scale-[1.21]"
          />
        </motion.div>
      </div>
    </section>
  );
}
