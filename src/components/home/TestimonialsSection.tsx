'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Star, Quote, ChevronRight, ChevronLeft } from 'lucide-react';
import AvatarSvg from '@/components/common/AvatarSvg';
import {
  LUXURY_EASE,
  RevealEyebrow,
  RevealTitle,
} from '@/components/motion/LuxuryMotion';

const TESTIMONIALS = [
  {
    id: 1,
    quote: 'تجربة ممتازة في التملك مع شركة مار العقارية. الشقة واسعة والتشطيبات الترا سوبر لوكس والموقف الخاص مريح جدا.',
    author: 'أبو محمد',
    project: 'جدة، حي السلامة - مشروع أمل ستارز',
    gender: 'male',
    rating: 5,
  },
  {
    id: 2,
    quote: 'التعامل مع مار العقارية كان من أرقى التجارب. استلمت شقتي في الرياض بتشطيبات وتفاصيل تفوق التوقعات وخدمة ما بعد البيع متميزة جدا.',
    author: 'نوف الشمري',
    project: 'الرياض، حي الياسمين - مالكة شقة فاخرة',
    gender: 'female',
    rating: 5,
  },
  {
    id: 3,
    quote: 'برنامج إتمام التمويلي سهل علي الكثير من العقبات في حساب القسط وحساب الدفعة الأولى، التوثيق كان سريع جدا.',
    author: 'سالم العتيبي',
    project: 'الرياض، حي الملقا - مستثمر',
    gender: 'male',
    rating: 5,
  },
  {
    id: 4,
    quote: 'أقدر جدا الشفافية والاحترافية العالية. كمستثمرة، ساعدني فريق مار في اختيار أفضل الفرص العقارية ذات العائد الاستثماري المرتفع.',
    author: 'د. سارة الغامدي',
    project: 'جدة، حي الشاطئ - مستثمرة عقارية',
    gender: 'female',
    rating: 5,
  },
  {
    id: 5,
    quote: 'فيلا مخطط السعيد رائعة ومطابقة تماما للمواصفات المعروضة في الموقع. التعامل راقي والضمانات شاملة.',
    author: 'خالد الحربي',
    project: 'جدة، مخطط السعيد - مالك فيلا',
    gender: 'male',
    rating: 5,
  },
  {
    id: 6,
    quote: 'كمطور عقاري أقدر التفاصيل الهندسية الممتازة التي تنفذها شركة مار العقارية. تشطيبات راقية واستغلال ذكي للمساحات.',
    author: 'م. سلطان المقاطي',
    project: 'جدة، حي النعيم - مستثمر عقاري',
    gender: 'male',
    rating: 5,
  },
];

