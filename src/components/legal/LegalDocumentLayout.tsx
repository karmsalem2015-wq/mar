import React from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  FileText,
  AlertCircle,
  Mail,
  Phone,
  MapPin,
  ArrowLeft,
} from 'lucide-react';
import { BRAND } from '@/config/brand';
import {
  RevealEyebrow,
  RevealTitle,
  RevealText,
  RevealCard,
} from '@/components/motion/LuxuryMotion';

export type LegalTabKey = 'privacy' | 'terms' | 'disclaimer';

export interface LegalSectionItem {
  id?: string;
  title: string;
  paragraphs: readonly string[];
  bullets?: readonly string[];
}

interface LegalDocumentLayoutProps {
  activeTab: LegalTabKey;
  eyebrow: string;
  titleLead: string;
  titleHighlight: string;
  subtitle: string;
  lastUpdated: string;
  sections: readonly LegalSectionItem[];
}

const LEGAL_TABS: readonly {
  key: LegalTabKey;
  href: string;
  label: string;
  icon: React.ElementType;
}[] = [
  { key: 'privacy', href: '/privacy', label: 'سياسة الخصوصية', icon: ShieldCheck },
  { key: 'terms', href: '/terms', label: 'الشروط والأحكام', icon: FileText },
  { key: 'disclaimer', href: '/disclaimer', label: 'إخلاء المسؤولية', icon: AlertCircle },
];

