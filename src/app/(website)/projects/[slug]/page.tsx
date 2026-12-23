// src/app/(website)/projects/[slug]/page.tsx
export const revalidate = 60;

import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import type { Property } from '@/lib/mockData';
import { getProjectBySlug, getPropertiesByProjectSlug } from '@/app/actions/properties';
import MediaGallery from '@/components/ui/MediaGallery';
import LazyGoogleMap from '@/components/ui/LazyGoogleMap';
import CompareToggleButton from '@/components/compare/CompareToggleButton';
import { SarPrice } from '@/components/ui/SaudiRiyalSymbol';
import { ProjectSidebarInquiry } from '@/components/property/ProjectActions';
import UnitsCarousel from '@/components/property/UnitsCarousel';
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  formatSeoDescription,
  serializeJsonLd,
  stripArabicMarks,
} from '@/lib/seo';
import {
  Building2,
  MapPin,
  Calendar,
  LayoutGrid,
  Download,
  ChevronLeft,
  Sparkles,
  Info,
  Tag,
  Map,
} from 'lucide-react';

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    return buildPageMetadata({
      title: 'مشروع سكني فاخر',
      description:
        'مجمعات سكنية فاخرة بتصاميم عصرية وتشطيبات راقية تناسب تطلعاتكم السكنية والاستثمارية في المملكة العربية السعودية.',
      path: `/projects/${encodeURIComponent(slug)}`,
      noIndex: true,
    });
  }

  const locationSummary = [project.location.district, project.location.city]
    .filter(Boolean)
    .join('، ');
  const fallbackDesc = `${project.name} في ${locationSummary || 'المملكة العربية السعودية'}، مشروع سكني متكامل بتصاميم عصرية وتشطيبات عالية الجودة ومرافق حديثة.`;

  return buildPageMetadata({
    title: project.name,
    description: formatSeoDescription(project.description, fallbackDesc),
    path: `/projects/${encodeURIComponent(project.slug)}`,
    image: project.media.hero || project.media.gallery?.[0] || '/projects/mar-project-showcase.webp',
  });
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const associatedProperties: Property[] = await getPropertiesByProjectSlug(project.slug);
  const totalUnits = associatedProperties.length;
  const availableUnits = associatedProperties.filter((unit) => unit.status === 'available').length;
  const realPrices = associatedProperties
    .map((unit) => unit.pricing?.price || 0)
    .filter((price) => price > 0);
  const minimumPrice = realPrices.length > 0 ? Math.min(...realPrices) : 0;

  const hasRealProjectImages = Boolean(project.media.hero || project.media.gallery?.length);
  const galleryImages = hasRealProjectImages
    ? [project.media.hero, ...(project.media.gallery || [])].filter(Boolean)
    : ['/projects/mar-project-showcase.webp'];

  const projectStatusLabel = (() => {
    switch (project.status) {
      case 'completed':
        return 'جاهز للتسليم';
      case 'under_construction':
        return 'تحت الإنشاء';
      case 'upcoming':
        return 'طرح مرتقب';
      default:
        return 'نشط';
    }
  })();

  const completionDateDisplay = (() => {
    const cleaned = stripArabicMarks(project.specs.completionDate);
    if (!cleaned || /^قريبا$/u.test(cleaned)) {
      return 'حسب الجدول';
    }
    return cleaned;
  })();

  const hasBrochure = Boolean(project.brochureUrl?.trim());
  const projectPath = `/projects/${encodeURIComponent(project.slug)}`;
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'الرئيسية', path: '/' },
    { name: 'مشاريعنا', path: '/projects' },
    { name: project.name, path: projectPath },
  ]);

  const whatsappLink = `https://wa.me/966568526666?text=${encodeURIComponent(
    `السلام عليكم، أرغب في الاستفسار عن تفاصيل مشروع: ${project.name}`,
  )}`;

  const mapEmbedSrc = `https://maps.google.com/maps?q=${encodeURIComponent(
    `${project.name}، حي ${project.location.district}، ${project.location.city}`,
  )}&z=15&output=embed`;

  return (
    <main className="min-h-screen bg-white pt-20 pb-20 relative text-right font-cairo" dir="rtl">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }}
      />

      <div className="mar-container pt-8 sm:pt-12 space-y-8">
        {/* 1. Breadcrumbs (hierarchy only — record name sits in H1 and BreadcrumbList JSON-LD) */}
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-2 text-sm text-gray-600 justify-start font-cairo">
            <li>
              <Link
                href="/"
                className="inline-flex min-h-[44px] items-center hover:text-[#945E24] transition-colors"
              >
                الرئيسية
              </Link>
            </li>
            <li aria-hidden="true" className="inline-flex items-center">
              <ChevronLeft className="w-4 h-4 text-gray-500" />
            </li>
            <li>
              <Link
                href="/projects"
                className="inline-flex min-h-[44px] items-center text-brand-black font-semibold hover:text-[#945E24] transition-colors"
              >
                مشاريعنا
              </Link>
            </li>
          </ol>
        </nav>

        {/* 2. Title & Status Row */}
        <section className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-gray-200 pb-6">
          <div>
            <div className="flex flex-wrap items-center gap-3 mb-3">
              <span className="inline-flex items-center gap-2 px-4 py-1 text-xs font-bold rounded-full bg-[#111315] border border-white/20 text-white shadow-sm font-cairo">
                <Building2 className="w-3.5 h-3.5 text-white shrink-0" aria-hidden="true" />
                <span>مشروع سكني فاخر</span>
              </span>
              <span className="inline-flex items-center gap-2 px-4 py-1 text-xs font-bold rounded-full bg-[#111315] border border-[#C98A42]/45 text-white shadow-sm font-cairo">
                <span
                  className={`size-1.5 rounded-full ${
                    project.status === 'under_construction'
                      ? 'bg-[#DA9A4E]'
                      : project.status === 'completed'
                        ? 'bg-emerald-400'
                        : 'bg-[#DA9A4E]'
                  }`}
                  aria-hidden="true"
                />
                <span>{projectStatusLabel}</span>
              </span>
            </div>
            <h1 className="mar-page-title text-[length:var(--pf-type-h1)] font-bold text-brand-black font-heading leading-tight">
              {project.name}
            </h1>
            <div className="flex items-center gap-2 mt-2 text-sm text-gray-600 font-cairo">
              <MapPin className="w-4 h-4 text-[#945E24] shrink-0" aria-hidden="true" />
              <span>
                حي {project.location.district}، {project.location.city}، المملكة العربية السعودية
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <CompareToggleButton
              type="projects"
              variant="pill"
              surface="light"
              item={{
                slug: project.slug,
                title: project.name,
                thumbnail: project.media.hero || project.media.gallery?.[0] || '/projects/mar-project-showcase.webp',
                subtitle: project.location.district,
              }}
            />
            {hasBrochure && (
              <a
                href={project.brochureUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-premium-gold pf-control min-h-[45px] py-3 text-sm font-bold flex items-center justify-center gap-2 cursor-pointer font-cairo shadow-md rounded-full"
              >
                <Download className="w-4 h-4 text-[#111315]" aria-hidden="true" />
                <span>تحميل البروفايل (PDF)</span>
              </a>
            )}
          </div>
        </section>

        {/* 3. Media Gallery */}
        <div className="w-full relative min-h-[26rem] sm:min-h-[32rem] md:min-h-[36rem]">
          <MediaGallery
            images={galleryImages}
            videos={project.media.videos}
            title={project.name}
            badgeNote={!hasRealProjectImages ? 'صورة توضيحية' : undefined}
          />
        </div>

        {/* 4. Split Layout Section: Pricing & Inquiry vs Map */}
        <div id="project-detail-split-grid" className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          <div className="flex flex-col gap-6 justify-between h-full">
            <section className="bg-white border border-gray-200/90 hover:border-[#C98A42] rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden flex-1 flex flex-col justify-center transition-colors duration-300">
              <div
                className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-transparent via-[#C98A42] to-transparent"
                aria-hidden="true"
              />

              <span className="text-sm text-gray-600 block mb-1 font-cairo">نطاق أسعار وحدات المشروع السكنية</span>
              <div className="text-[length:var(--pf-type-h2)] font-bold text-[#945E24] font-heading leading-tight">
                <span className="font-cairo text-xs block text-gray-600 font-normal mb-1">تبدأ من:</span>
                <span className="font-mono text-[length:var(--pf-type-h2)] font-bold">
                  <SarPrice amount={minimumPrice} />
                </span>
                {project.priceRange.max > minimumPrice && (
                  <>
                    <span className="mx-2 text-gray-600 text-sm font-normal">إلى</span>
                    <span className="font-mono text-[length:var(--pf-type-h2)] font-bold block mt-1">
                      <SarPrice amount={project.priceRange.max} />
                    </span>
                  </>
                )}
              </div>
            </section>

            <section className="bg-white border border-gray-200/90 hover:border-[#C98A42] rounded-3xl p-6 sm:p-8 shadow-xl flex-1 flex flex-col justify-center transition-colors duration-300">
              <h2 className="text-[length:var(--pf-type-h3)] font-bold text-brand-black mb-4 font-heading">
                استفسر عن المشروع
              </h2>
              <ProjectSidebarInquiry whatsappLink={whatsappLink} />
            </section>
          </div>

          <section className="bg-white border border-gray-200/90 hover:border-[#C98A42] rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col justify-between h-full min-h-[340px] transition-colors duration-300">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="text-[length:var(--pf-type-h3)] font-bold text-brand-black font-heading flex items-center gap-2">
                  <Map className="w-5 h-5 text-[#945E24]" aria-hidden="true" />
                  <span>موقع المشروع</span>
                </h2>
                <p className="text-base pf-measure text-gray-600 mt-1 font-cairo">
                  المملكة العربية السعودية، مدينة {project.location.city}، حي {project.location.district}
                </p>
              </div>
            </div>

            <LazyGoogleMap src={mapEmbedSrc} title={project.name} />
          </section>
        </div>

        {/* 5. Project Highlights / Specifications */}
        <section className="bg-white border border-gray-200/90 hover:border-[#C98A42] rounded-3xl p-6 sm:p-8 shadow-xl transition-colors duration-300">
          <h2 className="text-[length:var(--pf-type-h2)] font-bold text-brand-black mb-6 font-heading flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#945E24]" aria-hidden="true" />
            <span>مميزات ومواصفات المجمع السكني</span>
          </h2>

          <div id="project-detail-specs-grid" className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200/80 hover:border-[#C98A42]/40 flex flex-col items-center shadow-sm transition-colors">
              <Building2 className="w-6 h-6 text-[#945E24] mb-2" aria-hidden="true" />
              <span className="text-xs text-gray-600 mb-1 font-cairo">إجمالي الوحدات</span>
              <span className="text-sm font-bold text-brand-black font-cairo tabular-nums">{totalUnits} وحدة</span>
            </div>
            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200/80 hover:border-[#C98A42]/40 flex flex-col items-center shadow-sm transition-colors">
              <LayoutGrid className="w-6 h-6 text-[#945E24] mb-2" aria-hidden="true" />
              <span className="text-xs text-gray-600 mb-1 font-cairo">الوحدات المتاحة</span>
              <span className="text-sm font-bold text-[#945E24] font-cairo tabular-nums">{availableUnits} وحدة</span>
            </div>
            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200/80 hover:border-[#C98A42]/40 flex flex-col items-center shadow-sm transition-colors">
              <Calendar className="w-6 h-6 text-[#945E24] mb-2" aria-hidden="true" />
              <span className="text-xs text-gray-600 mb-1 font-cairo">تاريخ الاستلام</span>
              <span className="text-sm font-bold text-brand-black font-cairo">
                {completionDateDisplay}
              </span>
            </div>
            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200/80 hover:border-[#C98A42]/40 flex flex-col items-center shadow-sm transition-colors">
              <Tag className="w-6 h-6 text-[#945E24] mb-2" aria-hidden="true" />
              <span className="text-xs text-gray-600 mb-1 font-cairo">الحد الأدنى للسعر</span>
              <span className="text-sm font-bold text-[#945E24] font-mono">
                <SarPrice amount={minimumPrice} />
              </span>
            </div>
          </div>
        </section>

        {/* 6. Description */}
        {project.description?.trim() && (
          <section className="bg-white border border-gray-200/90 hover:border-[#C98A42] rounded-3xl p-6 sm:p-8 shadow-xl transition-colors duration-300">
            <h2 className="text-[length:var(--pf-type-h2)] font-bold text-brand-black mb-4 font-heading">
              عن المشروع
            </h2>
            <p className="text-base pf-measure text-gray-700 leading-relaxed font-cairo whitespace-pre-line">
              {stripArabicMarks(project.description)}
            </p>
          </section>
        )}

        {/* 7. Associated Properties List */}
        <section className="border-t border-gray-200 pt-12">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h2 className="mar-section-title font-bold text-brand-black font-heading">
                وحدات المشروع في <span className="text-[#945E24]">{project.name}</span>
              </h2>
              <p className="text-base pf-measure text-gray-600 mt-1 font-cairo">
                تصفح الوحدات المرتبطة بهذا المشروع وحالتها الحالية
              </p>
            </div>

            <Link
              href={`/properties?project=${project.slug}`}
              className="pf-control min-h-[44px] py-3 text-sm font-bold bg-[#111315] hover:bg-[#C98A42] hover:text-[#111315] text-[#DA9A4E] border border-[#C98A42]/30 hover:border-[#C98A42] rounded-xl transition-colors text-center self-start sm:self-center font-cairo shadow-sm inline-flex items-center justify-center"
            >
              عرض كافة الوحدات
            </Link>
          </div>

          {associatedProperties.length > 0 ? (
            <UnitsCarousel properties={associatedProperties} />
          ) : (
            <div className="p-12 rounded-3xl bg-gray-50 border border-gray-200/90 hover:border-[#C98A42] text-center flex flex-col items-center justify-center max-w-2xl mx-auto font-cairo transition-colors">
              <Info className="w-10 h-10 text-[#945E24] mb-3" aria-hidden="true" />
              <h3 className="text-[length:var(--pf-type-h3)] font-bold text-brand-black mb-1 font-heading">
                لا توجد وحدات مرتبطة بهذا المشروع في الوقت الراهن
              </h3>
              <p className="text-base text-gray-600 pf-measure">
                يمكن التواصل معنا للاستعلام عن تفاصيل المشروع والتوافر الحالي.
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export async function generateStaticParams() {
  return [];
}