export default function TestimonialsSection() {
  const shouldReduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const [isInView, setIsInView] = useState(false);
  const [currentTestimonialIndex, setCurrentTestimonialIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const [isTestimonialHovered, setIsTestimonialHovered] = useState(false);
  const minSwipeDistance = 50;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { rootMargin: '100px 0px', threshold: 0 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleNext = () => {
    setDirection(1);
    setCurrentTestimonialIndex((prev) => (prev + 1) % TESTIMONIALS.length);
  };

  const handlePrev = () => {
    setDirection(-1);
    setCurrentTestimonialIndex((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
  };

  const goToIndex = (targetIndex: number) => {
    if (targetIndex === currentTestimonialIndex) return;
    setDirection(targetIndex > currentTestimonialIndex ? 1 : -1);
    setCurrentTestimonialIndex(targetIndex);
  };

  useEffect(() => {
    if (isTestimonialHovered || !isInView || shouldReduceMotion) return;
    const timer = setInterval(() => {
      handleNext();
    }, 6000);
    return () => clearInterval(timer);
  }, [isTestimonialHovered, isInView, shouldReduceMotion]);

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    if (distance > minSwipeDistance) handleNext();
    else if (distance < -minSwipeDistance) handlePrev();
  };

  const cardVariants = {
    enter: (dir: number) => ({
      x: shouldReduceMotion ? 0 : dir > 0 ? -24 : 24,
      opacity: 0,
      scale: 0.985,
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
      transition: { duration: shouldReduceMotion ? 0.05 : 0.42, ease: LUXURY_EASE },
    },
    exit: (dir: number) => ({
      x: shouldReduceMotion ? 0 : dir > 0 ? 24 : -24,
      opacity: 0,
      scale: 0.985,
      transition: { duration: shouldReduceMotion ? 0.05 : 0.24, ease: LUXURY_EASE },
    }),
  };

  return (
    <section
      ref={sectionRef}
      className="relative w-full overflow-x-clip mar-section-space bg-[#F7F7F7] border-y border-gray-200/80 z-10"
    >
      <div className="relative mar-container z-10">
        <div className="flex flex-col items-center text-center mb-8 sm:mb-12">
          <RevealEyebrow className="mb-4">
            <span className="inline-flex items-center gap-2 py-2 px-4 text-xs sm:text-sm font-bold text-white bg-[#111315] border border-white/20 rounded-full font-cairo shadow-sm">
              <Quote className="w-3.5 h-3.5 text-[#DA9A4E] shrink-0" aria-hidden="true" />
              <span>آراء عملائنا</span>
            </span>
          </RevealEyebrow>
          <RevealTitle accentLine="center">
            <h2 className="mar-section-title font-bold text-brand-black font-heading heading-engraved">
              تجارب حقيقية لشركاء النجاح
            </h2>
          </RevealTitle>
        </div>

        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20, scale: 0.988 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 'some', margin: '0px 0px -15% 0px' }}
          transition={{ duration: shouldReduceMotion ? 0.05 : 0.6, ease: LUXURY_EASE }}
          className="relative max-w-4xl mx-auto"
        >
          <div
            className="group relative mar-card-featured rounded-[2rem] p-6 sm:p-8 md:p-12 overflow-hidden text-center min-h-[380px] sm:min-h-[360px] flex flex-col justify-between"
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
            onMouseEnter={() => setIsTestimonialHovered(true)}
            onMouseLeave={() => setIsTestimonialHovered(false)}
          >
            <div
              className="mar-card-hairline absolute top-0 start-0 end-0 h-[3px] bg-gradient-to-r from-transparent via-[#C98A42]/90 to-transparent rounded-t-full"
              aria-hidden="true"
            />

            <div
              className="absolute top-4 end-8 text-[#C98A42]/14 pointer-events-none select-none"
              aria-hidden="true"
            >
              <Quote className="w-24 h-24 rotate-180" />
            </div>

            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={currentTestimonialIndex}
                custom={direction}
                variants={cardVariants}
                initial="enter"
                animate="center"
                exit="exit"
                className="flex flex-col items-center justify-center flex-1"
              >
                <div className="flex flex-col items-center gap-3 mb-4">
                  <div className="relative w-16 h-16 rounded-full bg-gradient-to-b from-[#1c1d22] to-[#0d0e11] border-2 border-[#C98A42]/70 ring-4 ring-[#FAF8F4] flex items-center justify-center shadow-md shadow-black/15 overflow-hidden">
                    <AvatarSvg
                      gender={TESTIMONIALS[currentTestimonialIndex].gender as 'male' | 'female'}
                      className="w-10 h-10"
                    />
                  </div>
                  <div>
                    <h3 className="text-[length:var(--pf-type-h3)] font-bold text-brand-black font-heading">
                      {TESTIMONIALS[currentTestimonialIndex].author}
                    </h3>
                    <p className="text-xs sm:text-sm mar-text-meta mt-1 font-cairo">
                      {TESTIMONIALS[currentTestimonialIndex].project}
                    </p>
                  </div>
                </div>

                <div className="flex gap-1 text-[#945E24] mb-4" aria-label={`تقييم ${TESTIMONIALS[currentTestimonialIndex].rating} من 5`}>
                  {[...Array(TESTIMONIALS[currentTestimonialIndex].rating)].map((_, i) => (
                    <Star key={i} className="w-4.5 h-4.5 fill-[#C98A42] text-[#C98A42]" aria-hidden="true" />
                  ))}
                </div>

                <p className="text-[length:var(--pf-type-lead)] text-[#2E333B] leading-[1.85] font-medium max-w-[29rem] px-2 font-cairo">
                  &ldquo;{TESTIMONIALS[currentTestimonialIndex].quote}&rdquo;
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Unified in-card navigation dock (arrows + compact indicators) */}
            <div className="mt-6 pt-6 border-t border-gray-100 flex items-center justify-center">
              <div className="inline-flex items-center gap-2 sm:gap-3 rounded-full border border-gray-200/80 bg-[#FAF8F5] p-1 shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="flex size-11 p-0 items-center justify-center rounded-full bg-white border border-gray-200/80 text-[#111315] hover:border-[#C98A42] hover:bg-[#111315] hover:text-[#DA9A4E] shadow-xs hover:scale-105 active:scale-95 transition-[transform,background-color,color,border-color] duration-200 cursor-pointer shrink-0"
                  aria-label="التقييم السابق"
                >
                  <ChevronRight className="size-4.5" aria-hidden="true" />
                </button>

                <div className="flex items-center gap-1 px-1">
                  {TESTIMONIALS.map((t, idx) => {
                    const isActive = idx === currentTestimonialIndex;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => goToIndex(idx)}
                        className={`group relative flex h-11 p-0 items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C98A42] rounded-full transition-[width] duration-300 ${
                          isActive ? 'w-8' : 'w-4'
                        }`}
                        aria-label={`التقييم ${idx + 1}`}
                        aria-current={isActive ? 'true' : undefined}
                      >
                        <span
                          className={`block h-2 rounded-full transition-[width,background-color,box-shadow] duration-300 ${
                            isActive
                              ? 'w-7 bg-[#C98A42] shadow-[0_2px_8px_rgba(201,138,66,0.45)]'
                              : 'w-2 bg-gray-300 group-hover:bg-[#C98A42]/65'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleNext}
                  className="flex size-11 p-0 items-center justify-center rounded-full bg-white border border-gray-200/80 text-[#111315] hover:border-[#C98A42] hover:bg-[#111315] hover:text-[#DA9A4E] shadow-xs hover:scale-105 active:scale-95 transition-[transform,background-color,color,border-color] duration-200 cursor-pointer shrink-0"
                  aria-label="التقييم التالي"
                >
                  <ChevronLeft className="size-4.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