export default function LegalDocumentLayout({
  activeTab,
  eyebrow,
  titleLead,
  titleHighlight,
  subtitle,
  lastUpdated,
  sections,
}: LegalDocumentLayoutProps) {
  return (
    <main className="min-h-screen bg-[#FAF8F5]" dir="rtl">
      {/* Dark Architectural Hero */}
      <section className="relative overflow-hidden bg-[#0D0F12] text-white pt-20 pb-16 border-b border-white/10">
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#14171D] via-[#0E1014] to-[#090B0E]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[min(680px,90vw)] h-[240px] bg-gradient-to-b from-[#C98A42]/14 via-[#B87B36]/4 to-transparent blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#C98A42]/45 to-transparent"
          aria-hidden="true"
        />

        <div className="relative z-10 mar-container pt-8 sm:pt-12 text-center flex flex-col items-center">
          <RevealEyebrow immediate delay={0.02} className="mb-4">
            <span className="inline-flex items-center gap-2 py-2 px-3 sm:px-4 text-xs sm:text-sm font-bold text-white bg-white/[0.06] border border-[#C98A42]/45 rounded-full font-cairo backdrop-blur-sm whitespace-nowrap">
              <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#DA9A4E] shrink-0" aria-hidden="true" />
              <span>{eyebrow}</span>
            </span>
          </RevealEyebrow>

          <h1 className="mar-page-title text-[length:var(--pf-type-h1)] font-bold font-heading mb-4 text-center">
            <RevealTitle immediate delay={0.08}>
              <span className="inline text-white">{titleLead} </span>
              <span className="inline text-[#DA9A4E]">{titleHighlight}</span>
            </RevealTitle>
          </h1>

          <RevealText immediate delay={0.2}>
            <p className="text-[length:var(--pf-type-lead)] text-[#E2E6EE] font-medium leading-[1.7] pf-measure mx-auto font-cairo text-balance">
              {subtitle}
            </p>
          </RevealText>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs text-[#C6CDD8] font-cairo">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.05] border border-white/12">
              <span className="size-1.5 rounded-full bg-[#DA9A4E]" aria-hidden="true" />
              <span>رخصة فال للوساطة والتسويق:</span>
              <strong className="font-mono text-[#DA9A4E] tabular-nums" dir="ltr">
                1200003346
              </strong>
            </span>
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.05] border border-white/12">
              <span>آخر تحديث: {lastUpdated}</span>
            </span>
          </div>

          {/* Quick Legal Navigation Tabs */}
          <nav
            aria-label="التنقل بين الوثائق القانونية"
            className="mt-8 flex flex-wrap items-center justify-center gap-2 sm:gap-3"
          >
            {LEGAL_TABS.map(({ key, href, label, icon: TabIcon }) => {
              const isActive = key === activeTab;
              return (
                <Link
                  key={key}
                  href={href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`pf-control inline-flex items-center gap-2 min-h-[44px] py-2 rounded-full text-sm font-bold font-cairo transition-[background-color,border-color,color,transform] duration-200 ${
                    isActive
                      ? 'bg-[#181B20] text-[#DA9A4E] border border-[#C98A42] shadow-md'
                      : 'bg-white/[0.05] text-white/85 border border-white/15 hover:border-[#C98A42]/60 hover:text-white hover:bg-white/[0.09]'
                  }`}
                >
                  <TabIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </section>

      {/* Main Legal Clauses */}
      <section className="mar-container mar-section-space">
        <div className="max-w-4xl mx-auto space-y-6">
          {sections.map((section, idx) => {
            const stepNo = String(idx + 1).padStart(2, '0');
            return (
              <RevealCard key={section.title} index={idx}>
                <article
                  id={section.id}
                  className="group relative mar-card-luxury rounded-[1.5rem] p-6 sm:p-8 overflow-hidden scroll-mt-20"
                >
                  <div
                    className="mar-card-hairline absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#C98A42]/90 to-transparent"
                    aria-hidden="true"
                  />

                  <div className="flex items-start gap-3 sm:gap-4 mb-4">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#111315] border border-[#C98A42]/45 text-sm font-bold text-[#DA9A4E] font-mono tabular-nums shadow-xs">
                      {stepNo}
                    </span>
                    <h2 className="text-[length:var(--pf-type-h3)] font-bold text-[#111315] leading-snug pt-1 font-heading">
                      {section.title}
                    </h2>
                  </div>

                  <div className="space-y-3 sm:ps-12">
                    {section.paragraphs.map((paragraph, pIdx) => (
                      <p
                        key={pIdx}
                        className="text-base pf-measure mar-text-body leading-[1.85] font-cairo"
                      >
                        {paragraph}
                      </p>
                    ))}

                    {section.bullets && section.bullets.length > 0 && (
                      <ul className="mt-3 space-y-3 pt-1">
                        {section.bullets.map((bullet, bIdx) => (
                          <li
                            key={bIdx}
                            className="flex items-start gap-3 text-base pf-measure mar-text-body leading-[1.8] font-cairo"
                          >
                            <span
                              className="mt-2 size-1.5 rounded-full bg-[#C98A42] shrink-0"
                              aria-hidden="true"
                            />
                            <span className="pf-measure">{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </article>
              </RevealCard>
            );
          })}

          {/* Official Contact & Legal Inquiries Card */}
          <RevealCard index={sections.length}>
            <div className="relative rounded-[1.5rem] bg-[#111315] text-white border border-[#C98A42]/35 p-6 sm:p-8 overflow-hidden shadow-lg">
              <div
                className="pointer-events-none absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#C98A42]/80 to-transparent"
                aria-hidden="true"
              />
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2 text-start">
                  <span className="inline-flex items-center gap-2 text-sm font-bold text-[#DA9A4E] font-cairo">
                    <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>التواصل والاستفسارات النظامية</span>
                  </span>
                  <h3 className="text-[length:var(--pf-type-h3)] font-bold text-white font-heading">
                    هل لديك استفسار حول بنود هذه الوثيقة؟
                  </h3>
                  <p className="text-base text-[#D0D6E0] leading-relaxed pf-measure font-cairo">
                    يسعد فريق {BRAND.nameAr} بالإجابة على جميع استفساراتكم النظامية أو طلبات تحديث البيانات عبر القنوات الرسمية المعتمدة.
                  </p>
                  <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-white/90 font-cairo">
                    <a
                      href={`tel:${BRAND.contact.primaryPhone.tel}`}
                      className="inline-flex min-h-[44px] items-center gap-2 hover:text-[#DA9A4E] transition-colors font-mono tabular-nums"
                      dir="ltr"
                    >
                      <Phone className="w-4 h-4 text-[#DA9A4E]" aria-hidden="true" />
                      <span>{BRAND.contact.primaryPhone.display}</span>
                    </a>
                    <a
                      href={`mailto:${BRAND.contact.email}`}
                      className="inline-flex min-h-[44px] items-center gap-2 hover:text-[#DA9A4E] transition-colors font-mono"
                      dir="ltr"
                    >
                      <Mail className="w-4 h-4 text-[#DA9A4E]" aria-hidden="true" />
                      <span>{BRAND.contact.email}</span>
                    </a>
                    <span className="inline-flex items-center gap-2 text-[#C6CDD8]">
                      <MapPin className="w-4 h-4 text-[#DA9A4E]" aria-hidden="true" />
                      <span>{BRAND.contact.cityAr}</span>
                    </span>
                  </div>
                </div>

                <Link
                  href="/contact"
                  className="btn-premium-gold pf-control min-h-[44px] py-3 text-sm font-bold rounded-full inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 font-cairo"
                >
                  <span>تواصل مع مستشارينا</span>
                  <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </RevealCard>
        </div>
      </section>
    </main>
  );
}
