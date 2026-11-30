'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Star, Quote, ChevronRight, ChevronLeft } from 'lucide-react';
import AvatarSvg from '@/components/common/AvatarSvg';

const TESTIMONIALS = [
  {
    id: 1,
    quote: 'تجربة ممتازة في التملك مع شركة مار العقارية. الشقة واسعة والتشطيبات الترا سوبر لوكس والموقف الخاص مريح جداً.',
    author: 'أبو محمد',
    project: 'جدة، حي السلامة - مشروع أمل ستارز',
    gender: 'male',
    rating: 5,
  },
  {
    id: 2,
    quote: 'التعامل مع مار العقارية كان من أرقى التجارب. استلمت شقتي في الرياض بتشطيبات وتفاصيل تفوق التوقعات وخدمة ما بعد البيع متميزة جداً.',
    author: 'نوف الشمري',
    project: 'الرياض، حي الياسمين - مالكة شقة فاخرة',
    gender: 'female',
    rating: 5,
  },
  {
    id: 3,
    quote: 'برنامج إتمام التمويلي سهل علي الكثير من العقبات في حساب القسط وحساب الدفعة الأولى، التوثيق كان سريع جداً.',
    author: 'سالم العتيبي',
    project: 'الرياض، حي الملقا - مستثمر',
    gender: 'male',
    rating: 5,
  },
  {
    id: 4,
    quote: 'أقدر جداً الشفافية والاحترافية العالية. كمستثمرة، ساعدني فريق مار في اختيار أفضل الفرص العقارية ذات العائد الاستثماري المرتفع.',
    author: 'د. سارة الغامدي',
    project: 'جدة، حي الشاطئ - مستثمرة عقارية',
    gender: 'female',
    rating: 5,
  },
  {
    id: 5,
    quote: 'فيلا مخطط السعيد رائعة ومطابقة تماماً للمواصفات المعروضة في الموقع. التعامل راقي والضمانات شاملة.',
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

  const fadeUpVariants = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 12 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: shouldReduceMotion ? 0.05 : 0.3, ease: [0.22, 1, 0.36, 1] },
    },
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
      transition: { duration: shouldReduceMotion ? 0.05 : 0.35, ease: [0.22, 1, 0.36, 1] },
    },
    exit: (dir: number) => ({
      x: shouldReduceMotion ? 0 : dir > 0 ? 24 : -24,
      opacity: 0,
      scale: 0.985,
      transition: { duration: shouldReduceMotion ? 0.05 : 0.22, ease: [0.22, 1, 0.36, 1] },
    }),
  };

  return (
    <section
      ref={sectionRef}
      className="relative w-full overflow-x-clip mar-section-space bg-[#F7F7F7] border-y border-gray-200/80 z-10"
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
          className="flex flex-col items-center text-center mb-12 sm:mb-16"
        >
          <motion.div variants={fadeUpVariants} className="mb-3.5">
            <span className="inline-flex items-center gap-2 py-1.5 px-4 text-xs sm:text-sm font-bold text-white bg-[#111315] border border-white/20 rounded-full font-cairo shadow-sm">
              <Quote className="w-3.5 h-3.5 text-white shrink-0" aria-hidden="true" />
              <span>آراء عملائنا</span>
            </span>
          </motion.div>
          <motion.h2
            variants={fadeUpVariants}
            className="mar-section-title font-bold text-brand-black font-heading heading-engraved"
          >
            تجارب حقيقية لشركاء النجاح
          </motion.h2>
        </motion.div>

        <div className="relative max-w-4xl mx-auto px-2 sm:px-12">
          <div
            className="relative bg-white border border-gray-200 rounded-[2rem] p-6 sm:p-10 md:p-14 shadow-[0_20px_50px_rgba(0,0,0,0.06)] hover:shadow-[0_20px_50px_rgba(0,0,0,0.08),0_0_0_1px_rgba(202,160,72,0.3)] hover:border-[#CAA048] transition-[border-color,box-shadow] duration-300 overflow-hidden text-center min-h-[340px] sm:min-h-[320px] flex flex-col justify-between"
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
            onMouseEnter={() => setIsTestimonialHovered(true)}
            onMouseLeave={() => setIsTestimonialHovered(false)}
          >
            <div
              className="absolute top-0 start-0 end-0 h-1.5 bg-gradient-to-r from-transparent via-[#CAA048] to-transparent rounded-t-full"
              aria-hidden="true"
            />

            <div
              className="absolute top-4 end-8 text-[#CAA048]/15 pointer-events-none select-none"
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
                <div className="flex flex-col items-center gap-2.5 mb-4">
                  <div className="relative w-16 h-16 rounded-full bg-gradient-to-b from-[#1c1d22] to-[#0d0e11] border-2 border-[#CAA048]/60 flex items-center justify-center shadow-md shadow-black/20 overflow-hidden">
                    <AvatarSvg
                      gender={TESTIMONIALS[currentTestimonialIndex].gender as 'male' | 'female'}
                      className="w-10 h-10"
                    />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-brand-black font-heading">
                      {TESTIMONIALS[currentTestimonialIndex].author}
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-600 font-medium mt-0.5 font-cairo">
                      {TESTIMONIALS[currentTestimonialIndex].project}
                    </p>
                  </div>
                </div>

                <div className="flex gap-1.5 text-[#8A6208] mb-5" aria-label={`تقييم ${TESTIMONIALS[currentTestimonialIndex].rating} من 5`}>
                  {[...Array(TESTIMONIALS[currentTestimonialIndex].rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-[#CAA048] text-[#CAA048]" aria-hidden="true" />
                  ))}
                </div>

                <p className="text-base md:text-lg text-brand-black leading-relaxed font-medium max-w-2xl px-2 font-cairo">
                  &ldquo;{TESTIMONIALS[currentTestimonialIndex].quote}&rdquo;
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="flex justify-center md:block mt-6 md:mt-0">
            <button
              type="button"
              onClick={handlePrev}
              className="md:absolute md:top-1/2 md:-start-6 md:-translate-y-1/2 mx-2 md:mx-0 w-12 h-12 rounded-full bg-white border border-gray-200 hover:border-[#CAA048] text-gray-700 hover:text-[#FDE36E] hover:bg-[#111315] flex items-center justify-center shadow-md hover:scale-105 active:scale-95 transition-[transform,background-color,color,border-color] duration-200 cursor-pointer z-10 min-w-[44px] min-h-[44px]"
              aria-label="التقييم السابق"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleNext}
              className="md:absolute md:top-1/2 md:-end-6 md:-translate-y-1/2 mx-2 md:mx-0 w-12 h-12 rounded-full bg-white border border-gray-200 hover:border-[#CAA048] text-gray-700 hover:text-[#FDE36E] hover:bg-[#111315] flex items-center justify-center shadow-md hover:scale-105 active:scale-95 transition-[transform,background-color,color,border-color] duration-200 cursor-pointer z-10 min-w-[44px] min-h-[44px]"
              aria-label="التقييم التالي"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-center justify-center mt-8">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-gray-200/90 bg-white/95 px-3 py-1.5 shadow-[0_4px_25px_rgba(0,0,0,0.05)]">
              {TESTIMONIALS.map((t, idx) => {
                const isActive = idx === currentTestimonialIndex;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => goToIndex(idx)}
                    className="group relative flex min-h-[28px] min-w-[28px] items-center justify-center cursor-pointer px-1 focus-visible:outline-2 focus-visible:outline-[#CAA048] rounded-full"
                    aria-label={`التقييم ${idx + 1}`}
                    aria-current={isActive ? 'true' : undefined}
                  >
                    <span
                      className={`block rounded-full transition-[width,background-color] duration-300 ${
                        isActive
                          ? 'h-2.5 w-7 bg-[#CAA048] shadow-[0_2px_10px_rgba(202,160,72,0.45)]'
                          : 'size-2.5 bg-gray-400 group-hover:bg-gray-600'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
