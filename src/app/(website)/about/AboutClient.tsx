'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { motion, useReducedMotion } from 'framer-motion';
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
import {
  LUXURY_EASE,
  RevealEyebrow,
  RevealTitle,
  RevealText,
} from '@/components/motion/LuxuryMotion';

const DynamicCountUp = dynamic(() => import('react-countup'), {
  ssr: false,
});

function LazyStatCounter({
  end,
  decimals,
  separator,
}: {
  end: number;
  decimals?: number;
  separator?: string;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    if (decimals) {
      return <>{end.toFixed(decimals)}</>;
    }
    return <>{separator ? new Intl.NumberFormat('en-US').format(end) : end}</>;
  }

  return (
    <DynamicCountUp
      end={end}
      duration={2}
      decimals={decimals}
      separator={separator}
      enableScrollSpy
      scrollSpyOnce
    />
  );
}

export default function AboutClient() {
  const openInquiry = useInquiryStore((state) => state.open);
  const shouldReduceMotion = useReducedMotion();
  const [activeTimelineYear, setActiveTimelineYear] = useState<number | null>(null);

  const fadeUpVariants = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 14 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: shouldReduceMotion ? 0.05 : 0.45, ease: [0.22, 1, 0.36, 1] as const },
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
        'لا نساوم أبدا في اختيار المواد ومقاييس البناء. نلتزم بأعلى المعايير الهندسية لضمان استدامة عقاراتنا وفخامتها المطلقة.',
    },
    {
      icon: ShieldCheck,
      title: 'الشفافية المطلقة',
      description:
        'نبني جسورا من الثقة المتينة مع شركائنا ومستثمرينا عبر الصدق والوضوح التام في كافة مراحل التطوير والتعاقد.',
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
      title: 'التأسيس والانطلاقة الأولى',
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
        className="mar-subpage-hero relative w-full min-h-[100svh] flex items-center justify-center overflow-hidden bg-[#0d0d0f] pt-20 pb-8 sm:pb-12"
      >
        <div className="pointer-events-none absolute inset-0 z-0 select-none" aria-hidden="true">
          <Image
            src="/hero-bg-about-sunset.jpg"
            alt=""
            aria-hidden="true"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/72 via-black/48 to-black/78" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(8,10,14,0.56)_0%,rgba(8,10,14,0.35)_55%,rgba(8,10,14,0.68)_100%)]" />
        </div>

        <div className="relative z-20 mar-container py-4 sm:py-6 text-center flex flex-col items-center">
          <RevealEyebrow immediate delay={0.02} className="mb-4">
            <span className="inline-flex items-center gap-2 py-2 px-3 sm:px-4 text-xs sm:text-sm font-bold text-white bg-black/65 border border-[#C98A42]/45 rounded-full font-cairo shadow-[0_4px_20px_rgba(0,0,0,0.3)] backdrop-blur-sm whitespace-nowrap">
              <Award className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#DA9A4E] shrink-0" aria-hidden="true" />
              <span>مسيرة الريادة • مار العقارية</span>
            </span>
          </RevealEyebrow>

          <h1 className="mar-page-title text-[length:var(--pf-type-h1)] font-bold leading-[1.2] font-heading mb-4 drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)] text-center">
            <RevealTitle immediate delay={0.08}>
              <span className="block text-white">بناء الغد برؤية</span>
            </RevealTitle>{' '}
            <RevealTitle immediate delay={0.2}>
              <span className="block text-[#DA9A4E] drop-shadow-md font-bold mt-1 sm:mt-2">
                عمرانية رائدة
              </span>
            </RevealTitle>
          </h1>

          <RevealText immediate delay={0.28}>
            <p className="text-[length:var(--pf-type-lead)] text-[#E2E6EE] font-medium leading-[1.7] mb-6 pf-measure mx-auto text-center font-cairo text-balance drop-shadow-sm">
              نصنع مجتمعات عمرانية فاخرة تجمع الخصوصية وجودة التصميم، ونبتكر بيئات استثمارية مستدامة ترتقي بجودة الحياة بالمملكة.
            </p>
          </RevealText>

          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.54, delay: 0.36, ease: LUXURY_EASE }}
            className="pf-actions flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-md sm:max-w-none mb-6 sm:mb-8"
          >
            <Link
              href="/properties"
              className="pf-control w-full sm:w-auto min-h-[44px] py-3 text-sm font-bold btn-premium-gold flex items-center justify-center gap-2 cursor-pointer font-cairo rounded-full"
            >
              <Building2 className="w-4 h-4 shrink-0 text-[#111315]" aria-hidden="true" />
              <span>تصفح الوحدات السكنية</span>
            </Link>

            <Link
              href="/projects"
              className="pf-control w-full sm:w-auto min-h-[44px] py-3 text-sm font-bold bg-black/55 hover:bg-black/80 text-white border border-white/25 hover:border-[#C98A42] rounded-full flex items-center justify-center gap-2 transition-[background-color,border-color] duration-200 backdrop-blur-sm font-cairo text-center shadow-lg"
            >
              <Briefcase className="w-4 h-4 shrink-0 text-[#DA9A4E]" aria-hidden="true" />
              <span>مشاريعنا المعمارية</span>
            </Link>
          </motion.div>

          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="w-full bg-black/55 backdrop-blur-md border border-white/20 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-[0_24px_60px_rgba(0,0,0,0.4)] relative overflow-hidden"
          >
            <div
              className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#C98A42] to-transparent"
              aria-hidden="true"
            />

            <div id="about-stats-grid" className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 relative z-10">
              <div className="flex flex-col items-center justify-center text-center group relative">
                <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-[#DA9A4E] mb-2 group-hover:scale-105 group-hover:border-[#C98A42] transition-[transform,border-color] duration-250 shadow-sm">
                  <Trophy className="w-5 h-5 text-[#DA9A4E]" aria-hidden="true" />
                </div>
                <span className="block text-[length:var(--pf-type-h2)] font-bold text-[#DA9A4E] font-heading tabular-nums leading-none mb-2 drop-shadow-sm" dir="ltr">
                  +<LazyStatCounter end={15} />
                </span>
                <span className="block text-sm font-bold text-white font-cairo">
                  عاما من الخبرة
                </span>
                <div className="absolute left-0 top-[15%] bottom-[15%] w-[1px] bg-white/15 hidden lg:block" aria-hidden="true" />
              </div>

              <div className="flex flex-col items-center justify-center text-center group relative">
                <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-[#DA9A4E] mb-2 group-hover:scale-105 group-hover:border-[#C98A42] transition-[transform,border-color] duration-250 shadow-sm">
                  <Building2 className="w-5 h-5 text-[#DA9A4E]" aria-hidden="true" />
                </div>
                <span className="block text-[length:var(--pf-type-h2)] font-bold text-[#DA9A4E] font-heading tabular-nums leading-none mb-2 drop-shadow-sm" dir="ltr">
                  +<LazyStatCounter end={5} />K
                </span>
                <span className="block text-sm font-bold text-white font-cairo">
                  وحدة سكنية
                </span>
                <div className="absolute left-0 top-[15%] bottom-[15%] w-[1px] bg-white/15 hidden lg:block" aria-hidden="true" />
              </div>

              <div className="flex flex-col items-center justify-center text-center group relative">
                <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-[#DA9A4E] mb-2 group-hover:scale-105 group-hover:border-[#C98A42] transition-[transform,border-color] duration-250 shadow-sm">
                  <Landmark className="w-5 h-5 text-[#DA9A4E]" aria-hidden="true" />
                </div>
                <span className="block text-[length:var(--pf-type-h2)] font-bold text-[#DA9A4E] font-heading tabular-nums leading-none mb-2 drop-shadow-sm" dir="ltr">
                  +<LazyStatCounter end={2.5} decimals={1} />B
                </span>
                <span className="block text-sm font-bold text-white font-cairo">
                  حجم الاستثمارات
                </span>
                <div className="absolute left-0 top-[15%] bottom-[15%] w-[1px] bg-white/15 hidden lg:block" aria-hidden="true" />
              </div>

              <div className="flex flex-col items-center justify-center text-center group relative">
                <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-[#DA9A4E] mb-2 group-hover:scale-105 group-hover:border-[#C98A42] transition-[transform,border-color] duration-250 shadow-sm">
                  <ShieldCheck className="w-5 h-5 text-[#DA9A4E]" aria-hidden="true" />
                </div>
                <span className="block text-[length:var(--pf-type-h2)] font-bold text-[#DA9A4E] font-heading tabular-nums leading-none mb-2 drop-shadow-sm" dir="ltr">
                  <LazyStatCounter end={98} />%
                </span>
                <span className="block text-sm font-bold text-white font-cairo">
                  رضا العملاء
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
            viewport={{ once: true, amount: 'some', margin: '0px 0px -15% 0px' }}
            variants={containerVariants}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
          >
            <div className="lg:col-span-7 space-y-6 text-right order-2 lg:order-1">
              <div className="block">
                <motion.span
                  variants={fadeUpVariants}
                  className="inline-flex items-center gap-2 py-2 px-4 text-xs font-bold text-white bg-[#111315] border border-white/20 rounded-full font-cairo shadow-sm"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C98A42]" aria-hidden="true" />
                  قصتنا وإرثنا العقاري
                </motion.span>
              </div>

              <motion.h2
                variants={fadeUpVariants}
                className="mar-section-title font-bold text-brand-black leading-[1.28] font-heading"
              >
                <span>تطوير عقاري ريادي</span>{' '}
                <span className="block text-[#945E24] font-bold mt-1">
                  بأثر معماري مستدام
                </span>
              </motion.h2>

              <motion.p variants={fadeUpVariants} className="text-base pf-measure text-gray-700 leading-relaxed font-cairo">
                انطلقت شركة مار العقارية (MAR Real Estate) برؤية وطنية طموحة تسعى لإعادة صياغة المشهد السكني والاستثماري في المملكة العربية السعودية. نحن نؤمن بأن التطوير العقاري ليس مجرد تشييد مبان خرسانية، بل هو ابتكار أسلوب حياة متكامل يجسد أرقى معايير الفخامة والخصوصية، ويمنح الأسر السعودية فضاءات معيشية تفيض بالسكينة والأناقة في أكثر المواقع الاستراتيجية تميزا في الرياض وجدة.
              </motion.p>

              <motion.p variants={fadeUpVariants} className="text-base pf-measure text-gray-700 leading-relaxed font-cairo">
                ترتكز استراتيجيتنا على دمج الابتكار المعماري مع الالتزام الهندسي الصارم بكود البناء السعودي وأعلى معايير الاستدامة وكفاءة الطاقة. ومن خلال منظومة متكاملة تخضع لأدق معايير الحوكمة والترخيص عبر منصات الهيئة العامة للعقار (رخصة فال وإتمام)، نضمن لعملائنا وشركائنا رحلة تملك موثوقة واستثمارا متناميا يحافظ على أصالته وقيمته عبر الأجيال، انسجاما مع مستهدفات رؤية المملكة 2030 لرفع جودة الحياة.
              </motion.p>

              <motion.div
                variants={fadeUpVariants}
                className="p-6 sm:p-8 bg-white border border-gray-200/90 border-s-4 border-s-[#C98A42] rounded-2xl relative overflow-hidden my-6 shadow-sm group/quote"
              >
                <Quote
                  className="absolute top-4 left-6 w-12 h-12 text-[#C98A42]/20 select-none pointer-events-none"
                  aria-hidden="true"
                />
                <p className="text-base pf-measure text-gray-700 font-medium italic leading-relaxed font-cairo">
                  &ldquo;في مار العقارية، نصيغ مستقبلا سكنيا يلهم الحواس ويدوم للأجيال. استثمارنا الحقيقي يكمن في ثقة عملائنا وشغفنا الدائم بتقديم منتج معماري استثنائي لا يضاهى.&rdquo;
                </p>
                <div className="flex items-center gap-3 mt-4 pt-3 border-t border-gray-100">
                  <div className="w-2 h-2 rounded-full bg-[#C98A42]" aria-hidden="true" />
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
                    src="/projects/mar-project-showcase.webp"
                    alt="مشروع مار العقارية الفاخر"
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
                  <span className="block text-xs font-bold text-white/85 leading-tight font-cairo">15 عاما من</span>
                  <span className="block text-sm font-bold text-[#DA9A4E] font-heading mt-1">الريادة</span>
                  <span className="block text-xs text-white/75 font-mono mt-1" dir="ltr">MAR KSA</span>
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
            viewport={{ once: true, amount: 'some', margin: '0px 0px -15% 0px' }}
            variants={containerVariants}
            className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch"
          >
            <motion.div
              variants={fadeUpVariants}
              className="p-6 sm:p-8 bg-[#F7F7F7] border border-gray-200 hover:border-[#C98A42] hover:-translate-y-1 rounded-3xl shadow-sm flex flex-col justify-between relative overflow-hidden group transition-[transform,border-color,box-shadow] duration-300"
            >
              <div className="text-right space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-[#111315] border border-[#C98A42]/30 flex items-center justify-center text-[#DA9A4E] shadow-sm mb-4 transition-colors group-hover:bg-[#C98A42] group-hover:text-[#111315]">
                  <Eye className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="text-[length:var(--pf-type-h3)] font-bold text-brand-black font-heading">
                  رؤيتنا الاستراتيجية
                </h3>
                <p className="text-base pf-measure text-gray-700 leading-relaxed font-cairo">
                  أن نتبوأ الصدارة كأكثر المطورين العقاريين ثقة وتفضيلا في المملكة العربية السعودية، عبر صياغة مفاهيم سكنية مبتكرة ترتقي بجودة الحياة وتخلق قيمة استثمارية مستدامة تتجاوز توقعات عملائنا الأوفياء وتساهم في إعمار مستقبل حضري مشرف يخدم تطلعات رؤية 2030.
                </p>
              </div>

              <div className="pt-6 mt-6 border-t border-gray-200 flex items-center justify-between">
                <span className="text-xs font-bold text-[#945E24] font-cairo">متوافقة مع رؤية 2030</span>
                <Trophy className="w-4 h-4 text-[#945E24]" aria-hidden="true" />
              </div>
            </motion.div>

            <motion.div
              variants={fadeUpVariants}
              className="p-6 sm:p-8 bg-[#F7F7F7] border border-gray-200 hover:border-[#C98A42] hover:-translate-y-1 rounded-3xl shadow-sm flex flex-col justify-between relative overflow-hidden group transition-[transform,border-color,box-shadow] duration-300"
            >
              <div className="text-right space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-[#111315] border border-[#C98A42]/30 flex items-center justify-center text-[#DA9A4E] shadow-sm mb-4 transition-colors group-hover:bg-[#C98A42] group-hover:text-[#111315]">
                  <Target className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="text-[length:var(--pf-type-h3)] font-bold text-brand-black font-heading">
                  رسالتنا التشغيلية
                </h3>
                <p className="text-base pf-measure text-gray-700 leading-relaxed font-cairo">
                  الالتزام الصارم بأعلى مستويات الجودة الهندسية والمصداقية التشغيلية، وتهيئة بيئات سكنية واستثمارية فائقة الأمان والاستدامة، تلبي أسلوب الحياة العصري للنخبة وتسهم إيجابا في تنمية القطاع العقاري والاقتصادي للوطن.
                </p>
              </div>

              <div className="pt-6 mt-6 border-t border-gray-200 flex items-center justify-between">
                <span className="text-xs font-bold text-[#945E24] font-cairo">التزام هندسي لا مساومة فيه</span>
                <ShieldCheck className="w-4 h-4 text-[#945E24]" aria-hidden="true" />
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* 4. Interactive Legacy Timeline */}
      <section className="mar-section-space relative z-10 bg-[#FAF8F5] border-b border-gray-200/70">
        <div className="mar-container">
          <div className="flex flex-col items-center text-center mb-12">
            <span className="inline-flex items-center gap-2 py-2 px-4 text-sm font-bold text-white bg-[#111315] border border-white/20 rounded-full mb-4 font-cairo shadow-sm">
              <Milestone className="w-4 h-4 text-white shrink-0" aria-hidden="true" />
              <span>رحلة التطوير العقاري</span>
            </span>
            <h2 className="mar-section-title font-bold text-brand-black leading-tight font-heading">
              مسيرة من الإنجازات والنمو
            </h2>
            <p className="mar-section-lead mt-2 pf-measure mx-auto font-cairo text-balance">
              محطات فارقة شكلت مسيرتنا في التطوير العقاري، وصنعت ثقة عملائنا في أبرز مدن المملكة.
            </p>
          </div>

          <div className="relative mt-8">
            <div
              className="absolute top-1/2 left-0 right-0 h-[2px] bg-gray-200 -translate-y-1/2 hidden xl:block z-0"
              aria-hidden="true"
            />

            <div id="about-timeline-grid" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 relative z-10 items-stretch">
              {timelineEvents.map((evt, idx) => {
                const isActive = activeTimelineYear === evt.year;
                return (
                  <motion.div
                    key={evt.year}
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 'some', margin: '0px 0px -15% 0px' }}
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
                            ? 'bg-[#111315] border-[#C98A42] text-[#DA9A4E] scale-105 shadow-md'
                            : 'bg-white border-gray-300 text-brand-black group-hover:border-[#C98A42] group-hover:text-[#945E24]'
                        }`}
                      >
                        <span className="text-xs font-bold font-mono tabular-nums">{evt.year}</span>
                      </div>
                    </div>

                    <div
                      className={`p-6 rounded-2xl border transition-[border-color,box-shadow] duration-250 text-right w-full min-h-[160px] flex flex-col justify-between flex-1 ${
                        isActive
                          ? 'bg-white border-[#C98A42] shadow-[0_12px_30px_rgba(0,0,0,0.06),0_0_0_1px_rgba(201,138,66,0.35)] text-brand-black'
                          : 'bg-white border-gray-200 text-gray-700 hover:border-[#C98A42]/50'
                      }`}
                    >
                      <div>
                        <h3 className="text-[length:var(--pf-type-h3)] font-bold font-heading mb-2 text-brand-black">
                          {evt.title}
                        </h3>
                        <p className="text-sm pf-measure text-gray-600 leading-relaxed font-cairo">
                          {evt.description}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-gray-100 mt-4 flex items-center justify-between">
                        <span className="text-xs font-bold font-mono text-gray-600" dir="ltr">
                          MAR KSA
                        </span>
                        <Calendar className="w-4 h-4 text-[#945E24]" aria-hidden="true" />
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
            viewport={{ once: true, amount: 'some', margin: '0px 0px -15% 0px' }}
            variants={containerVariants}
            className="flex flex-col items-center text-center mb-12"
          >
            <motion.span
              variants={fadeUpVariants}
              className="inline-flex items-center gap-2 py-2 px-4 text-sm font-bold text-white bg-[#111315] border border-white/20 rounded-full mb-3 font-cairo shadow-sm"
            >
              <Target className="w-4 h-4 text-white shrink-0" aria-hidden="true" />
              <span>مبادئنا وقيمنا الراسخة</span>
            </motion.span>
            <h2 className="mar-section-title font-bold text-brand-black leading-tight font-heading">
              الركائز الأساسية لمسيرتنا
            </h2>
            <div className="mt-4 flex items-center justify-center gap-2" aria-hidden="true">
              <div className="w-12 h-[1px] bg-gradient-to-r from-transparent to-[#C98A42]/50" />
              <div className="w-2 h-2 rotate-45 border border-[#C98A42]/60 bg-white" />
              <div className="w-12 h-[1px] bg-gradient-to-l from-transparent to-[#C98A42]/50" />
            </div>
          </motion.div>

          <motion.div
            id="about-values-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 'some', margin: '0px 0px -15% 0px' }}
            variants={containerVariants}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch"
          >
            {values.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={idx}
                  variants={fadeUpVariants}
                  className="group relative p-6 bg-[#F7F7F7] border border-gray-200 hover:border-[#C98A42] hover:-translate-y-1 rounded-3xl shadow-sm transition-[transform,border-color,box-shadow] duration-300 flex flex-col justify-between h-full text-right hover:shadow-[0_16px_36px_rgba(0,0,0,0.06),0_0_0_1px_rgba(201,138,66,0.35)]"
                >
                  <div>
                    <div className="w-12 h-12 mb-4 rounded-2xl bg-[#111315] border border-[#C98A42]/30 flex items-center justify-center text-[#DA9A4E] group-hover:scale-105 transition-transform duration-200 shadow-sm">
                      <Icon className="w-6 h-6" aria-hidden="true" />
                    </div>

                    <h3 className="text-[length:var(--pf-type-h3)] font-bold text-brand-black mb-2 font-heading">
                      {item.title}
                    </h3>
                    <p className="text-sm pf-measure text-gray-600 leading-relaxed font-cairo">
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
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 'some', margin: '0px 0px -15% 0px' }}
            variants={containerVariants}
            className="flex flex-col items-center text-center mb-12"
          >
            <motion.span
              variants={fadeUpVariants}
              className="inline-flex items-center gap-2 py-2 px-4 text-sm font-bold text-white bg-[#111315] border border-white/20 rounded-full mb-4 font-cairo shadow-sm"
            >
              <Workflow className="w-4 h-4 text-[#DA9A4E] shrink-0" aria-hidden="true" />
              <span>منظومة العمل المتكاملة</span>
            </motion.span>

            <motion.h2
              variants={fadeUpVariants}
              className="mar-section-title font-bold text-brand-black leading-snug font-heading"
            >
              <span>إدارة وبناء ممنهج</span>{' '}
              <span className="text-[#945E24]">لموثوقية التنفيذ</span>
            </motion.h2>

            <motion.p
              variants={fadeUpVariants}
              className="mar-section-lead mt-2 pf-measure mx-auto font-cairo text-balance"
            >
              نتبع منهجية تشغيلية دقيقة من اختيار الموقع وحتى التسليم، مع شراكات تنظيمية وتمويلية معتمدة لدى كبرى الجهات بالمملكة.
            </motion.p>
          </motion.div>

          <motion.div
            id="about-ops-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 'some', margin: '0px 0px -15% 0px' }}
            variants={containerVariants}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
          >
            {/* Right Card: 3 Scannable Operational Steps */}
            <motion.div
              variants={fadeUpVariants}
              className="lg:col-span-7 p-6 sm:p-8 bg-white border border-gray-200 hover:border-[#C98A42]/45 transition-colors shadow-sm rounded-3xl text-right flex flex-col justify-between h-full"
            >
              <div>
                <h3 className="font-bold text-brand-black text-[length:var(--pf-type-h3)] font-heading mb-6">
                  مراحل التطوير والتنفيذ الهندسي
                </h3>

                <ol className="space-y-4">
                  <li className="flex items-start gap-4 p-4 rounded-2xl bg-[#FAF8F5] border border-gray-200/80">
                    <span className="w-10 h-10 rounded-xl bg-[#111315] border border-[#C98A42]/40 text-[#DA9A4E] font-mono text-sm font-bold flex items-center justify-center shrink-0 tabular-nums">
                      01
                    </span>
                    <div className="min-w-0">
                      <span className="block text-base font-bold text-brand-black font-heading mb-1">
                        اختيار الموقع ودراسات الجدوى
                      </span>
                      <p className="text-sm text-gray-600 leading-relaxed font-cairo">
                        انتقاء مواقع استراتيجية في كبرى مدن المملكة وفق دراسات مالية وسوقية دقيقة.
                      </p>
                    </div>
                  </li>

                  <li className="flex items-start gap-4 p-4 rounded-2xl bg-[#FAF8F5] border border-gray-200/80">
                    <span className="w-10 h-10 rounded-xl bg-[#111315] border border-[#C98A42]/40 text-[#DA9A4E] font-mono text-sm font-bold flex items-center justify-center shrink-0 tabular-nums">
                      02
                    </span>
                    <div className="min-w-0">
                      <span className="block text-base font-bold text-brand-black font-heading mb-1">
                        التصميم المعماري والرقابة الميدانية
                      </span>
                      <p className="text-sm text-gray-600 leading-relaxed font-cairo">
                        نمذجة هندسية متقدمة وإشراف ميداني يومي يضمن أعلى معايير الجودة والكود السعودي.
                      </p>
                    </div>
                  </li>

                  <li className="flex items-start gap-4 p-4 rounded-2xl bg-[#FAF8F5] border border-gray-200/80">
                    <span className="w-10 h-10 rounded-xl bg-[#111315] border border-[#C98A42]/40 text-[#DA9A4E] font-mono text-sm font-bold flex items-center justify-center shrink-0 tabular-nums">
                      03
                    </span>
                    <div className="min-w-0">
                      <span className="block text-base font-bold text-brand-black font-heading mb-1">
                        الالتزام بالجدول وموثوقية التسليم
                      </span>
                      <p className="text-sm text-gray-600 leading-relaxed font-cairo">
                        تسليم منضبط في المواعيد المحددة بصكوك معتمدة وجاهزية كاملة للتمويل البنكي.
                      </p>
                    </div>
                  </li>
                </ol>
              </div>
            </motion.div>

            {/* Left Card: Official Partners + Direct Consultation CTA */}
            <motion.div
              variants={fadeUpVariants}
              className="lg:col-span-5 p-6 sm:p-8 bg-[#111315] text-white border border-[#C98A42]/35 shadow-xl rounded-3xl text-right relative overflow-hidden flex flex-col justify-between h-full"
            >
              <div
                className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#C98A42] to-transparent"
                aria-hidden="true"
              />

              <div>
                <h3 className="font-bold text-white text-[length:var(--pf-type-h3)] font-heading mb-2">
                  الجهات التمويلية والتنظيمية الشريكة
                </h3>

                <p className="text-sm text-[#D6DCE6] leading-relaxed font-cairo mb-6 text-balance">
                  اعتمادات رسمية لدى كبرى الجهات العقارية والمالية لتوفير حلول تمويلية ميسرة وموثوقة.
                </p>

                <div id="about-partners-grid" className="space-y-3">
                  <div className="p-4 bg-white/[0.06] border border-white/12 hover:border-[#C98A42]/60 transition-colors rounded-2xl flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <ShieldCheck className="w-5 h-5 text-[#DA9A4E] shrink-0" aria-hidden="true" />
                      <span className="text-sm font-bold text-white font-cairo">الهيئة العامة للعقار</span>
                    </div>
                    <span className="text-xs font-bold text-[#DA9A4E] font-mono shrink-0" dir="ltr">
                      REGA LICENSED
                    </span>
                  </div>

                  <div className="p-4 bg-white/[0.06] border border-white/12 hover:border-[#C98A42]/60 transition-colors rounded-2xl flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <Award className="w-5 h-5 text-[#DA9A4E] shrink-0" aria-hidden="true" />
                      <span className="text-sm font-bold text-white font-cairo">برنامج وافي</span>
                    </div>
                    <span className="text-xs font-bold text-[#DA9A4E] font-mono shrink-0" dir="ltr">
                      WAFI APPROVED
                    </span>
                  </div>

                  <div className="p-4 bg-white/[0.06] border border-white/12 hover:border-[#C98A42]/60 transition-colors rounded-2xl flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <Landmark className="w-5 h-5 text-[#DA9A4E] shrink-0" aria-hidden="true" />
                      <span className="text-sm font-bold text-white font-cairo">برنامج سكني</span>
                    </div>
                    <span className="text-xs font-bold text-[#DA9A4E] font-mono shrink-0" dir="ltr">
                      SAKANI PARTNER
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-white/12">
                <button
                  type="button"
                  onClick={openInquiry}
                  className="btn-premium-gold pf-control w-full min-h-[45px] py-3 text-sm font-bold flex items-center justify-center gap-2 cursor-pointer rounded-full font-cairo"
                >
                  <span>احجز استشارتك المجانية الآن</span>
                  <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
