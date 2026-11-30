// src/app/(website)/about/page.tsx
'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import CountUp from 'react-countup';
import {
  Award,
  ShieldCheck,
  Eye,
  Target,
  Quote,
  Heart,
  Landmark,
  Building2,
  Trophy,
  Calendar,
  Briefcase,
  ChevronLeft,
  Milestone,
  Workflow,
} from 'lucide-react';
import { useInquiryStore } from '@/store/useInquiryStore';

export default function AboutPage() {
  const openInquiry = useInquiryStore((state) => state.open);
  const shouldReduceMotion = useReducedMotion();
  const [activeTimelineYear, setActiveTimelineYear] = useState<number | null>(null);

  const fadeUpVariants = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 14 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: shouldReduceMotion ? 0.05 : 0.45, ease: [0.22, 1, 0.36, 1] },
    },
  };

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.07,
      },
    },
  };

  const values = [
    {
      icon: Award,
      title: 'الجودة الفائقة',
      description:
        'لا نساوم أبداً في اختيار المواد ومقاييس البناء. نلتزم بأعلى المعايير الهندسية لضمان استدامة عقاراتنا وفخامتها المطلقة.',
    },
    {
      icon: ShieldCheck,
      title: 'الشفافية المطلقة',
      description:
        'نبني جسوراً من الثقة المتينة مع شركائنا ومستثمرينا عبر الصدق والوضوح التام في كافة مراحل التطوير والتعاقد.',
    },
    {
      icon: Landmark,
      title: 'الابتكار المستدام',
      description:
        'ندمج أحدث التقنيات الذكية ومفاهيم الهندسة الصديقة للبيئة لتقديم مجتمعات سكنية عصرية تضمن توفير الطاقة والراحة.',
    },
    {
      icon: Heart,
      title: 'التركيز على العميل',
      description:
        'نضع احتياجات العميل وتطلعاته الاستثمارية في مقدمة أولوياتنا قبل وخلال ومرحلة ما بعد تسليم الوحدات السكنية.',
    },
  ];

  const timelineEvents = [
    {
      year: 2012,
      title: 'التأسيس والإنطلاقة الأولى',
      description:
        'تأسست الشركة بمقرها الرئيسي واضعة التميز الهندسي ومصداقية التنفيذ نصب عينيها لبدء مشاريع عمرانية فريدة بالمنطقة.',
      badge: 'الخطوة الأولى',
    },
    {
      year: 2017,
      title: 'برنامج أمل ستارز والريادة السكنية',
      description:
        'إطلاق وتسليم سلسلة مشاريع "أمل ستارز" بأرقى أحياء جدة، مسجلين تسليم أكثر من 250 وحدة سكنية متكاملة لعملائنا.',
      badge: 'إنجازات فارقة',
    },
    {
      year: 2021,
      title: 'التوسع الجغرافي والشراكات الكبرى',
      description:
        'دخول سوق التطوير العقاري في الرياض بمشاريع نوعية، واعتماد مشاريعنا لدى البنوك والجهات التمويلية الوطنية الكبرى.',
      badge: 'آفاق جديدة',
    },
    {
      year: 2026,
      title: 'الاستدامة والحلول السكنية الذكية',
      description:
        'تبني حلول البناء المستدام الصديق للبيئة وتطوير مشاريع ذكية بالكامل تواكب أسلوب الحياة العصري وتطلعات رؤية 2030.',
      badge: 'الريادة المستقبلية',
    },
  ];

  return (
    <main className="bg-white text-brand-black min-h-screen relative font-cairo" dir="rtl">
      {/* 1. Full-screen Hero Section with Integrated Stats */}
      <section
        data-pf-full-bleed="true"
        className="mar-subpage-hero relative w-full min-h-[100svh] flex items-center justify-center overflow-hidden bg-[#0d0d0f] pt-24 sm:pt-32 pb-16 sm:pb-20"
      >
        <div className="pointer-events-none absolute inset-0 z-0 select-none" aria-hidden="true">
          <Image
            src="/hero-bg-about-sunset.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/68 via-black/42 to-black/75" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_25%,rgba(0,0,0,0.42)_100%)]" />
        </div>

        <div className="relative z-20 mar-container text-center flex flex-col items-center">
          <motion.span
            initial={shouldReduceMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-2 py-2 px-5 text-xs sm:text-sm font-bold text-white bg-black/65 border border-[#E6A821]/45 rounded-full font-cairo shadow-[0_4px_20px_rgba(0,0,0,0.3)] backdrop-blur-sm mb-5"
          >
            <Award className="w-4 h-4 text-[#FDE36E] shrink-0" aria-hidden="true" />
            <span>مسيرة الريادة والتميّز المعماري • شركة مار العقارية</span>
          </motion.span>

          <motion.h1
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            className="mar-page-title font-bold leading-[1.2] font-heading mb-6 drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)] text-center"
          >
            <span className="block text-white">بناء الغد برؤية</span>
            <span className="block text-[#FDE36E] drop-shadow-md font-bold mt-1 sm:mt-2">
              مار العقارية
            </span>
          </motion.h1>

          <motion.p
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="text-sm sm:text-base md:text-lg text-white/95 leading-relaxed mb-8 max-w-2xl sm:max-w-3xl mx-auto text-center font-cairo text-pretty drop-shadow-md"
          >
            نصنع مجتمعات عمرانية فاخرة تلبي شغف الرفاهية والخصوصية، ونكرس خبراتنا الهندسية لصياغة بيئات معيشية واستثمارية مستدامة تعيد تعريف جودة الحياة بالمملكة.
          </motion.p>

          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col sm:flex-row items-center justify-center gap-3.5 w-full max-w-md sm:max-w-none mb-10 sm:mb-12"
          >
            <Link
              href="/properties"
              className="w-full sm:w-auto min-h-[46px] py-3.5 px-8 text-xs sm:text-sm font-bold btn-premium-gold flex items-center justify-center gap-2.5 cursor-pointer font-cairo rounded-full"
            >
              <Building2 className="w-4 h-4 shrink-0 text-[#111315]" aria-hidden="true" />
              <span>تصفح الوحدات السكنية</span>
            </Link>

            <Link
              href="/projects"
              className="w-full sm:w-auto min-h-[46px] py-3.5 px-8 text-xs sm:text-sm font-bold bg-black/55 hover:bg-black/80 text-white border border-white/25 hover:border-[#E6A821] rounded-full flex items-center justify-center gap-2.5 transition-[background-color,border-color] duration-200 backdrop-blur-sm font-cairo text-center shadow-lg"
            >
              <Briefcase className="w-4 h-4 shrink-0 text-[#FDE36E]" aria-hidden="true" />
              <span>مشاريعنا المعمارية</span>
            </Link>
          </motion.div>

          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="w-full bg-black/55 backdrop-blur-md border border-white/20 rounded-3xl p-5 sm:p-7 shadow-[0_24px_60px_rgba(0,0,0,0.4)] relative overflow-hidden"
          >
            <div
              className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#E6A821] to-transparent"
              aria-hidden="true"
            />

            <div id="about-stats-grid" className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-7 relative z-10">
              <div className="flex flex-col items-center justify-center text-center group relative">
                <div className="w-11 h-11 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center text-[#FDE36E] mb-3 group-hover:scale-105 group-hover:border-[#E6A821] transition-[transform,border-color] duration-250 shadow-sm">
                  <Trophy className="w-5 h-5 text-[#FDE36E]" aria-hidden="true" />
                </div>
                <span className="block text-2xl sm:text-3xl md:text-4xl font-bold text-[#FDE36E] font-heading tabular-nums leading-none mb-1.5 drop-shadow-sm">
                  <CountUp end={15} duration={2} enableScrollSpy scrollSpyOnce />+
                </span>
                <span className="block text-xs sm:text-sm font-bold text-white font-cairo mb-0.5">
                  عاماً من الخبرة العقارية
                </span>
                <span className="block text-xs text-white/82 font-cairo font-medium">
                  مسيرة ريادية في التطوير الفاخر
                </span>
                <div className="absolute left-0 top-[15%] bottom-[15%] w-[1px] bg-white/15 hidden lg:block" aria-hidden="true" />
              </div>

              <div className="flex flex-col items-center justify-center text-center group relative">
                <div className="w-11 h-11 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center text-[#FDE36E] mb-3 group-hover:scale-105 group-hover:border-[#E6A821] transition-[transform,border-color] duration-250 shadow-sm">
                  <Building2 className="w-5 h-5 text-[#FDE36E]" aria-hidden="true" />
                </div>
                <span className="block text-2xl sm:text-3xl md:text-4xl font-bold text-[#FDE36E] font-heading tabular-nums leading-none mb-1.5 drop-shadow-sm">
                  <CountUp end={5000} duration={2} separator="," enableScrollSpy scrollSpyOnce />+
                </span>
                <span className="block text-xs sm:text-sm font-bold text-white font-cairo mb-0.5">
                  وحدة سكنية واستثمارية
                </span>
                <span className="block text-xs text-white/82 font-cairo font-medium">
                  تم تسليمها وفق معايير عالمية
                </span>
                <div className="absolute left-0 top-[15%] bottom-[15%] w-[1px] bg-white/15 hidden lg:block" aria-hidden="true" />
              </div>

              <div className="flex flex-col items-center justify-center text-center group relative">
                <div className="w-11 h-11 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center text-[#FDE36E] mb-3 group-hover:scale-105 group-hover:border-[#E6A821] transition-[transform,border-color] duration-250 shadow-sm">
                  <Landmark className="w-5 h-5 text-[#FDE36E]" aria-hidden="true" />
                </div>
                <span className="block text-2xl sm:text-3xl md:text-4xl font-bold text-[#FDE36E] font-heading tabular-nums leading-none mb-1.5 drop-shadow-sm" dir="ltr">
                  <CountUp end={2.5} decimals={1} duration={2} enableScrollSpy scrollSpyOnce />B+
                </span>
                <span className="block text-xs sm:text-sm font-bold text-white font-cairo mb-0.5">
                  ريال حجم الاستثمارات
                </span>
                <span className="block text-xs text-white/82 font-cairo font-medium">
                  محفظة تنمو بأعلى العوائد
                </span>
                <div className="absolute left-0 top-[15%] bottom-[15%] w-[1px] bg-white/15 hidden lg:block" aria-hidden="true" />
              </div>

              <div className="flex flex-col items-center justify-center text-center group relative">
                <div className="w-11 h-11 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center text-[#FDE36E] mb-3 group-hover:scale-105 group-hover:border-[#E6A821] transition-[transform,border-color] duration-250 shadow-sm">
                  <ShieldCheck className="w-5 h-5 text-[#FDE36E]" aria-hidden="true" />
                </div>
                <span className="block text-2xl sm:text-3xl md:text-4xl font-bold text-[#FDE36E] font-heading tabular-nums leading-none mb-1.5 drop-shadow-sm" dir="ltr">
                  <CountUp end={98} duration={2} enableScrollSpy scrollSpyOnce />%
                </span>
                <span className="block text-xs sm:text-sm font-bold text-white font-cairo mb-0.5">
                  نسبة رضا العملاء
                </span>
                <span className="block text-xs text-white/82 font-cairo font-medium">
                  ثقة متوارثة ومصداقية كاملة
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. Legacy & Identity Section */}
      <section className="mar-section-space bg-[#FAF8F5] relative overflow-hidden border-b border-gray-200/70">
        <div className="relative mar-container z-10">
          <motion.div
            id="about-story-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.05 }}
            variants={containerVariants}
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center"
          >
            <div className="lg:col-span-7 space-y-5 text-right order-2 lg:order-1">
              <div className="block">
                <motion.span
                  variants={fadeUpVariants}
                  className="inline-flex items-center gap-2 py-1.5 px-4 text-xs font-bold text-white bg-[#111315] border border-white/20 rounded-full font-cairo shadow-sm"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E6A821]" aria-hidden="true" />
                  قصتنا وإرثنا العقاري
                </motion.span>
              </div>

              <motion.h2
                variants={fadeUpVariants}
                className="mar-section-title font-bold text-brand-black leading-[1.28] font-heading"
              >
                <span>مفهوم ريادي للتطوير العقاري</span>
                <span className="block text-[#8A6208] font-bold mt-1">
                  يصنع فارقاً معمارياً مستداماً
                </span>
              </motion.h2>

              <motion.p variants={fadeUpVariants} className="text-sm sm:text-base text-gray-700 leading-relaxed font-cairo">
                انطلقت شركة مار العقارية (MAR Real Estate) برؤية وطنية طموحة تسعى لإعادة صياغة المشهد السكني والاستثماري في المملكة العربية السعودية. نحن نؤمن بأن التطوير العقاري ليس مجرد تشييد مبانٍ خرسانية، بل هو ابتكار أسلوب حياة متكامل يجسد أرقى معايير الفخامة والخصوصية، ويمنح الأسر السعودية فضاءات معيشية تفيض بالسكينة والأناقة في أكثر المواقع الاستراتيجية تميزاً في الرياض وجدة.
              </motion.p>

              <motion.p variants={fadeUpVariants} className="text-sm sm:text-base text-gray-700 leading-relaxed font-cairo">
                ترتكز استراتيجيتنا على دمج الابتكار المعماري مع الالتزام الهندسي الصارم بكود البناء السعودي وأعلى معايير الاستدامة وكفاءة الطاقة. ومن خلال منظومة متكاملة تخضع لأدق معايير الحوكمة والترخيص عبر منصات الهيئة العامة للعقار (رخصة فال وإتمام)، نضمن لعملائنا وشركائنا رحلة تملّك موثوقة واستثماراً متنامياً يحافظ على أصالته وقيمته عبر الأجيال، انسجاماً مع مستهدفات رؤية المملكة 2030 لرفع جودة الحياة.
              </motion.p>

              <motion.div
                variants={fadeUpVariants}
                className="p-6 sm:p-8 bg-white border border-gray-200/90 border-s-4 border-s-[#E6A821] rounded-2xl relative overflow-hidden my-6 shadow-sm group/quote"
              >
                <Quote
                  className="absolute top-4 left-6 w-12 h-12 text-[#E6A821]/20 select-none pointer-events-none"
                  aria-hidden="true"
                />
                <p className="text-sm sm:text-base text-gray-700 font-medium italic leading-relaxed font-cairo">
                  &ldquo;في مار العقارية، نصيغ مستقبلاً سكنياً يلهم الحواس ويدوم للأجيال. استثمارنا الحقيقي يكمن في ثقة عملائنا وشغفنا الدائم بتقديم منتج معماري استثنائي لا يُضاهى.&rdquo;
                </p>
                <div className="flex items-center gap-3 mt-4 pt-3 border-t border-gray-100">
                  <div className="w-2 h-2 rounded-full bg-[#E6A821]" aria-hidden="true" />
                  <span className="text-xs font-bold text-brand-black font-cairo">
                    مجلس الإدارة — شركة مار العقارية
                  </span>
                </div>
              </motion.div>
            </div>

            <div className="lg:col-span-5 relative order-1 lg:order-2 flex items-center justify-center p-4 sm:p-6">
              <div className="relative w-full max-w-[380px] aspect-[4/5]">
                <div
                  data-pf-overlap-ok="true"
                  className="absolute inset-0 rounded-3xl overflow-hidden border border-gray-200 shadow-lg group/img1 z-10"
                >
                  <Image
                    src="/projects/amal-stars-showcase.webp"
                    alt="مشروع مار الفاخر"
                    fill
                    loading="lazy"
                    sizes="(max-width: 1024px) 90vw, 380px"
                    data-pf-overlap-ok="true"
                    className="object-cover transition-transform duration-700 group-hover/img1:scale-105"
                  />
                </div>

                <div
                  data-pf-overlap-ok="true"
                  className="absolute bottom-3 start-3 sm:-bottom-4 sm:-start-4 w-[50%] aspect-square rounded-2xl overflow-hidden border-4 border-white shadow-xl z-20 group/img2"
                >
                  <Image
                    src="/properties/villa.webp"
                    alt="تصميم الفلل المستقلة"
                    fill
                    loading="lazy"
                    sizes="200px"
                    data-pf-overlap-ok="true"
                    className="object-cover transition-transform duration-500 group-hover/img2:scale-105"
                  />
                </div>

                <div className="absolute top-3 end-3 sm:-top-3 sm:-end-3 px-4 py-3 bg-[#111315] text-white border-2 border-white rounded-2xl z-30 flex flex-col items-center justify-center text-center shadow-lg">
                  <span className="block text-xs font-bold text-white/85 leading-tight font-cairo">15 عاماً من</span>
                  <span className="block text-sm font-bold text-[#FDE36E] font-heading mt-0.5">الريادة</span>
                  <span className="block text-xs text-white/75 font-mono mt-0.5" dir="ltr">MAR KSA</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 3. Vision & Mission Section */}
      <section className="mar-section-space bg-white border-b border-gray-200/70 relative z-10">
        <div className="mar-container">
          <motion.div
            id="about-vision-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.05 }}
            variants={containerVariants}
            className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch"
          >
            <motion.div
              variants={fadeUpVariants}
              className="p-7 sm:p-9 bg-[#F7F7F7] border border-gray-200 hover:border-[#E6A821] hover:-translate-y-1 rounded-3xl shadow-sm flex flex-col justify-between relative overflow-hidden group transition-[transform,border-color,box-shadow] duration-300"
            >
              <div className="text-right space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-[#111315] border border-[#E6A821]/30 flex items-center justify-center text-[#FDE36E] shadow-sm mb-4 transition-colors group-hover:bg-[#E6A821] group-hover:text-[#111315]">
                  <Eye className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-brand-black font-heading">
                  رؤيتنا الاستراتيجية
                </h3>
                <p className="text-sm text-gray-700 leading-relaxed font-cairo">
                  أن نتبوأ الصدارة كأكثر المطورين العقاريين ثقة وتفضيلاً في المملكة العربية السعودية، عبر صياغة مفاهيم سكنية مبتكرة ترتقي بجودة الحياة وتخلق قيمة استثمارية مستدامة تتجاوز توقعات عملائنا الأوفياء وتساهم في إعمار مستقبل حضري مشرف يخدم تطلعات رؤية 2030.
                </p>
              </div>

              <div className="pt-5 mt-6 border-t border-gray-200 flex items-center justify-between">
                <span className="text-xs font-bold text-[#8A6208] font-cairo">متوافقة مع رؤية 2030</span>
                <Trophy className="w-4 h-4 text-[#8A6208]" aria-hidden="true" />
              </div>
            </motion.div>

            <motion.div
              variants={fadeUpVariants}
              className="p-7 sm:p-9 bg-[#F7F7F7] border border-gray-200 hover:border-[#E6A821] hover:-translate-y-1 rounded-3xl shadow-sm flex flex-col justify-between relative overflow-hidden group transition-[transform,border-color,box-shadow] duration-300"
            >
              <div className="text-right space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-[#111315] border border-[#E6A821]/30 flex items-center justify-center text-[#FDE36E] shadow-sm mb-4 transition-colors group-hover:bg-[#E6A821] group-hover:text-[#111315]">
                  <Target className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-brand-black font-heading">
                  رسالتنا التشغيلية
                </h3>
                <p className="text-sm text-gray-700 leading-relaxed font-cairo">
                  الالتزام الصارم بأعلى مستويات الجودة الهندسية والمصداقية التشغيلية، وتهيئة بيئات سكنية واستثمارية فائقة الأمان والاستدامة، تلبي أسلوب الحياة العصري للنخبة وتسهم إيجاباً في تنمية القطاع العقاري والاقتصادي للوطن.
                </p>
              </div>

              <div className="pt-5 mt-6 border-t border-gray-200 flex items-center justify-between">
                <span className="text-xs font-bold text-[#8A6208] font-cairo">التزام هندسي لا مساومة فيه</span>
                <ShieldCheck className="w-4 h-4 text-[#8A6208]" aria-hidden="true" />
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* 4. Interactive Legacy Timeline */}
      <section className="mar-section-space relative z-10 bg-[#FAF8F5] border-b border-gray-200/70">
        <div className="mar-container">
          <div className="flex flex-col items-center text-center mb-12">
            <span className="inline-flex items-center gap-2 py-1.5 px-4 text-xs sm:text-sm font-bold text-white bg-[#111315] border border-white/20 rounded-full mb-3.5 font-cairo shadow-sm">
              <Milestone className="w-3.5 h-3.5 text-white shrink-0" aria-hidden="true" />
              <span>رحلة التطوير العقاري</span>
            </span>
            <h2 className="mar-section-title font-bold text-brand-black leading-tight font-heading">
              مسيرة مكللة بالإنجازات والنمو
            </h2>
            <p className="mar-section-lead text-gray-600 mt-2 max-w-xl mx-auto font-cairo">
              المراحل التاريخية التي صنعت فارقاً حقيقياً في تاريخ التطوير السكني والاستثماري بالمملكة
            </p>
          </div>

          <div className="relative mt-8">
            <div
              className="absolute top-1/2 left-0 right-0 h-[2px] bg-gray-200 -translate-y-1/2 hidden lg:block z-0"
              aria-hidden="true"
            />

            <div id="about-timeline-grid" className="grid grid-cols-1 lg:grid-cols-4 gap-6 relative z-10 items-stretch">
              {timelineEvents.map((evt, idx) => {
                const isActive = activeTimelineYear === evt.year;
                return (
                  <motion.div
                    key={evt.year}
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.05 }}
                    transition={{ duration: 0.42, delay: shouldReduceMotion ? 0 : idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
                    className="relative flex flex-col items-center text-center group h-full"
                    onMouseEnter={() => setActiveTimelineYear(evt.year)}
                    onMouseLeave={() => setActiveTimelineYear(null)}
                  >
                    <div className="relative z-10 mb-4 flex flex-col items-center gap-2">
                      <span className="px-3 py-1 text-xs font-bold bg-[#111315] border border-white/20 text-white rounded-full font-cairo whitespace-nowrap shadow-sm">
                        {evt.badge}
                      </span>

                      <div
                        className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-[transform,background-color,border-color,color] duration-250 shadow-sm ${
                          isActive
                            ? 'bg-[#111315] border-[#E6A821] text-[#FDE36E] scale-105 shadow-md'
                            : 'bg-white border-gray-300 text-brand-black group-hover:border-[#E6A821] group-hover:text-[#8A6208]'
                        }`}
                      >
                        <span className="text-xs font-bold font-mono tabular-nums">{evt.year}</span>
                      </div>
                    </div>

                    <div
                      className={`p-5 rounded-2xl border transition-[border-color,box-shadow] duration-250 text-right w-full min-h-[160px] flex flex-col justify-between flex-1 ${
                        isActive
                          ? 'bg-white border-[#E6A821] shadow-[0_12px_30px_rgba(0,0,0,0.06),0_0_0_1px_rgba(230,168,33,0.35)] text-brand-black'
                          : 'bg-white border-gray-200 text-gray-700 hover:border-[#E6A821]/50'
                      }`}
                    >
                      <div>
                        <h3 className="text-base font-bold font-heading mb-2 text-brand-black">
                          {evt.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-cairo">
                          {evt.description}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-gray-100 mt-4 flex items-center justify-between">
                        <span className="text-xs font-bold font-mono text-gray-600" dir="ltr">
                          MAR KSA
                        </span>
                        <Calendar className="w-3.5 h-3.5 text-[#8A6208]" aria-hidden="true" />
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Core Values Section */}
      <section className="mar-section-space bg-white border-b border-gray-200/70 relative z-10">
        <div className="mar-container">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.05 }}
            variants={containerVariants}
            className="flex flex-col items-center text-center mb-12"
          >
            <motion.span
              variants={fadeUpVariants}
              className="inline-flex items-center gap-2 py-1.5 px-4 text-xs sm:text-sm font-bold text-white bg-[#111315] border border-white/20 rounded-full mb-3 font-cairo shadow-sm"
            >
              <Target className="w-3.5 h-3.5 text-white shrink-0" aria-hidden="true" />
              <span>مبادئنا وقيمنا الراسخة</span>
            </motion.span>
            <h2 className="mar-section-title font-bold text-brand-black leading-tight font-heading">
              الركائز الأساسية التي تقود مسيرتنا اليومية
            </h2>
            <div className="mt-4 flex items-center justify-center gap-2" aria-hidden="true">
              <div className="w-12 h-[1px] bg-gradient-to-r from-transparent to-[#E6A821]/50" />
              <div className="w-2 h-2 rotate-45 border border-[#E6A821]/60 bg-white" />
              <div className="w-12 h-[1px] bg-gradient-to-l from-transparent to-[#E6A821]/50" />
            </div>
          </motion.div>

          <motion.div
            id="about-values-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.05 }}
            variants={containerVariants}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch"
          >
            {values.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={idx}
                  variants={fadeUpVariants}
                  className="group relative p-7 bg-[#F7F7F7] border border-gray-200 hover:border-[#E6A821] hover:-translate-y-1 rounded-3xl shadow-sm transition-[transform,border-color,box-shadow] duration-300 flex flex-col justify-between h-full text-right hover:shadow-[0_16px_36px_rgba(0,0,0,0.06),0_0_0_1px_rgba(230,168,33,0.35)]"
                >
                  <div>
                    <div className="w-12 h-12 mb-5 rounded-2xl bg-[#111315] border border-[#E6A821]/30 flex items-center justify-center text-[#FDE36E] group-hover:scale-105 transition-transform duration-200 shadow-sm">
                      <Icon className="w-6 h-6" aria-hidden="true" />
                    </div>

                    <h3 className="text-base font-bold text-brand-black mb-2 font-heading">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-cairo">
                      {item.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* 6. Operational System & Partners Section */}
      <section className="mar-section-space relative z-10 bg-[#FAF8F5]">
        <div className="mar-container">
          <motion.div
            id="about-ops-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.05 }}
            variants={containerVariants}
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center"
          >
            <div className="lg:col-span-6 space-y-5 text-right order-2 lg:order-1">
              <div className="block">
                <motion.span
                  variants={fadeUpVariants}
                  className="inline-flex items-center gap-2 py-1.5 px-4 text-xs sm:text-sm font-bold text-white bg-[#111315] border border-white/20 rounded-full font-cairo shadow-sm"
                >
                  <Workflow className="w-3.5 h-3.5 text-white shrink-0" aria-hidden="true" />
                  <span>منظومة العمل المتكاملة</span>
                </motion.span>
              </div>

              <motion.h2
                variants={fadeUpVariants}
                className="mar-section-title font-bold text-brand-black leading-snug font-heading"
              >
                التميز الإداري والبناء الممنهج <br />
                <span className="text-[#8A6208] font-bold">لضمان دقة وموثوقية التنفيذ</span>
              </motion.h2>

              <motion.p variants={fadeUpVariants} className="text-sm text-gray-700 leading-relaxed font-cairo">
                في شركة مار العقارية، نتبع منهجية تشغيلية صارمة تبدأ من اختيار المواقع الاستراتيجية في كبرى مدن المملكة، مروراً بدراسات الجدوى المالية وتصاميم النمذجة المتقدمة، ووصولاً للتشييد والرقابة الميدانية اليومية. هذا الترتيب الممنهج يضمن بقاء مشاريعنا متوافقة تماماً مع الجداول الزمنية ومطابقة لأرقى متطلبات الجودة.
              </motion.p>

              <motion.p variants={fadeUpVariants} className="text-sm text-gray-700 leading-relaxed font-cairo">
                تعتمد مسيرتنا أيضاً على شراكات استراتيجية مع كبرى الجهات والمنظومات الوطنية المعنية بالتطوير الإسكاني والتنظيمي، مما يضمن موثوقية كاملة لكافة صكوكنا العقارية ومنتجاتنا التمويلية المعتمدة لدى جميع البنوك السعودية.
              </motion.p>

              <motion.div variants={fadeUpVariants} className="pt-2">
                <button
                  type="button"
                  onClick={openInquiry}
                  className="btn-premium-gold min-h-[46px] py-3.5 px-8 text-xs sm:text-sm font-bold flex items-center justify-center gap-2.5 cursor-pointer rounded-full font-cairo"
                >
                  <span>احجز استشارتك المجانية الآن</span>
                  <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>
              </motion.div>
            </div>

            <div className="lg:col-span-6 space-y-6 order-1 lg:order-2">
              <div className="p-7 sm:p-9 bg-white border border-gray-200 hover:border-[#E6A821]/40 transition-colors shadow-sm rounded-3xl text-right relative overflow-hidden">
                <h3 className="font-bold text-brand-black text-base sm:text-lg font-heading mb-2">
                  الجهات التمويلية والتنظيمية الشريكة
                </h3>

                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-cairo mb-6">
                  نعتز بشراكتنا واعتماد مشاريعنا لدى كبرى الجهات العقارية والمالية في المملكة لتوفير الحلول التمويلية الميسرة لكافة المستثمرين والمواطنين.
                </p>

                <div id="about-partners-grid" className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3.5 bg-gray-50 border border-gray-200 rounded-xl flex flex-col items-center justify-center text-center shadow-xs hover:border-[#E6A821] transition-colors">
                    <span className="block text-xs font-bold text-brand-black font-cairo">الهيئة العامة للعقار</span>
                    <span className="block text-xs text-gray-600 font-mono mt-1" dir="ltr">REGA LICENSED</span>
                  </div>
                  <div className="p-3.5 bg-gray-50 border border-gray-200 rounded-xl flex flex-col items-center justify-center text-center shadow-xs hover:border-[#E6A821] transition-colors">
                    <span className="block text-xs font-bold text-brand-black font-cairo">برنامج وافي</span>
                    <span className="block text-xs text-gray-600 font-mono mt-1" dir="ltr">WAFI APPROVED</span>
                  </div>
                  <div className="p-3.5 bg-gray-50 border border-gray-200 rounded-xl flex flex-col items-center justify-center text-center shadow-xs hover:border-[#E6A821] transition-colors">
                    <span className="block text-xs font-bold text-brand-black font-cairo">سكني</span>
                    <span className="block text-xs text-gray-600 font-mono mt-1" dir="ltr">SAKANI PARTNER</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
