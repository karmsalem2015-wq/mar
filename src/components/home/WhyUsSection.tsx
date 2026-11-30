'use client';

import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Award, ShieldCheck, Clock, HelpCircle } from 'lucide-react';

export default function WhyUsSection() {
  const shouldReduceMotion = useReducedMotion();

  const fadeUpVariants = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 12 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: shouldReduceMotion ? 0.05 : 0.3, ease: [0.22, 1, 0.36, 1] },
    },
  };

  const CARDS = [
    {
      icon: Award,
      title: 'جودة بناء وتشييد ممتازة',
      desc: 'نلتزم بمعايير الكود السعودي للبناء مع توفير ضمانات إنشائية شاملة على الهياكل والسباكة والكهرباء.',
    },
    {
      icon: ShieldCheck,
      title: 'الشفافية المطلقة',
      desc: 'عقود قانونية موثقة وخالية من أي رسوم خفية أو بنود غير معلنة. الثقة هي الأساس بيننا وبين عملائنا.',
    },
    {
      icon: Clock,
      title: 'خبرة 15 عاماً',
      desc: 'نفخر بتسليم أكثر من 25 مشروعاً ناجحاً وأكثر من 500 وحدة سكنية لعائلات تنعم بالاستقرار الآن.',
    },
    {
      icon: HelpCircle,
      title: 'دعم ما بعد البيع',
      desc: 'فريق صيانة ودعم فني متاح لتلبية احتياجاتك وإصلاح الأعطال الطارئة حتى بعد تسليم المفاتيح.',
    },
  ];

  return (
    <section
      id="about-section"
      className="relative w-full overflow-hidden mar-section-space bg-white border-y border-gray-200/80 z-10"
    >
      <div
        className="absolute top-0 inset-x-0 mx-auto w-[min(380px,70vw)] h-[380px] bg-[#CAA048]/5 rounded-full blur-3xl -z-10 pointer-events-none"
        aria-hidden="true"
      />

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
              <Award className="w-3.5 h-3.5 text-white shrink-0" aria-hidden="true" />
              <span>سر تميزنا</span>
            </span>
          </motion.div>
          <motion.h2
            variants={fadeUpVariants}
            className="mar-section-title font-bold text-brand-black font-heading heading-engraved"
          >
            لماذا يختار العملاء شركة مار العقارية؟
          </motion.h2>
        </motion.div>

        <motion.div
          id="why-us-cards-grid"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.05 }}
          variants={{
            visible: { transition: { staggerChildren: 0.06 } },
          }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-center"
        >
          {CARDS.map((card, idx) => {
            const IconComp = card.icon;
            return (
              <motion.div
                key={idx}
                variants={fadeUpVariants}
                className="group relative p-7 bg-[#F7F7F7] border border-gray-200/80 hover:border-[#CAA048] rounded-3xl shadow-sm hover:-translate-y-1.5 hover:shadow-[0_20px_45px_rgba(0,0,0,0.08),0_0_0_1px_rgba(202,160,72,0.3)] transition-[transform,border-color,box-shadow] duration-300 flex flex-col justify-between h-full"
              >
                <div
                  className="absolute top-0 start-0 end-0 h-1 bg-gradient-to-r from-transparent via-[#CAA048] to-transparent rounded-t-full opacity-0 group-hover:opacity-100 transition-opacity"
                  aria-hidden="true"
                />

                <div className="w-15 h-15 mx-auto mb-5 rounded-2xl bg-[#111315] border border-[#CAA048]/30 flex items-center justify-center text-[#FDE36E] shadow-sm group-hover:scale-105 transition-transform duration-300">
                  <IconComp className="w-7 h-7 text-[#FDE36E]" aria-hidden="true" />
                </div>

                <h3 className="text-base sm:text-lg font-bold text-brand-black group-hover:text-[#8A6208] mb-3 transition-colors duration-200 font-heading">
                  {card.title}
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed font-cairo">
                  {card.desc}
                </p>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
