'use client';

import React from 'react';
import Image from 'next/image';
import { motion, useReducedMotion } from 'framer-motion';
import { Handshake } from 'lucide-react';

const PARTNERS = [
  { id: 1, src: '/1.png', alt: 'شركة الحالي للتطوير العقاري والمقاولات' },
  { id: 2, src: '/2.png', alt: 'دهانات جوتن' },
  { id: 3, src: '/3.png', alt: 'شركة سابك' },
  { id: 4, src: '/4.png', alt: 'مصنع نخبة مار للبلك' },
];

export default function PartnersMarquee() {
  const shouldReduceMotion = useReducedMotion();
  const sectionRef = React.useRef<HTMLElement>(null);
  const [isInView, setIsInView] = React.useState(false);

  React.useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { rootMargin: '150px 0px', threshold: 0 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const fadeUpVariants = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 12 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: shouldReduceMotion ? 0.05 : 0.3, ease: [0.22, 1, 0.36, 1] },
    },
  };

  const MARQUEE_ITEMS = [...PARTNERS, ...PARTNERS, ...PARTNERS, ...PARTNERS];

  return (
    <section
      ref={sectionRef}
      className="relative w-full overflow-x-clip py-12 sm:py-16 bg-white border-b border-gray-200/70 z-10"
    >
      <div className="relative mar-container z-10">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 'some' }}
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.04 } },
          }}
          className="flex flex-col items-center text-center mb-8 sm:mb-10"
        >
          <motion.span
            variants={fadeUpVariants}
            className="inline-flex items-center gap-2 py-1.5 px-4 text-xs sm:text-sm font-bold text-white bg-[#111315] border border-white/20 rounded-full font-cairo shadow-sm mb-3.5"
          >
            <Handshake className="w-3.5 h-3.5 text-white shrink-0" aria-hidden="true" />
            <span>شركاء النجاح</span>
          </motion.span>
          <motion.h2
            variants={fadeUpVariants}
            className="mar-section-title font-bold leading-tight font-heading heading-engraved"
          >
            نعتز بثقتهم لبناء مستقبل واعد
          </motion.h2>

          <motion.div
            variants={fadeUpVariants}
            className="mt-4 flex items-center justify-center gap-2"
            aria-hidden="true"
          >
            <div className="w-16 h-[1px] bg-gradient-to-r from-transparent to-[#B28932]/50" />
            <div className="w-2.5 h-2.5 rotate-45 border border-[#B28932]/60 bg-white shadow-xs" />
            <div className="w-16 h-[1px] bg-gradient-to-l from-transparent to-[#B28932]/50" />
          </motion.div>
        </motion.div>

        <div
          className="w-full relative overflow-x-auto scrollbar-none py-3 sm:py-4 select-none [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          dir="ltr"
        >
          <div
            className="flex flex-row flex-nowrap gap-4 sm:gap-6 w-max animate-marquee-ltr hover:[animation-play-state:paused]"
            style={{ animationPlayState: isInView && !shouldReduceMotion ? 'running' : 'paused' }}
          >
            {MARQUEE_ITEMS.map((partner, idx) => (
              <div
                key={`${partner.id}-marquee-${idx}`}
                dir="rtl"
                className="group relative flex items-center justify-center p-3 sm:p-4 bg-gray-50/70 border border-gray-200/80 hover:border-[#CAA048] rounded-2xl w-[170px] sm:w-[200px] md:w-[220px] h-[110px] sm:h-[125px] md:h-[136px] transition-[transform,border-color,box-shadow] duration-300 overflow-hidden shrink-0 shadow-sm hover:shadow-md hover:-translate-y-1"
              >
                <div className="relative w-full h-full bg-white rounded-xl p-2 sm:p-3 flex items-center justify-center shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-transform duration-300 group-hover:scale-105">
                  <Image
                    src={partner.src}
                    alt={partner.alt}
                    width={160}
                    height={80}
                    loading="lazy"
                    className="h-auto w-auto max-h-[78px] sm:max-h-[92px] md:max-h-[100px] max-w-[92%] object-contain"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
