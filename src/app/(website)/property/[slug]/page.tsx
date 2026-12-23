// src/app/(website)/property/[slug]/page.tsx
export const revalidate = 60;

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { PROPERTIES } from '@/lib/mockData';
import { getPropertyBySlug } from '@/app/actions/properties';
import MediaGallery from '@/components/ui/MediaGallery';
import LazyGoogleMap from '@/components/ui/LazyGoogleMap';
import CompareToggleButton from '@/components/compare/CompareToggleButton';
import { SarPrice } from '@/components/ui/SaudiRiyalSymbol';
import { PropertyFavoriteShare, PropertySidebarInquiry } from '@/components/property/PropertyActions';
import { getPropertyFeatureMeta, normalizePropertyFeatures } from '@/lib/propertyFeatures';
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildRealEstateListingJsonLd,
  formatSeoDescription,
  serializeJsonLd,
  stripArabicMarks,
} from '@/lib/seo';
import {
  Bed,
  Bath,
  Maximize2,
  MapPin,
  Building2,
  Compass,
  Layers,
  Car,
  ChevronLeft,
  ShieldCheck,
  Eye,
  Sparkles,
  Map,
  FileBadge,
} from 'lucide-react';

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const property = await getPropertyBySlug(slug);

  if (!property) {
    return buildPageMetadata({
      title: 'وحدة سكنية فاخرة',
      description:
        'تصفح تفاصيل ومواصفات الوحدة السكنية المعروضة للتملك والاستثمار ضمن مشاريع مار العقارية في المملكة العربية السعودية.',
      path: `/property/${encodeURIComponent(slug)}`,
      noIndex: true,
    });
  }

  const locationSummary = [property.location.district, property.location.city]
    .filter(Boolean)
    .join('، ');
  const priceText =
    property.pricing.price > 0
      ? ` بسعر ${new Intl.NumberFormat('en-US').format(property.pricing.price)} ريال سعودي`
      : '';
  const areaText = property.specs.area > 0 ? ` بمساحة ${property.specs.area} م²` : '';
  const roomsText = property.specs.bedrooms > 0 ? ` و${property.specs.bedrooms} غرف نوم` : '';
  const fallbackDesc = `${property.title} في ${locationSummary || 'المملكة العربية السعودية'}${areaText}${roomsText}${priceText} بتشطيبات فاخرة ومعتمدة.`;

  return buildPageMetadata({
    title: property.title,
    description: formatSeoDescription(property.description, fallbackDesc),
    path: `/property/${encodeURIComponent(property.slug)}`,
    image: property.media.thumbnail || property.media.images?.[0] || '/properties/apartment.webp',
  });
}

