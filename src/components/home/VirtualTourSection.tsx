'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { motion, useReducedMotion } from 'framer-motion';
import { ScanEye } from 'lucide-react';
import {
  LUXURY_EASE,
  RevealEyebrow,
  RevealTitle,
  RevealText,
} from '@/components/motion/LuxuryMotion';

const PanoramaViewer = dynamic(() => import('@/components/ui/PanoramaViewer'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[360px] sm:h-[440px] skeleton-luxury rounded-2xl flex items-center justify-center text-gray-700 text-sm font-cairo">
      جاري تحميل العرض البانورامي...
    </div>
  ),
});

interface VirtualTourSectionProps {
  onOpenInquiry: () => void;
}

export default function VirtualTourSection({ onOpenInquiry }: VirtualTourSectionProps) {
  const shouldReduceMotion = useReducedMotion();
  const sectionRef = React.useRef<HTMLElement>(null);
  const [shouldLoadViewer, setShouldLoadViewer] = React.useState(false);

  React.useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShouldLoadViewer(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoadViewer(true);
          observer.disconnect();
        }
      },
      { rootMargin: '250px 0px', threshold: 0 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative w-full overflow-hidden mar-section-space bg-white border-y border-gray-200/80"
    >
      <div
        className="absolute top-1/2 inset-x-0 mx-auto -translate-y-1/2 w-[min(460px,80vw)] h-[460px] bg-[#C98A42]/5 rounded-full blur-3xl -z-10 pointer-events-none"
        aria-hidden="true"
      />

      <div id="virtual-tour-split-grid" className="relative mar-container z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 xl:gap-8 items-center">
        <div className="lg:col-span-6 xl:col-span-5 flex flex-col items-center lg:items-start text-center lg:text-start space-y-4 lg:space-y-6 z-10">
          <RevealEyebrow className="mb-1">
            <span className="inline-flex items-center gap-2 py-2 px-4 text-xs sm:text-sm font-bold text-white bg-[#111315] border border-white/20 rounded-full font-cairo shadow-sm">
              <ScanEye className="w-3.5 h-3.5 text-[#DA9A4E] shrink-0" aria-hidden="true" />
              <span>تجربة غامرة فريدة</span>
            </span>
          </RevealEyebrow>
          <RevealTitle delay={0.08} accentLine="start" className="max-lg:[&>span]:mx-auto max-lg:[&>span]:origin-center">
            <h2 className="mar-section-title font-bold text-brand-black font-heading heading-engraved">
              جولة افتراضية تفاعلية 360°
            </h2>
          </RevealTitle>
          <RevealText delay={0.18}>
            <p className="text-base mar-text-body leading-[1.7] max-w-[29rem] font-cairo text-balance">
              استكشف مشاريعنا بتجربة بانورامية واقعية، وتفحص التفاصيل الهندسية والتشطيبات الفاخرة قبل زيارتك.
            </p>
          </RevealText>
          <RevealText delay={0.24} className="flex flex-wrap gap-4 pt-2">
            <button
              type="button"
              className="pf-control font-bold btn-premium-gold min-w-[200px] font-cairo shadow-sm cursor-pointer rounded-full"
              onClick={onOpenInquiry}
            >
              احجز جولة حضورية خاصة
            </button>
          </RevealText>
        </div>

        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20, scale: 0.985 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 'some', margin: '0px 0px -15% 0px' }}
          transition={{ duration: shouldReduceMotion ? 0.05 : 0.62, ease: LUXURY_EASE }}
          className="lg:col-span-6 xl:col-span-7 w-full z-10 rounded-3xl overflow-hidden border border-gray-200 shadow-[0_15px_45px_rgba(0,0,0,0.08)] bg-gray-50 p-2 hover:border-[#C98A42] hover:shadow-[0_15px_45px_rgba(0,0,0,0.08),0_0_0_1px_rgba(201,138,66,0.3)] transition-[border-color,box-shadow] duration-300"
        >
          {shouldLoadViewer ? (
            <PanoramaViewer
              imageSrc="/projects/panorama-penthouse.webp"
              heightClass="h-[360px] sm:h-[440px]"
            />
          ) : (
            <div className="w-full h-[360px] sm:h-[440px] bg-gray-100 rounded-2xl flex items-center justify-center text-gray-700 text-sm font-cairo">
              جاري تجهيز العرض البانورامي 360°...
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}
