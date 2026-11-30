'use client';

import React from 'react';
import { Award, ShieldCheck, Clock, HelpCircle } from 'lucide-react';
import {
  RevealEyebrow,
  RevealTitle,
  RevealCard,
} from '@/components/motion/LuxuryMotion';

export default function WhyUsSection() {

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
      className="relative w-full overflow-hidden mar-section-space bg-[#FAF8F5] border-y border-[#E9E2D6] z-10"
    >
      <div
        className="absolute top-0 inset-x-0 mx-auto w-[min(380px,70vw)] h-[380px] bg-[#C98A42]/6 rounded-full blur-3xl -z-10 pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative mar-container z-10">
        <div className="flex flex-col items-center text-center mb-12 sm:mb-16">
          <RevealEyebrow className="mb-3.5">
            <span className="inline-flex items-center gap-2 py-1.5 px-4 text-xs sm:text-sm font-bold text-white bg-[#111315] border border-[#C98A42]/35 rounded-full font-cairo shadow-sm">
              <Award className="w-3.5 h-3.5 text-[#DA9A4E] shrink-0" aria-hidden="true" />
              <span>سر تميزنا</span>
            </span>
          </RevealEyebrow>
          <RevealTitle accentLine="center">
            <h2 className="mar-section-title font-bold text-brand-black font-heading heading-engraved">
              لماذا يختار العملاء شركة مار العقارية؟
            </h2>
          </RevealTitle>
        </div>

        <div
          id="why-us-cards-grid"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-center"
        >
          {CARDS.map((card, idx) => {
            const IconComp = card.icon;
            const stepNo = String(idx + 1).padStart(2, '0');
            return (
              <RevealCard key={idx} index={idx} className="h-full">
                <div className="group relative p-7 mar-card-luxury rounded-[1.5rem] hover:-translate-y-1.5 flex flex-col justify-start h-full overflow-hidden">
                  <div
                    className="mar-card-hairline absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#C98A42]/90 to-transparent"
                    aria-hidden="true"
                  />

                  <span
                    aria-hidden="true"
                    className="absolute top-4 end-5 text-xs font-bold text-[#945E24]/45 group-hover:text-[#945E24] font-mono tabular-nums select-none transition-colors duration-300"
                  >
                    {stepNo}
                  </span>

                  <div className="mar-icon-medallion w-14 h-14 mx-auto mb-5 rounded-2xl bg-[#111315] border border-[#C98A42]/45 ring-4 ring-[#FAF8F4] flex items-center justify-center text-[#DA9A4E] shadow-md">
                    <IconComp className="w-6 h-6 text-[#DA9A4E]" strokeWidth={1.85} aria-hidden="true" />
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-brand-black group-hover:text-[#945E24] mb-2.5 transition-colors duration-300 font-heading">
                    {card.title}
                  </h3>
                  <p className="text-sm mar-text-body leading-[1.8] font-cairo">
                    {card.desc}
                  </p>
                </div>
              </RevealCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
