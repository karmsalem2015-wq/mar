// src/app/(website)/property/[slug]/page.tsx
export const revalidate = 60;

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { PROPERTIES } from '@/lib/mockData';
import { getPropertyBySlug } from '@/app/actions/properties';
import MediaGallery from '@/components/ui/MediaGallery';
import { SarPrice } from '@/components/ui/SaudiRiyalSymbol';
import { PropertyFavoriteShare, PropertySidebarInquiry } from '@/components/property/PropertyActions';
import { getPropertyFeatureMeta, normalizePropertyFeatures } from '@/lib/propertyFeatures';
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
  return {
    title: property ? `${property.title} | شركة مار العقارية` : 'وحدة عقارية فاخرة',
    description:
      property?.description || 'تصفح تفاصيل ومواصفات الوحدة العقارية المعروضة تملّكاً واستثماراً.',
  };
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
        return 'وحدة عقارية';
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
        return 'قريباً';
      default:
        return 'نشط';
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

  const whatsappLink = `https://wa.me/966568526666?text=${encodeURIComponent(
    `السلام عليكم، أرغب في الاستفسار عن تفاصيل: ${property.title} (${property.pricing.price} ر.س)`,
  )}`;

  return (
    <main className="min-h-screen bg-white pt-28 sm:pt-32 lg:pt-36 pb-20 relative text-right font-cairo" dir="rtl">
      <div className="mar-container space-y-10">
        {/* 1. Breadcrumbs */}
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-gray-600 justify-start font-cairo">
            <li>
              <Link href="/" className="inline-flex min-h-[28px] items-center hover:text-[#8A6208] transition-colors">
                الرئيسية
              </Link>
            </li>
            <ChevronLeft className="w-3.5 h-3.5 text-gray-500" aria-hidden="true" />
            <li>
              <Link href="/properties" className="inline-flex min-h-[28px] items-center hover:text-[#8A6208] transition-colors">
                الوحدات السكنية
              </Link>
            </li>
            <ChevronLeft className="w-3.5 h-3.5 text-gray-500" aria-hidden="true" />
            <li className="text-brand-black font-semibold truncate max-w-[220px] sm:max-w-none" aria-current="page">
              {property.title}
            </li>
          </ol>
        </nav>

        {/* 2. Title & Action Row */}
        <section className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-gray-200 pb-6">
          <div>
            <div className="flex flex-wrap items-center gap-3 mb-3">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 text-xs font-bold rounded-full bg-[#111315] border border-white/20 text-white shadow-sm font-cairo">
                <Building2 className="w-3.5 h-3.5 text-white shrink-0" aria-hidden="true" />
                <span>{propertyTypeLabel}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 text-xs font-bold rounded-full bg-[#111315] border border-[#CAA048]/45 text-white shadow-sm font-cairo">
                <span
                  className={`size-1.5 rounded-full ${
                    property.status === 'available'
                      ? 'bg-emerald-400'
                      : property.status === 'reserved'
                        ? 'bg-amber-400'
                        : property.status === 'sold'
                          ? 'bg-rose-400'
                          : 'bg-[#FDE36E]'
                  }`}
                  aria-hidden="true"
                />
                {propertyStatusLabel}
              </span>
              {property.project.slug !== 'independent' && (
                <Link
                  href={`/projects/${property.project.slug}`}
                  className="inline-flex min-h-[28px] items-center gap-1.5 px-3.5 py-1 text-xs font-bold rounded-full bg-[#111315] border border-white/20 text-white hover:border-[#CAA048] hover:text-[#FDE36E] transition-colors shadow-sm font-cairo"
                >
                  <Building2 className="w-3.5 h-3.5 text-[#FDE36E]" aria-hidden="true" />
                  <span>{property.project.name}</span>
                </Link>
              )}
            </div>
            <h1 className="mar-page-title font-bold text-brand-black font-heading leading-tight">
              {property.title}
            </h1>
            <div className="flex items-center gap-1.5 mt-2 text-xs sm:text-sm text-gray-600 font-cairo">
              <MapPin className="w-4 h-4 text-[#8A6208] shrink-0" aria-hidden="true" />
              <span>
                {[property.location.district, property.location.city].filter(Boolean).join('، ') ||
                  property.location.address ||
                  'الموقع غير محدد'}
              </span>
            </div>
          </div>

          <PropertyFavoriteShare title={property.title} />
        </section>

        {/* 3. Gallery */}
        <div className="w-full">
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
            <section className="bg-white border border-gray-200/90 hover:border-[#CAA048] rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden flex-1 flex flex-col justify-center transition-colors duration-300">
              <div
                className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-transparent via-[#CAA048] to-transparent"
                aria-hidden="true"
              />

              <span className="text-xs text-gray-600 block mb-1 font-cairo">قيمة العقار الإجمالية</span>
              <div className="text-2xl sm:text-3xl font-bold text-[#8A6208] font-heading leading-none mb-6">
                <SarPrice amount={property.pricing.price} />
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-gray-100 pt-5 text-xs text-gray-700 font-cairo">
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

            <section className="bg-white border border-gray-200/90 hover:border-[#CAA048] rounded-3xl p-6 sm:p-8 shadow-xl flex-1 flex flex-col justify-center transition-colors duration-300">
              <h3 className="text-base font-bold text-brand-black mb-4 font-heading">استفسر عن العقار</h3>
              <PropertySidebarInquiry whatsappLink={whatsappLink} />
            </section>
          </div>

          <section className="bg-white border border-gray-200/90 hover:border-[#CAA048] rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col justify-between h-full min-h-[340px] transition-colors duration-300">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-brand-black font-heading flex items-center gap-2">
                  <Map className="w-5 h-5 text-[#8A6208]" aria-hidden="true" />
                  <span>الموقع الجغرافي</span>
                </h2>
                <p className="text-xs sm:text-sm text-gray-600 mt-1 font-cairo">
                  يقع العقار في حي {property.location.district} بمدينة {property.location.city}
                </p>
              </div>
            </div>

            <div className="relative w-full flex-1 rounded-2xl overflow-hidden border border-gray-200 shadow-md bg-gray-100 min-h-[220px]">
              <iframe
                src={`https://maps.google.com/maps?q=${property.location.coordinates.lat},${property.location.coordinates.lng}&z=15&output=embed`}
                className="w-full h-full border-0"
                allowFullScreen
                loading="lazy"
                title={property.title}
              />

              <div className="absolute bottom-3 end-3 bg-white/95 px-3 py-1.5 rounded-lg border border-gray-200 text-xs text-gray-800 flex items-center gap-1.5 pointer-events-none shadow-sm font-cairo">
                <ShieldCheck className="w-3.5 h-3.5 text-[#8A6208]" aria-hidden="true" />
                <span className="font-bold">متوافق مع الكود السعودي للبناء</span>
              </div>
            </div>
          </section>
        </div>

        {/* 5. Specifications Grid */}
        <section className="bg-white border border-gray-200/90 hover:border-[#CAA048] rounded-3xl p-6 sm:p-8 shadow-xl transition-colors duration-300">
          <h2 className="text-xl sm:text-2xl font-bold text-brand-black mb-6 font-heading flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#8A6208]" aria-hidden="true" />
            <span>مواصفات وتفاصيل الوحدة</span>
          </h2>

          <div id="property-detail-specs-grid" className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200/80 flex flex-col items-center justify-center text-center hover:border-[#CAA048] hover:bg-white transition-colors duration-200 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-[#111315] border border-[#CAA048]/30 flex items-center justify-center text-[#FDE36E] mb-3">
                <Maximize2 className="w-5 h-5" aria-hidden="true" />
              </div>
              <span className="text-xs text-gray-600 mb-0.5 font-cairo">المساحة الإجمالية</span>
              <span className="text-sm font-bold text-brand-black font-mono tabular-nums">{property.specs.area} م²</span>
            </div>

            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200/80 flex flex-col items-center justify-center text-center hover:border-[#CAA048] hover:bg-white transition-colors duration-200 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-[#111315] border border-[#CAA048]/30 flex items-center justify-center text-[#FDE36E] mb-3">
                <Bed className="w-5 h-5" aria-hidden="true" />
              </div>
              <span className="text-xs text-gray-600 mb-0.5 font-cairo">غرف النوم</span>
              <span className="text-sm font-bold text-brand-black font-cairo tabular-nums">{property.specs.bedrooms} غرف</span>
            </div>

            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200/80 flex flex-col items-center justify-center text-center hover:border-[#CAA048] hover:bg-white transition-colors duration-200 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-[#111315] border border-[#CAA048]/30 flex items-center justify-center text-[#FDE36E] mb-3">
                <Bath className="w-5 h-5" aria-hidden="true" />
              </div>
              <span className="text-xs text-gray-600 mb-0.5 font-cairo">دورات المياه</span>
              <span className="text-sm font-bold text-brand-black font-cairo tabular-nums">{property.specs.bathrooms} حمامات</span>
            </div>

            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200/80 flex flex-col items-center justify-center text-center hover:border-[#CAA048] hover:bg-white transition-colors duration-200 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-[#111315] border border-[#CAA048]/30 flex items-center justify-center text-[#FDE36E] mb-3">
                <Car className="w-5 h-5" aria-hidden="true" />
              </div>
              <span className="text-xs text-gray-600 mb-0.5 font-cairo">موقف سيارات</span>
              <span className="text-sm font-bold text-brand-black font-cairo">
                {property.specs.parking ? `${property.specs.parking} موقف` : 'غير متاح'}
              </span>
            </div>

            {property.specs.floor !== undefined && (
              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200/80 flex flex-col items-center justify-center text-center hover:border-[#CAA048] hover:bg-white transition-colors duration-200 shadow-sm">
                <div className="w-10 h-10 rounded-xl bg-[#111315] border border-[#CAA048]/30 flex items-center justify-center text-[#FDE36E] mb-3">
                  <Layers className="w-5 h-5" aria-hidden="true" />
                </div>
                <span className="text-xs text-gray-600 mb-0.5 font-cairo">الطابق / الدور</span>
                <span className="text-sm font-bold text-brand-black font-cairo">
                  {property.specs.floor === 0 ? 'الأرضي' : `${property.specs.floor}`}
                </span>
              </div>
            )}

            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200/80 flex flex-col items-center justify-center text-center hover:border-[#CAA048] hover:bg-white transition-colors duration-200 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-[#111315] border border-[#CAA048]/30 flex items-center justify-center text-[#FDE36E] mb-3">
                <Compass className="w-5 h-5" aria-hidden="true" />
              </div>
              <span className="text-xs text-gray-600 mb-0.5 font-cairo">اتجاه الواجهة</span>
              <span className="text-sm font-bold text-brand-black font-cairo">{directionLabel}</span>
            </div>

            {property.specs.view && (
              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200/80 flex flex-col items-center justify-center text-center hover:border-[#CAA048] hover:bg-white transition-colors duration-200 shadow-sm">
                <div className="w-10 h-10 rounded-xl bg-[#111315] border border-[#CAA048]/30 flex items-center justify-center text-[#FDE36E] mb-3">
                  <Eye className="w-5 h-5" aria-hidden="true" />
                </div>
                <span className="text-xs text-gray-600 mb-0.5 font-cairo">الإطلالة</span>
                <span className="text-sm font-bold text-brand-black truncate max-w-[130px] font-cairo">
                  {property.specs.view}
                </span>
              </div>
            )}

            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200/80 flex flex-col items-center justify-center text-center hover:border-[#CAA048] hover:bg-white transition-colors duration-200 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-[#111315] border border-[#CAA048]/30 flex items-center justify-center text-[#FDE36E] mb-3">
                <Building2 className="w-5 h-5" aria-hidden="true" />
              </div>
              <span className="text-xs text-gray-600 mb-0.5 font-cairo">المطبخ</span>
              <span className="text-sm font-bold text-brand-black font-cairo">
                {property.specs.kitchen ? 'مستقل وجاهز' : 'غير مجهز'}
              </span>
            </div>
          </div>
        </section>

        {/* 6. Description */}
        {property.description?.trim() && (
          <section className="bg-white border border-gray-200/90 hover:border-[#CAA048] rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden transition-colors duration-300">
            <h2 className="text-lg sm:text-xl font-bold text-brand-black mb-4 font-heading">الوصف التفصيلي</h2>
            <p className="text-sm sm:text-base text-gray-700 leading-relaxed font-cairo whitespace-pre-line">
              {property.description}
            </p>
          </section>
        )}

        {(property as any).advertisingLicenseNumber && (
          <section className="bg-white border border-gray-200/90 rounded-2xl px-5 py-4 shadow-sm flex items-center gap-3">
            <FileBadge className="w-5 h-5 text-[#8A6208] shrink-0" aria-hidden="true" />
            <div className="font-cairo">
              <span className="block text-xs text-gray-600 mb-0.5">ترخيص الإعلان العقاري</span>
              <span className="text-sm font-bold text-brand-black font-mono tabular-nums" dir="ltr">
                {(property as any).advertisingLicenseNumber}
              </span>
            </div>
          </section>
        )}

        {/* 6.5. Floor Plan */}
        {property.media.floorPlan && (
          <section className="bg-white border border-gray-200/90 hover:border-[#CAA048] rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden transition-colors duration-300">
            <h2 className="text-lg sm:text-xl font-bold text-brand-black mb-6 font-heading flex items-center gap-2">
              <Maximize2 className="w-5 h-5 text-[#8A6208]" aria-hidden="true" />
              <span>مخطط الطابق الهندسي</span>
            </h2>
            <div className="relative w-full max-w-4xl mx-auto aspect-[4/3] sm:aspect-[16/9] rounded-2xl overflow-hidden border border-gray-200 bg-gray-50 flex items-center justify-center p-4">
              <div className="relative w-full h-full">
                <Image
                  src={property.media.floorPlan}
                  alt={`مخطط الطابق لـ ${property.title}`}
                  fill
                  loading="lazy"
                  className="object-contain"
                  sizes="(max-width: 1024px) 100vw, 1024px"
                />
              </div>
            </div>
          </section>
        )}

        {/* 7. Amenities, Project Banner & Warranties */}
        <div
          id="property-detail-bottom-grid"
          className={`grid grid-cols-1 ${property.project.slug !== 'independent' ? 'md:grid-cols-3' : 'md:grid-cols-2'} gap-8 items-stretch`}
        >
          {normalizedFeatures.length > 0 && (
            <section className="bg-white border border-gray-200/90 hover:border-[#CAA048] rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col justify-between transition-colors duration-300">
              <div>
                <h2 className="text-lg font-bold text-brand-black mb-6 font-heading flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-[#8A6208]" aria-hidden="true" />
                  <span>الضمانات والتجهيزات</span>
                </h2>

                <div className="grid grid-cols-1 gap-3">
                  {normalizedFeatures.map((feat) => {
                    const { label, icon: FeatureIcon } = getPropertyFeatureMeta(feat);
                    return (
                      <div
                        key={label}
                        className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 border border-gray-200/80 hover:border-[#CAA048]/40 transition-colors"
                      >
                        <span className="w-8 h-8 rounded-lg bg-white border border-[#CAA048]/25 flex items-center justify-center shrink-0">
                          <FeatureIcon className="w-4 h-4 text-[#8A6208]" strokeWidth={1.8} aria-hidden="true" />
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-brand-black font-cairo">{label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {property.project.slug !== 'independent' && (
            <section className="bg-gradient-to-br from-gray-900 to-brand-black border border-gray-800 rounded-3xl p-6 shadow-xl text-white flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-[#FDE36E]">
                  <Building2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span className="text-xs font-bold font-cairo">مشروع عقاري متكامل</span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-white font-heading">{property.project.name}</h3>
                  <p className="text-xs sm:text-sm text-white/85 mt-1 leading-relaxed font-cairo">
                    تنتمي هذه الوحدة لمجمعنا السكني المكتمل الخدمات بمدينة {property.location.city}.
                  </p>
                </div>
              </div>

              <Link
                href={`/projects/${property.project.slug}`}
                className="w-full min-h-[44px] mt-6 py-2.5 text-xs sm:text-sm font-bold btn-soft-gold-metallic rounded-xl flex items-center justify-center gap-1.5 text-center font-cairo shadow-md"
              >
                <span>عرض تفاصيل المشروع الكامل</span>
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </Link>
            </section>
          )}

          <section className="bg-white border border-gray-200/90 hover:border-[#CAA048] rounded-3xl p-6 shadow-xl flex flex-col justify-between transition-colors duration-300">
            <div>
              <h3 className="text-base font-bold text-brand-black font-heading flex items-center gap-1.5 mb-5">
                <ShieldCheck className="w-5 h-5 text-[#8A6208] shrink-0" aria-hidden="true" />
                <span>ضمانات مار العقارية</span>
              </h3>
              <ul className="space-y-3 text-xs sm:text-sm text-gray-700 list-disc list-inside ps-2 font-cairo">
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