export default async function PropertyDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const property = await getPropertyBySlug(slug);

  if (!property) {
    notFound();
  }

  const galleryImages: string[] = [];
  if (property.media.thumbnail) {
    galleryImages.push(property.media.thumbnail);
  }
  if (Array.isArray(property.media.images)) {
    property.media.images.forEach((img: string) => {
      if (img && !galleryImages.includes(img)) {
        galleryImages.push(img);
      }
    });
  }
  if (galleryImages.length === 0) {
    galleryImages.push('/properties/apartment.webp');
  }

  const propertyTypeLabel = (() => {
    switch (property.type) {
      case 'apartment':
        return 'شقة سكنية';
      case 'villa':
        return 'فيلا فاخرة';
      case 'annex':
        return 'ملحق روف';
      case 'penthouse':
        return 'بنتهاوس فاخر';
      case 'duplex':
        return 'دوبلكس راقي';
      default:
        return '';
    }
  })();

  const propertyStatusLabel = (() => {
    switch (property.status) {
      case 'available':
        return 'متاحة للبيع';
      case 'reserved':
        return 'محجوزة';
      case 'sold':
        return 'تم البيع';
      case 'coming_soon':
        return 'طرح مرتقب';
      default:
        return '';
    }
  })();

  const directionLabel = (() => {
    if (!property.specs.direction) return 'غير محدد';
    switch (property.specs.direction) {
      case 'north':
        return 'شمالية';
      case 'south':
        return 'جنوبية';
      case 'east':
        return 'شرقية';
      case 'west':
        return 'غربية';
      case 'corner':
        return 'على زاوية';
      default:
        return property.specs.direction;
    }
  })();

  const normalizedFeatures = normalizePropertyFeatures(property.specs.features);
  const hasParentProject = Boolean(
    property.project?.slug &&
      property.project.slug !== 'independent' &&
      property.project.name?.trim(),
  );

  const propertyPath = `/property/${encodeURIComponent(property.slug)}`;
  const breadcrumbItems = [
    { name: 'الرئيسية', path: '/' },
    { name: 'الوحدات السكنية', path: '/properties' },
    ...(hasParentProject
      ? [{ name: property.project.name, path: `/projects/${encodeURIComponent(property.project.slug)}` }]
      : []),
    { name: property.title, path: propertyPath },
  ];
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(breadcrumbItems);
  const listingJsonLd = buildRealEstateListingJsonLd(property, propertyPath, galleryImages);

  const whatsappLink = `https://wa.me/966568526666?text=${encodeURIComponent(
    `السلام عليكم، أرغب في الاستفسار عن تفاصيل: ${property.title} (${property.pricing.price} ر.س)`,
  )}`;

  const mapEmbedSrc = `https://maps.google.com/maps?q=${property.location.coordinates.lat},${property.location.coordinates.lng}&z=15&output=embed`;

  return (
    <main className="min-h-screen bg-white pt-20 pb-20 relative text-right font-cairo" dir="rtl">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(listingJsonLd) }}
      />

      <div className="mar-container pt-8 sm:pt-12 space-y-8">
        {/* 1. Breadcrumbs (hierarchy: Home -> Listings -> Project; record name sits in H1 & JSON-LD) */}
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
                href="/properties"
                className="inline-flex min-h-[44px] items-center hover:text-[#945E24] transition-colors"
              >
                الوحدات السكنية
              </Link>
            </li>
            {hasParentProject && (
              <>
                <li aria-hidden="true" className="inline-flex items-center">
                  <ChevronLeft className="w-4 h-4 text-gray-500" />
                </li>
                <li>
                  <Link
                    href={`/projects/${property.project.slug}`}
                    className="inline-flex min-h-[44px] items-center text-brand-black font-semibold hover:text-[#945E24] transition-colors"
                  >
                    {property.project.name}
                  </Link>
                </li>
              </>
            )}
          </ol>
        </nav>

        {/* 2. Title & Action Row */}
        <section className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-gray-200 pb-6">
          <div>
            {(propertyTypeLabel || propertyStatusLabel) && (
              <div className="flex flex-wrap items-center gap-3 mb-3">
                {propertyTypeLabel && (
                  <span className="inline-flex items-center gap-2 px-4 py-1 text-xs font-bold rounded-full bg-[#111315] border border-white/20 text-white shadow-sm font-cairo">
                    <Building2 className="w-3.5 h-3.5 text-white shrink-0" aria-hidden="true" />
                    <span>{propertyTypeLabel}</span>
                  </span>
                )}
                {propertyStatusLabel && (
                  <span className="inline-flex items-center gap-2 px-4 py-1 text-xs font-bold rounded-full bg-[#111315] border border-[#C98A42]/45 text-white shadow-sm font-cairo">
                    <span
                      className={`size-1.5 rounded-full ${
                        property.status === 'available'
                          ? 'bg-emerald-400'
                          : property.status === 'reserved'
                            ? 'bg-[#DA9A4E]'
                            : property.status === 'sold'
                              ? 'bg-rose-400'
                              : 'bg-[#DA9A4E]'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{propertyStatusLabel}</span>
                  </span>
                )}
              </div>
            )}
            <h1 className="mar-page-title text-[length:var(--pf-type-h1)] font-bold text-brand-black font-heading leading-tight">
              {property.title}
            </h1>
            <div className="flex items-center gap-2 mt-2 text-sm text-gray-600 font-cairo">
              <MapPin className="w-4 h-4 text-[#945E24] shrink-0" aria-hidden="true" />
              <span>
                {[property.location.district, property.location.city].filter(Boolean).join('، ') ||
                  property.location.address ||
                  'الموقع غير محدد'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <CompareToggleButton
              type="properties"
              variant="pill"
              surface="light"
              item={{
                slug: property.slug,
                title: property.title,
                thumbnail:
                  property.media.thumbnail ||
                  property.media.images?.[0] ||
                  (property.type === 'villa'
                    ? '/properties/villa.webp'
                    : ['penthouse', 'annex', 'duplex'].includes(property.type)
                      ? '/properties/penthouse.webp'
                      : '/properties/apartment.webp'),
                subtitle: property.location.district,
              }}
            />
            <PropertyFavoriteShare title={property.title} />
          </div>
        </section>

        {/* 3. Gallery */}
        <div className="w-full min-h-[26rem] sm:min-h-[32rem] md:min-h-[36rem]">
          <MediaGallery
            images={galleryImages}
            videos={property.media.videos}
            virtualTour={property.media.virtualTour}
            title={property.title}
          />
        </div>

        {/* 4. Split Layout Section: Pricing & Inquiry vs Map */}
        <div id="property-detail-split-grid" className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          <div className="flex flex-col gap-6 justify-between h-full">
            <section className="bg-white border border-gray-200/90 hover:border-[#C98A42] rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden flex-1 flex flex-col justify-center transition-colors duration-300">
              <div
                className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-transparent via-[#C98A42] to-transparent"
                aria-hidden="true"
              />

              <span className="text-sm text-gray-600 block mb-1 font-cairo">قيمة العقار الإجمالية</span>
              <div className="text-[length:var(--pf-type-h2)] font-bold text-[#945E24] font-heading leading-none mb-6">
                <SarPrice amount={property.pricing.price} />
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-gray-100 pt-4 text-sm text-gray-700 font-cairo">
                <div>
                  <span className="text-xs text-gray-600 block mb-1">سعر المتر المربع</span>
                  <span className="font-bold text-brand-black font-mono text-sm">
                    <SarPrice amount={property.pricing.pricePerMeter} suffix="/ م²" />
                  </span>
                </div>
                <div>
                  <span className="text-xs text-gray-600 block mb-1">قابلية التفاوض</span>
                  <span
                    className={`font-bold text-sm ${
                      property.pricing.isNegotiable ? 'text-emerald-700' : 'text-gray-700'
                    }`}
                  >
                    {property.pricing.isNegotiable ? 'قابل للتفاوض' : 'السعر نهائي'}
                  </span>
                </div>
              </div>
            </section>

            <section className="bg-white border border-gray-200/90 hover:border-[#C98A42] rounded-3xl p-6 sm:p-8 shadow-xl flex-1 flex flex-col justify-center transition-colors duration-300">
              <h2 className="text-[length:var(--pf-type-h3)] font-bold text-brand-black mb-4 font-heading">
                استفسر عن العقار
              </h2>
              <PropertySidebarInquiry whatsappLink={whatsappLink} />
            </section>
          </div>

          <section className="bg-white border border-gray-200/90 hover:border-[#C98A42] rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col justify-between h-full min-h-[340px] transition-colors duration-300">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="text-[length:var(--pf-type-h3)] font-bold text-brand-black font-heading flex items-center gap-2">
                  <Map className="w-5 h-5 text-[#945E24]" aria-hidden="true" />
                  <span>الموقع الجغرافي</span>
                </h2>
                <p className="text-base pf-measure text-gray-600 mt-1 font-cairo">
                  يقع العقار في حي {property.location.district} بمدينة {property.location.city}
                </p>
              </div>
            </div>

            <LazyGoogleMap src={mapEmbedSrc} title={property.title}>
              <div className="absolute bottom-3 end-3 bg-white/95 px-3 py-2 rounded-lg border border-gray-200 text-xs text-gray-800 flex items-center gap-2 pointer-events-none shadow-sm font-cairo z-10">
                <ShieldCheck className="w-4 h-4 text-[#945E24]" aria-hidden="true" />
                <span className="font-bold">متوافق مع الكود السعودي للبناء</span>
              </div>
            </LazyGoogleMap>
          </section>
        </div>

        {/* 5. Specifications Grid */}
        <section className="bg-white border border-gray-200/90 hover:border-[#C98A42] rounded-3xl p-6 sm:p-8 shadow-xl transition-colors duration-300">
          <h2 className="text-[length:var(--pf-type-h2)] font-bold text-brand-black mb-6 font-heading flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#945E24]" aria-hidden="true" />
            <span>مواصفات وتفاصيل الوحدة</span>
          </h2>

          <div id="property-detail-specs-grid" className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200/80 flex flex-col items-center justify-center text-center hover:border-[#C98A42] hover:bg-white transition-colors duration-200 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-[#111315] border border-[#C98A42]/30 flex items-center justify-center text-[#DA9A4E] mb-3">
                <Maximize2 className="w-5 h-5" aria-hidden="true" />
              </div>
              <span className="text-xs text-gray-600 mb-1 font-cairo">المساحة الإجمالية</span>
              <span className="text-sm font-bold text-brand-black font-mono tabular-nums">{property.specs.area} م²</span>
            </div>

            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200/80 flex flex-col items-center justify-center text-center hover:border-[#C98A42] hover:bg-white transition-colors duration-200 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-[#111315] border border-[#C98A42]/30 flex items-center justify-center text-[#DA9A4E] mb-3">
                <Bed className="w-5 h-5" aria-hidden="true" />
              </div>
              <span className="text-xs text-gray-600 mb-1 font-cairo">غرف النوم</span>
              <span className="text-sm font-bold text-brand-black font-cairo tabular-nums">{property.specs.bedrooms} غرف</span>
            </div>

            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200/80 flex flex-col items-center justify-center text-center hover:border-[#C98A42] hover:bg-white transition-colors duration-200 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-[#111315] border border-[#C98A42]/30 flex items-center justify-center text-[#DA9A4E] mb-3">
                <Bath className="w-5 h-5" aria-hidden="true" />
              </div>
              <span className="text-xs text-gray-600 mb-1 font-cairo">دورات المياه</span>
              <span className="text-sm font-bold text-brand-black font-cairo tabular-nums">{property.specs.bathrooms} حمامات</span>
            </div>

            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200/80 flex flex-col items-center justify-center text-center hover:border-[#C98A42] hover:bg-white transition-colors duration-200 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-[#111315] border border-[#C98A42]/30 flex items-center justify-center text-[#DA9A4E] mb-3">
                <Car className="w-5 h-5" aria-hidden="true" />
              </div>
              <span className="text-xs text-gray-600 mb-1 font-cairo">موقف سيارات</span>
              <span className="text-sm font-bold text-brand-black font-cairo">
                {property.specs.parking ? `${property.specs.parking} موقف` : 'غير متاح'}
              </span>
            </div>

            {property.specs.floor !== undefined && (
              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200/80 flex flex-col items-center justify-center text-center hover:border-[#C98A42] hover:bg-white transition-colors duration-200 shadow-sm">
                <div className="w-10 h-10 rounded-xl bg-[#111315] border border-[#C98A42]/30 flex items-center justify-center text-[#DA9A4E] mb-3">
                  <Layers className="w-5 h-5" aria-hidden="true" />
                </div>
                <span className="text-xs text-gray-600 mb-1 font-cairo">الطابق / الدور</span>
                <span className="text-sm font-bold text-brand-black font-cairo">
                  {property.specs.floor === 0 ? 'الأرضي' : `${property.specs.floor}`}
                </span>
              </div>
            )}

            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200/80 flex flex-col items-center justify-center text-center hover:border-[#C98A42] hover:bg-white transition-colors duration-200 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-[#111315] border border-[#C98A42]/30 flex items-center justify-center text-[#DA9A4E] mb-3">
                <Compass className="w-5 h-5" aria-hidden="true" />
              </div>
              <span className="text-xs text-gray-600 mb-1 font-cairo">اتجاه الواجهة</span>
              <span className="text-sm font-bold text-brand-black font-cairo">{directionLabel}</span>
            </div>

            {property.specs.view && (
              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200/80 flex flex-col items-center justify-center text-center hover:border-[#C98A42] hover:bg-white transition-colors duration-200 shadow-sm">
                <div className="w-10 h-10 rounded-xl bg-[#111315] border border-[#C98A42]/30 flex items-center justify-center text-[#DA9A4E] mb-3">
                  <Eye className="w-5 h-5" aria-hidden="true" />
                </div>
                <span className="text-xs text-gray-600 mb-1 font-cairo">الإطلالة</span>
                <span className="text-sm font-bold text-brand-black truncate max-w-[130px] font-cairo">
                  {property.specs.view}
                </span>
              </div>
            )}

            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200/80 flex flex-col items-center justify-center text-center hover:border-[#C98A42] hover:bg-white transition-colors duration-200 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-[#111315] border border-[#C98A42]/30 flex items-center justify-center text-[#DA9A4E] mb-3">
                <Building2 className="w-5 h-5" aria-hidden="true" />
              </div>
              <span className="text-xs text-gray-600 mb-1 font-cairo">المطبخ</span>
              <span className="text-sm font-bold text-brand-black font-cairo">
                {property.specs.kitchen ? 'مستقل وجاهز' : 'غير مجهز'}
              </span>
            </div>
          </div>
        </section>

        {/* 6. Description */}
        {property.description?.trim() && (
          <section className="bg-white border border-gray-200/90 hover:border-[#C98A42] rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden transition-colors duration-300">
            <h2 className="text-[length:var(--pf-type-h3)] font-bold text-brand-black mb-4 font-heading">
              الوصف التفصيلي
            </h2>
            <p className="text-base pf-measure text-gray-700 leading-relaxed font-cairo whitespace-pre-line">
              {stripArabicMarks(property.description)}
            </p>
          </section>
        )}

        {property.advertisingLicenseNumber && (
          <section className="bg-white border border-gray-200/90 rounded-2xl px-6 py-4 shadow-sm flex items-center gap-3">
            <FileBadge className="w-5 h-5 text-[#945E24] shrink-0" aria-hidden="true" />
            <div className="font-cairo">
              <span className="block text-xs text-gray-600 mb-1">ترخيص الإعلان العقاري</span>
              <span className="text-sm font-bold text-brand-black font-mono tabular-nums" dir="ltr">
                {property.advertisingLicenseNumber}
              </span>
            </div>
          </section>
        )}

        {/* 6.5. Floor Plan */}
        {property.media.floorPlan && (
          <section className="bg-white border border-gray-200/90 hover:border-[#C98A42] rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden transition-colors duration-300">
            <h2 className="text-[length:var(--pf-type-h3)] font-bold text-brand-black mb-6 font-heading flex items-center gap-2">
              <Maximize2 className="w-5 h-5 text-[#945E24]" aria-hidden="true" />
              <span>مخطط الطابق الهندسي</span>
            </h2>
            <div className="relative w-full max-w-4xl mx-auto aspect-[4/3] sm:aspect-[16/9] rounded-2xl overflow-hidden border border-gray-200 bg-gray-50 flex items-center justify-center p-4">
              <div className="relative w-full h-full">
                <Image
                  src={property.media.floorPlan}
                  alt={`مخطط الطابق للوحدة ${property.title}`}
                  fill
                  loading="lazy"
                  className="object-contain"
                  sizes="(max-width: 640px) 92vw, (max-width: 1024px) 88vw, 896px"
                />
              </div>
            </div>
          </section>
        )}

        {/* 7. Amenities, Project Banner & Warranties */}
        <div
          id="property-detail-bottom-grid"
          className={`grid grid-cols-1 ${hasParentProject ? 'md:grid-cols-3' : 'md:grid-cols-2'} gap-8 items-stretch`}
        >
          {normalizedFeatures.length > 0 && (
            <section className="bg-white border border-gray-200/90 hover:border-[#C98A42] rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col justify-between transition-colors duration-300">
              <div>
                <h2 className="text-[length:var(--pf-type-h3)] font-bold text-brand-black mb-6 font-heading flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-[#945E24]" aria-hidden="true" />
                  <span>الضمانات والتجهيزات</span>
                </h2>

                <div className="grid grid-cols-1 gap-3">
                  {normalizedFeatures.map((feat) => {
                    const { label, icon: FeatureIcon } = getPropertyFeatureMeta(feat);
                    return (
                      <div
                        key={label}
                        className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 border border-gray-200/80 hover:border-[#C98A42]/40 transition-colors"
                      >
                        <span className="w-8 h-8 rounded-lg bg-white border border-[#C98A42]/25 flex items-center justify-center shrink-0">
                          <FeatureIcon className="w-4 h-4 text-[#945E24]" strokeWidth={1.8} aria-hidden="true" />
                        </span>
                        <span className="text-sm font-bold text-brand-black font-cairo">{label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {hasParentProject && (
            <section className="bg-gradient-to-br from-gray-900 to-brand-black border border-gray-800 rounded-3xl p-6 shadow-xl text-white flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-[#DA9A4E]">
                  <Building2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span className="text-xs font-bold font-cairo">مشروع عقاري متكامل</span>
                </div>

                <div>
                  <h2 className="text-[length:var(--pf-type-h3)] font-bold text-white font-heading">
                    {property.project.name}
                  </h2>
                  <p className="text-base pf-measure text-white/85 mt-1 leading-relaxed font-cairo">
                    تنتمي هذه الوحدة لمجمعنا السكني المكتمل الخدمات بمدينة {property.location.city}.
                  </p>
                </div>
              </div>

              <Link
                href={`/projects/${property.project.slug}`}
                className="pf-control w-full min-h-[44px] mt-6 py-3 text-sm font-bold btn-soft-gold-metallic rounded-xl flex items-center justify-center gap-2 text-center font-cairo shadow-md"
              >
                <span>عرض تفاصيل المشروع الكامل</span>
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </Link>
            </section>
          )}

          <section className="bg-white border border-gray-200/90 hover:border-[#C98A42] rounded-3xl p-6 shadow-xl flex flex-col justify-between transition-colors duration-300">
            <div>
              <h2 className="text-[length:var(--pf-type-h3)] font-bold text-brand-black font-heading flex items-center gap-2 mb-6">
                <ShieldCheck className="w-5 h-5 text-[#945E24] shrink-0" aria-hidden="true" />
                <span>ضمانات مار العقارية</span>
              </h2>
              <ul className="space-y-3 text-base text-gray-700 list-disc list-inside ps-2 font-cairo">
                <li>ضمان 15 سنة على الهيكل الإنشائي والخرسانات.</li>
                <li>ضمان 5 سنوات على أعمال السباكة والكهرباء والدهانات.</li>
                <li>ضمان 2 سنتين على الأنظمة الذكية والمصاعد والمضخات.</li>
                <li>توافر خزان أرضي وعلوي مستقل لكل وحدة سكنية.</li>
              </ul>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

export async function generateStaticParams() {
  return PROPERTIES.map((p) => ({
    slug: p.slug,
  }));
}
