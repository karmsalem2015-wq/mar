'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { MapPin, Download, ArrowLeft, Building, Building2, Landmark } from 'lucide-react';
import { Project } from '@/lib/mockData';
import RTLContinuousCarousel from '@/components/ui/RTLContinuousCarousel';
import { SarPrice } from '@/components/ui/SaudiRiyalSymbol';
import {
  LUXURY_EASE,
  RevealEyebrow,
  RevealTitle,
} from '@/components/motion/LuxuryMotion';

const projectFallbackImage = '/projects/amal-stars-showcase.webp';
const projectImage = (project: Project) => project.media.hero?.trim() || projectFallbackImage;
const deliveryLabel = (project: Project) => project.specs.completionDate?.trim() || '';
const statusLabel = (status: Project['status']) =>
  status === 'completed'
    ? 'مكتمل'
    : status === 'under_construction'
      ? 'تحت الإنشاء'
      : status === 'upcoming'
        ? 'قريباً'
        : '';

function FeaturedProjectCard({
  project,
  shouldReduceMotion,
}: {
  project: Project;
  shouldReduceMotion?: boolean | null;
}) {
  const tagline = project.tagline?.trim() ?? '';
  const description = project.description?.trim() ?? '';

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, y: 22, scale: 0.988 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 'some', margin: '0px 0px -15% 0px' }}
      transition={{ duration: shouldReduceMotion ? 0.05 : 0.62, ease: LUXURY_EASE }}
      className="group relative w-full mar-card-featured rounded-[1.5rem] sm:rounded-[1.75rem] overflow-hidden mb-10 sm:mb-12"
    >
      <div
        className="mar-card-hairline absolute top-0 start-0 w-full h-[2.5px] bg-gradient-to-r from-transparent via-[#C98A42]/90 to-transparent z-20"
        aria-hidden="true"
      />

      <div id="featured-project-split-grid" className="grid grid-cols-1 lg:grid-cols-12 gap-0">
        <div className="order-1 lg:order-2 lg:col-span-7 relative aspect-[16/10] lg:aspect-auto lg:min-h-[450px] overflow-hidden bg-[#14171D]">
          <div
            data-pf-overlap-ok="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0B0D10]/72 via-[#0B0D10]/14 to-transparent z-10"
            aria-hidden="true"
          />

          <div className="absolute top-3.5 end-3.5 sm:top-5 sm:end-5 z-20 flex flex-wrap gap-2">
            <span className="mar-glass-badge inline-flex items-center gap-1.5 px-3 py-1 sm:px-3.5 sm:py-1.5 text-xs font-bold border-[#C98A42]/60 rounded-full shadow-md font-cairo">
              <span className="size-1.5 rounded-full bg-[#DA9A4E]" aria-hidden="true" />
              <span>مشروع مميز</span>
            </span>
            {statusLabel(project.status) ? (
              <span className="mar-glass-badge inline-flex items-center gap-1.5 px-3 py-1 sm:px-3.5 sm:py-1.5 text-xs font-bold rounded-full font-cairo">
                <span className="size-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                <span>{statusLabel(project.status)}</span>
              </span>
            ) : null}
          </div>

          <Image
            src={projectImage(project)}
            alt={project.name}
            fill
            loading="lazy"
            sizes="(max-width: 1024px) 100vw, 60vw"
            data-pf-overlap-ok="true"
            className="object-cover mar-card-img-zoom"
          />
        </div>

        <div className="order-2 lg:order-1 lg:col-span-5 p-4 sm:p-6 md:p-8 flex flex-col justify-between text-start">
          <div>
            {tagline ? (
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div className="inline-flex items-center gap-1.5 min-w-0 text-[12px] font-medium text-[#646B78] font-cairo">
                  <Building2 className="w-3.5 h-3.5 text-[#945E24]/85 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span className="truncate">{tagline}</span>
                </div>
                <div className="inline-flex items-center gap-1 text-[12.5px] sm:text-[13px] mar-text-meta font-cairo">
                  <MapPin className="w-3.5 h-3.5 text-[#945E24]/85 shrink-0" aria-hidden="true" />
                  <span>{project.location.district}، {project.location.city}</span>
                </div>
              </div>
            ) : null}

            <Link href={`/projects/${project.slug}`} className="block min-h-[28px] mb-1.5 sm:mb-2">
              <h3 className="flex items-center gap-2 text-lg sm:text-[1.35rem] font-bold text-[#111315] leading-snug font-heading group-hover:text-[#945E24] transition-colors duration-300">
                <Building2 className="w-5 h-5 text-[#945E24] shrink-0" strokeWidth={1.85} aria-hidden="true" />
                <span>{project.name}</span>
              </h3>
            </Link>

            {!tagline ? (
              <div className="flex items-center gap-1.5 text-[13px] sm:text-sm mar-text-meta mb-3 sm:mb-3.5 font-cairo">
                <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#945E24] shrink-0" aria-hidden="true" />
                <span>{project.location.district}، {project.location.city}</span>
              </div>
            ) : null}

            {description ? (
              <p className="text-[15px] sm:text-base mar-text-body leading-[1.72] mb-3.5 sm:mb-4 line-clamp-3 font-cairo">
                {description}
              </p>
            ) : null}

            <div className="grid grid-cols-2 gap-3 sm:gap-4 p-3 sm:p-4 rounded-2xl mar-spec-tray mb-3.5 sm:mb-5 text-xs">
              <div>
                <span className="block mar-text-meta mb-0.5 text-xs font-cairo">تاريخ التسليم</span>
                <span className="font-bold text-[#111315] text-xs sm:text-sm font-cairo">{deliveryLabel(project) || 'قريباً'}</span>
              </div>
              <div>
                <span className="block mar-text-meta mb-0.5 text-xs font-cairo">إجمالي الوحدات</span>
                <span className="font-bold text-[#111315] font-cairo text-xs sm:text-sm tabular-nums">{project.specs.totalUnits} وحدة</span>
              </div>
              <div>
                <span className="block mar-text-meta mb-0.5 text-xs font-cairo">نطاق الأسعار</span>
                <span className="font-bold text-[#111315] font-cairo text-xs sm:text-sm inline-flex items-center gap-1 flex-wrap">
                  {project.priceRange.min > 0 ? (
                    <>
                      <span className="font-medium mar-text-meta">تبدأ من</span>
                      <SarPrice amount={project.priceRange.min} symbolClassName="text-[#945E24]" />
                    </>
                  ) : (
                    <span>السعر غير محدد</span>
                  )}
                </span>
              </div>
              <div>
                <span className="block mar-text-meta mb-0.5 text-xs font-cairo">الوحدات المتاحة</span>
                <span
                  className={`font-bold font-cairo text-xs sm:text-sm tabular-nums ${
                    project.specs.availableUnits > 0 ? 'text-emerald-700' : 'text-[#424750]'
                  }`}
                >
                  {project.specs.availableUnits} وحدة
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:gap-3 pt-3.5 sm:pt-4 border-t border-[#EFE9DC] w-full">
            <a
              href={project.brochureUrl || `/brochure-${project.slug}.pdf`}
              target={project.brochureUrl ? '_blank' : undefined}
              rel={project.brochureUrl ? 'noopener noreferrer' : undefined}
              download={!project.brochureUrl}
              className="py-2.5 sm:py-3 px-3 sm:px-4 text-xs sm:text-sm font-bold btn-premium-gold inline-flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer font-cairo min-h-[42px] sm:min-h-[44px] rounded-full shadow-sm whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
              <span>
                تحميل البروفايل <span className="hidden sm:inline">(PDF)</span>
              </span>
            </a>
            <Link
              href={`/projects/${project.slug}`}
              className="py-2.5 sm:py-3 px-3 sm:px-4 text-xs sm:text-sm font-bold btn-mar-outline inline-flex items-center justify-center text-center gap-1.5 sm:gap-2 cursor-pointer font-cairo min-h-[42px] sm:min-h-[44px] rounded-full whitespace-nowrap"
            >
              <span>استعرض المشروع</span>
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function SimplifiedProjectCard({ project }: { project: Project }) {
  const badge = statusLabel(project.status);
  const delivery = deliveryLabel(project);

  return (
    <div className="group relative flex flex-col h-full mar-card-luxury rounded-[1.5rem] overflow-hidden hover:-translate-y-1.5 w-[min(86vw,21rem)] shrink-0">
      <div
        className="mar-card-hairline absolute top-0 start-0 w-full h-[2px] bg-gradient-to-r from-transparent via-[#C98A42]/90 to-transparent z-20"
        aria-hidden="true"
      />

      <div className="relative aspect-[16/10] overflow-hidden bg-[#14171D] border-b border-[#ECE5D8]">
        <div data-pf-overlap-ok="true" className="absolute inset-0 bg-gradient-to-t from-[#0B0D10]/70 via-[#0B0D10]/14 to-transparent z-10" aria-hidden="true" />
        <Image
          src={projectImage(project)}
          alt={project.name}
          fill
          loading="lazy"
          sizes="(max-width: 768px) 280px, 336px"
          data-pf-overlap-ok="true"
          className="object-cover mar-card-img-zoom"
        />
        {badge ? (
          <div className="absolute top-3 end-3 z-20">
            <span className="mar-glass-badge inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold rounded-full font-cairo shadow-sm">
              <span className="size-1.5 rounded-full bg-[#DA9A4E]" aria-hidden="true" />
              <span>{badge}</span>
            </span>
          </div>
        ) : null}
      </div>

      <div className="p-4 sm:p-5 flex flex-col flex-1 text-start">
        <Link href={`/projects/${project.slug}`} prefetch={false} className="block min-h-[28px] mb-1.5">
          <h4 className="flex items-center gap-1.5 text-sm sm:text-[15px] font-bold text-[#111315] group-hover:text-[#945E24] transition-colors duration-300 font-heading min-w-0">
            <Building2 className="w-4 h-4 text-[#945E24] shrink-0" strokeWidth={1.85} aria-hidden="true" />
            <span className="truncate">{project.name}</span>
          </h4>
        </Link>

        <div className="flex items-center gap-1.5 text-xs mar-text-meta mb-3.5 font-cairo">
          <MapPin className="w-3.5 h-3.5 text-[#945E24] shrink-0" aria-hidden="true" />
          <span className="line-clamp-1">{project.location.district}، {project.location.city}</span>
        </div>

        <div className="flex items-center justify-between gap-2 mar-spec-tray rounded-xl px-3 py-2 mb-4 text-xs font-cairo tabular-nums">
          <span className="inline-flex items-center gap-1.5 font-bold text-[#111315]">
            <Building className="w-3.5 h-3.5 text-[#945E24] shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>{project.specs.totalUnits} وحدة</span>
          </span>
          {delivery ? (
            <span className="mar-text-meta font-medium truncate">{delivery}</span>
          ) : project.specs.availableUnits > 0 ? (
            <span className="text-emerald-700 font-semibold">{project.specs.availableUnits} متاح</span>
          ) : (
            <span className="mar-text-meta font-medium truncate">{project.location.city}</span>
          )}
        </div>

        <div className="mt-auto pt-3 border-t border-[#EFE9DC] flex items-center justify-between gap-2 flex-nowrap">
          <div className="min-w-0">
            <span className="block text-xs mar-text-meta font-cairo">يبدأ من</span>
            <div className="text-sm sm:text-[15px] font-bold text-[#111315] font-heading">
              <SarPrice amount={project.priceRange.min} symbolClassName="text-[#945E24]" />
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <a
              href={project.brochureUrl || `/brochure-${project.slug}.pdf`}
              target={project.brochureUrl ? '_blank' : undefined}
              rel={project.brochureUrl ? 'noopener noreferrer' : undefined}
              download={!project.brochureUrl}
              title="تحميل البروفايل PDF"
              aria-label="تحميل البروفايل PDF"
              className="p-2 rounded-full mar-spec-tray hover:bg-[#111315] hover:text-[#DA9A4E] hover:border-[#C98A42] text-[#2E333B] transition-colors cursor-pointer min-w-[40px] min-h-[40px] flex items-center justify-center shrink-0"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
            </a>
            <Link
              href={`/projects/${project.slug}`}
              prefetch={false}
              className="py-2 px-3.5 text-xs font-bold btn-premium-gold rounded-full inline-flex items-center gap-1 cursor-pointer font-cairo text-center min-h-[40px] whitespace-nowrap shrink-0 group/btn"
            >
              <span>التفاصيل</span>
              <ArrowLeft className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover/btn:-translate-x-1" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

interface ProjectHighlightSectionProps {
  projects: Project[];
  isLoading?: boolean;
  onRequestTableData?: () => void;
}

export default function ProjectHighlightSection({
  projects,
  isLoading = false,
  onRequestTableData,
}: ProjectHighlightSectionProps) {
  const shouldReduceMotion = useReducedMotion();
  const [projectsViewMode, setProjectsViewMode] = useState<'grid' | 'table'>('grid');
  const projectsTableRef = useRef<HTMLDivElement>(null);

  const featuredProject = useMemo(() => {
    return projects.find((p) => p.featured) || projects[0];
  }, [projects]);

  // Curated homepage carousel capped to 12 items so DOM stays crisp & fast.
  const carouselProjects = useMemo(() => {
    if (!featuredProject) return [];
    return projects.filter((p) => p.id !== featuredProject.id).slice(0, 12);
  }, [projects, featuredProject]);

  useEffect(() => {
    if (projectsViewMode === 'table') {
      onRequestTableData?.();
      if (projectsTableRef.current) {
        const el = projectsTableRef.current;
        const frame = requestAnimationFrame(() => {
          el.scrollLeft = el.scrollWidth;
        });
        return () => cancelAnimationFrame(frame);
      }
    }
  }, [projectsViewMode, onRequestTableData]);

  return (
    <section id="projects-section" className="bg-[#F7F7F7] border-y border-gray-200/80 mar-section-space scroll-mt-24">
      <div className="mar-container">
        <div className="flex flex-col items-center text-center mb-12 sm:mb-16">
          <RevealEyebrow className="mb-3">
            <span className="inline-flex items-center gap-2 py-1.5 px-4 text-xs sm:text-sm font-bold text-white bg-[#111315] border border-white/20 rounded-full font-cairo shadow-sm">
              <Landmark className="w-3.5 h-3.5 text-[#DA9A4E] shrink-0" aria-hidden="true" />
              <span>مشاريعنا العقارية الكبرى</span>
            </span>
          </RevealEyebrow>
          <RevealTitle accentLine="center">
            <h2 className="mar-section-title font-bold text-brand-black mt-1 font-heading heading-engraved">
              نسعى لإيجاد مجتمعات سكنية متكاملة
            </h2>
          </RevealTitle>

          <div className="flex justify-center mt-6">
            <div className="flex items-center bg-gray-200/70 border border-gray-300 rounded-xl p-1 shrink-0">
              <button
                type="button"
                onClick={() => setProjectsViewMode('grid')}
                className={`px-4 py-2 rounded-lg transition-[background-color,color,border-color,box-shadow] duration-200 cursor-pointer text-xs sm:text-sm font-bold font-cairo min-h-[40px] flex items-center ${
                  projectsViewMode === 'grid'
                    ? 'bg-[#111315] text-white border border-[#C98A42]/60 shadow-sm'
                    : 'text-gray-700 hover:text-brand-black'
                }`}
              >
                كروت العرض
              </button>
              <button
                type="button"
                onClick={() => setProjectsViewMode('table')}
                className={`px-4 py-2 rounded-lg transition-[background-color,color,border-color,box-shadow] duration-200 cursor-pointer text-xs sm:text-sm font-bold font-cairo min-h-[40px] flex items-center ${
                  projectsViewMode === 'table'
                    ? 'bg-[#111315] text-white border border-[#C98A42]/60 shadow-sm'
                    : 'text-gray-700 hover:text-brand-black'
                }`}
              >
                جدول التفاصيل
              </button>
            </div>
          </div>
        </div>

        {projectsViewMode === 'table' ? (
          <div
            ref={projectsTableRef}
            className="custom-table-wrapper w-full max-h-[60vh] overflow-auto rounded-2xl border border-gray-200 bg-white shadow-xl scrollbar-thin mb-12"
            dir="rtl"
          >
            <table className="w-full min-w-[950px] text-start text-xs sm:text-sm table-auto border-collapse" dir="rtl">
              <thead className="sticky top-0 z-20 shadow-sm bg-gray-50">
                <tr className="border-b border-gray-200 text-brand-black font-cairo">
                  <th className="py-4 px-5 font-bold whitespace-nowrap border-x border-gray-200/80 text-start bg-gray-50">الصورة</th>
                  <th className="py-4 px-5 font-bold whitespace-nowrap border-x border-gray-200/80 text-start bg-gray-50">اسم المشروع</th>
                  <th className="py-4 px-5 font-bold whitespace-nowrap border-x border-gray-200/80 text-start bg-gray-50">الموقع</th>
                  <th className="py-4 px-5 font-bold whitespace-nowrap border-x border-gray-200/80 text-start bg-gray-50">إجمالي الوحدات</th>
                  <th className="py-4 px-5 font-bold whitespace-nowrap border-x border-gray-200/80 text-start bg-gray-50">الوحدات المتاحة</th>
                  <th className="py-4 px-5 font-bold whitespace-nowrap border-x border-gray-200/80 text-start bg-gray-50">نطاق الأسعار</th>
                  <th className="py-4 px-5 font-bold whitespace-nowrap text-center border-x border-gray-200/80 bg-gray-50">التفاصيل</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-gray-800 bg-white">
                {projects.map((project) => (
                  <tr key={project.id} className="odd:bg-white even:bg-gray-50/50 hover:bg-[#C98A42]/[0.05] transition-colors duration-150 border-b border-gray-100">
                    <td className="py-3 px-5 border-x border-gray-200/60 text-start">
                      <div className="relative w-14 h-10 rounded-lg overflow-hidden border border-gray-200 shadow-sm shrink-0">
                        <Image src={projectImage(project)} alt={project.name} fill sizes="56px" className="object-cover" />
                      </div>
                    </td>
                    <td className="py-3 px-5 font-semibold border-x border-gray-200/60 text-start whitespace-nowrap font-cairo">
                      <div className="flex flex-col gap-0.5 text-start">
                        <span className="font-bold text-brand-black font-cairo">{project.name}</span>
                        {project.tagline && <span className="text-xs text-gray-600 font-cairo">{project.tagline}</span>}
                      </div>
                    </td>
                    <td className="py-3 px-5 text-gray-600 border-x border-gray-200/60 text-start whitespace-nowrap font-cairo">
                      {project.location.city}، {project.location.district}
                    </td>
                    <td className="py-3 px-5 text-gray-600 border-x border-gray-200/60 text-start whitespace-nowrap font-cairo tabular-nums">{project.specs.totalUnits} وحدة</td>
                    <td className="py-3 px-5 text-brand-black font-bold border-x border-gray-200/60 text-start whitespace-nowrap tabular-nums">
                      <span className="inline-block py-1 px-3 text-xs font-semibold text-white bg-[#111315] border border-[#C98A42]/50 rounded-full font-cairo">
                        {project.specs.availableUnits} متاح
                      </span>
                    </td>
                    <td className="py-3 px-5 font-bold text-brand-black font-cairo border-x border-gray-200/60 text-start whitespace-nowrap tabular-nums">
                      {project.priceRange.min > 0 && project.priceRange.max > 0 ? (
                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                          <span>من</span>
                          <SarPrice amount={project.priceRange.min} />
                          <span>إلى</span>
                          <SarPrice amount={project.priceRange.max} />
                        </span>
                      ) : project.priceRange.min > 0 ? (
                        <span className="inline-flex items-center gap-1 whitespace-nowrap">
                          <span>تبدأ من</span>
                          <SarPrice amount={project.priceRange.min} />
                        </span>
                      ) : (
                        'السعر غير محدد'
                      )}
                    </td>
                    <td className="py-3 px-5 text-center border-x border-gray-200/60">
                      <div className="flex items-center justify-center gap-2">
                        <a
                          href={project.brochureUrl || `/brochure-${project.slug}.pdf`}
                          target={project.brochureUrl ? '_blank' : undefined}
                          rel={project.brochureUrl ? 'noopener noreferrer' : undefined}
                          download={!project.brochureUrl}
                          title="تحميل البروفايل PDF"
                          aria-label="تحميل البروفايل PDF"
                          className="p-2.5 rounded-xl bg-gray-50 hover:bg-[#111315] hover:text-[#DA9A4E] hover:border-[#C98A42] border border-gray-200 text-gray-700 transition-colors cursor-pointer min-w-[42px] min-h-[42px] flex items-center justify-center"
                        >
                          <Download className="w-4 h-4" aria-hidden="true" />
                        </a>
                        <Link
                          href={`/projects/${project.slug}`}
                          prefetch={false}
                          className="py-2 px-5 text-xs font-bold btn-premium-gold rounded-lg font-cairo whitespace-nowrap min-w-[125px] min-h-[44px] inline-flex items-center justify-center"
                        >
                          عرض كامل التفاصيل
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : isLoading ? (
          <div className="space-y-12">
            <div className="w-full bg-white rounded-3xl overflow-hidden border border-gray-200 shadow-sm p-6 sm:p-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="order-1 lg:order-2 lg:col-span-7 h-64 sm:h-80 md:h-[380px] rounded-2xl overflow-hidden skeleton-luxury border border-gray-100" />
                <div className="order-2 lg:order-1 lg:col-span-5 space-y-4">
                  <div className="h-4 w-28 rounded-full skeleton-luxury" />
                  <div className="h-8 w-3/4 rounded-xl skeleton-luxury" />
                  <div className="h-4 w-40 rounded-full skeleton-luxury" />
                  <div className="h-20 w-full rounded-xl skeleton-luxury" />
                </div>
              </div>
            </div>
          </div>
        ) : projects.length > 0 ? (
          <>
            {featuredProject && (
              <FeaturedProjectCard project={featuredProject} shouldReduceMotion={shouldReduceMotion} />
            )}
            {carouselProjects.length > 0 && (
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some', margin: '0px 0px -15% 0px' }}
                transition={{ duration: shouldReduceMotion ? 0.05 : 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="w-full mt-6 mb-8 relative"
              >
                <RTLContinuousCarousel gap="gap-4 sm:gap-6">
                  {carouselProjects.map((project) => (
                    <div key={project.id} className="ps-1 h-full flex">
                      <SimplifiedProjectCard project={project} />
                    </div>
                  ))}
                </RTLContinuousCarousel>
              </motion.div>
            )}
          </>
        ) : (
          <div className="text-center py-16 bg-white border border-gray-200 rounded-3xl max-w-md mx-auto shadow-sm p-6">
            <Building className="w-12 h-12 text-gray-500 mx-auto mb-3" aria-hidden="true" />
            <p className="text-sm font-semibold text-gray-700 font-cairo">لا توجد مشاريع عقارية مطروحة حالياً.</p>
          </div>
        )}

        <div className="text-center mt-6">
          <Link
            href="/projects"
            className="group py-3.5 px-10 text-xs sm:text-sm font-bold btn-premium-gold inline-flex items-center gap-2 cursor-pointer font-cairo min-h-[44px]"
          >
            <span>عرض جميع المشاريع العقارية</span>
            <ArrowLeft className="w-4 h-4 transition-transform duration-300 -translate-x-0.5 group-hover:-translate-x-1.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
