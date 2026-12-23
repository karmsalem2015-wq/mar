'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  MapPin,
  Building,
  Building2,
  Layers,
  Bed,
  Bath,
  Ruler,
  ArrowLeft,
  LayoutGrid,
  Home,
  TrendingUp,
} from 'lucide-react';
import { Property } from '@/lib/mockData';
import CustomSelect from '@/components/ui/CustomSelect';
import RTLContinuousCarousel from '@/components/ui/RTLContinuousCarousel';
import { SarPrice, SaudiRiyalSymbol } from '@/components/ui/SaudiRiyalSymbol';
import CompareToggleButton from '@/components/compare/CompareToggleButton';
import { getPropertyFeatureMeta, normalizePropertyFeatures } from '@/lib/propertyFeatures';
import {
  LUXURY_EASE,
  RevealEyebrow,
  RevealTitle,
  RevealText,
} from '@/components/motion/LuxuryMotion';

const CATEGORY_TABS = [
  { id: 'all', label: 'الكل', icon: LayoutGrid },
  { id: 'flat', label: 'شقق سكنية', icon: Building2 },
  { id: 'villa', label: 'فلل فخمة', icon: Home },
  { id: 'roof', label: 'أروف / بنتهاوس', icon: Layers },
  { id: 'investment', label: 'عروض الاستثمار', icon: TrendingUp },
] as const;

const CITY_OPTIONS = [
  { value: 'all', label: 'كل المدن' },
  { value: 'جدة', label: 'جدة' },
  { value: 'الرياض', label: 'الرياض' },
  { value: 'مكه', label: 'مكة المكرمة' },
];

const TYPE_OPTIONS = [
  { value: 'all', label: 'كل الفئات' },
  { value: 'flat', label: 'شقة سكنية' },
  { value: 'villa', label: 'فيلا مستقلة' },
  { value: 'roof', label: 'ملحق روف / بنتهاوس' },
  { value: 'investment', label: 'فرص استثمارية' },
];

const ROOMS_OPTIONS = [
  { value: 'all', label: 'أي عدد' },
  { value: '4', label: '4 غرف' },
  { value: '5', label: '5 غرف' },
  { value: '6', label: '6 غرف' },
];

const PRICE_OPTIONS = [
  { value: 'all', label: 'أي سعر' },
  { value: '600000', label: 'حتى 600,000 ر.س' },
  { value: '800000', label: 'حتى 800,000 ر.س' },
  { value: '1000000', label: 'حتى 1,000,000 ر.س' },
  { value: '2000000', label: 'حتى 2,000,000 ر.س' },
  { value: '20000000', label: 'حتى 20,000,000 ر.س' },
];

const formatArea = (area: number) => {
  return `${new Intl.NumberFormat('en-US').format(area)} م²`;
};

function FeatureChip({ feature, className = '' }: { feature: string; className?: string }) {
  const { label, icon: Icon } = getPropertyFeatureMeta(feature);
  return (
    <span
      className={`flex w-full h-full min-h-[52px] flex-col items-center justify-center gap-1 rounded-xl mar-spec-tray mar-spec-chip px-2 py-2 text-xs font-semibold text-[#2E333B] font-cairo text-center ${className}`}
    >
      <Icon className="size-4 shrink-0 text-[#945E24]" strokeWidth={1.75} aria-hidden="true" />
      <span className="leading-tight">{label}</span>
    </span>
  );
}

function getFeatureSpanClass(index: number, total: number): string {
  if (total === 1) return 'col-span-6';
  if (total === 2 || total === 4) return 'col-span-3';
  if (total === 3 || total === 6) return 'col-span-2';
  // total === 5: 3 equal chips on row 1, 2 equal chips spanning full width on row 2
  return index < 3 ? 'col-span-2' : 'col-span-3';
}

const getPropertyImage = (type: Property['type']) => {
  switch (type) {
    case 'villa':
      return '/properties/villa.webp';
    case 'penthouse':
    case 'annex':
    case 'duplex':
      return '/properties/penthouse.webp';
    default:
      return '/properties/apartment.webp';
  }
};

function FeaturedPropertyCard({
  property,
  shouldReduceMotion,
}: {
  property: Property;
  shouldReduceMotion?: boolean | null;
}) {
  const normalizedFeatures = normalizePropertyFeatures(property.specs.features).slice(0, 6);
  const description = property.description?.trim() ?? '';

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, y: 22, scale: 0.988 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 'some', margin: '0px 0px -15% 0px' }}
      transition={{ duration: shouldReduceMotion ? 0.05 : 0.62, ease: LUXURY_EASE }}
      className="group relative w-full mar-card-featured rounded-[1.5rem] sm:rounded-[1.75rem] overflow-hidden mb-8 sm:mb-12"
    >
      <div
        className="mar-card-hairline absolute top-0 start-0 w-full h-[2.5px] bg-gradient-to-r from-transparent via-[#C98A42]/90 to-transparent z-20"
        aria-hidden="true"
      />

      <div id="featured-property-split-grid" className="grid grid-cols-1 lg:grid-cols-12 gap-0">
        <div className="order-1 lg:order-2 lg:col-span-6 xl:col-span-7 relative aspect-[16/10] lg:aspect-auto lg:min-h-[450px] overflow-hidden bg-[#14171D]">
          <div
            data-pf-overlap-ok="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0B0D10]/72 via-[#0B0D10]/14 to-transparent z-10"
            aria-hidden="true"
          />

          <div className="absolute top-4 start-4 sm:top-6 sm:start-6 z-20">
            <CompareToggleButton
              type="properties"
              variant="icon"
              surface="dark"
              item={{
                slug: property.slug,
                title: property.title,
                thumbnail: property.media.thumbnail || property.media.images?.[0] || getPropertyImage(property.type),
                subtitle: property.location.district,
              }}
            />
          </div>

          <div className="absolute top-4 end-4 sm:top-6 sm:end-6 z-20 flex flex-wrap gap-2">
            <span className="mar-glass-badge inline-flex items-center gap-2 px-3 py-1 sm:px-4 sm:py-2 text-xs font-bold border-[#C98A42]/60 rounded-full shadow-md font-cairo">
              <span className="size-1.5 rounded-full bg-[#DA9A4E]" aria-hidden="true" />
              <span>{property.featured ? 'عقار مميز' : 'أبرز الوحدات'}</span>
            </span>
            <span className="mar-glass-badge inline-flex items-center gap-2 px-3 py-1 sm:px-4 sm:py-2 text-xs font-bold rounded-full font-cairo">
              <span
                className={`size-1.5 rounded-full ${
                  property.status === 'available'
                    ? 'bg-emerald-400'
                    : property.status === 'reserved'
                      ? 'bg-[#DA9A4E]'
                      : 'bg-rose-400'
                }`}
                aria-hidden="true"
              />
              <span>{property.status === 'available' ? 'متاح للبيع' : property.status === 'reserved' ? 'محجوز' : 'مباع'}</span>
            </span>
          </div>

          <div className="absolute bottom-4 end-4 sm:bottom-6 sm:end-6 z-20">
            <span className="mar-glass-badge inline-flex items-center gap-2 px-3 py-1 sm:px-4 sm:py-2 text-xs font-semibold rounded-lg font-cairo">
              <span className="size-1.5 rounded-full bg-[#DA9A4E]" aria-hidden="true" />
              <span>{property.type === 'annex' ? 'ملحق روف' : property.type === 'villa' ? 'فيلا مستقلة' : property.type === 'penthouse' ? 'بنتهاوس' : 'شقة سكنية'}</span>
            </span>
          </div>

          <Image
            src={property.media.thumbnail || property.media.images?.[0] || getPropertyImage(property.type)}
            alt={property.title}
            fill
            loading="lazy"
            sizes="(max-width: 1024px) 100vw, 60vw"
            data-pf-overlap-ok="true"
            className="object-cover mar-card-img-zoom"
          />
        </div>

        <div className="order-2 lg:order-1 lg:col-span-6 xl:col-span-5 p-4 sm:p-6 xl:p-8 flex flex-col justify-between text-start">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div className="inline-flex items-center gap-2 min-w-0 text-xs font-medium text-[#646B78] font-cairo">
                <Building2 className="w-3.5 h-3.5 text-[#945E24]/85 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span className="truncate">{property.project.name}</span>
              </div>
              <div className="inline-flex items-center gap-1 text-xs sm:text-sm mar-text-meta font-cairo">
                <MapPin className="w-3.5 h-3.5 text-[#945E24]/85 shrink-0" aria-hidden="true" />
                <span>{property.location.district}، {property.location.city}</span>
              </div>
            </div>

            <h3 className="text-[length:var(--pf-type-h3)] font-bold text-[#111315] mb-2 leading-relaxed font-heading group-hover:text-[#945E24] transition-colors duration-300 line-clamp-2">
              {property.title}
            </h3>

            {description ? (
              <p className="text-base mar-text-body leading-[1.75] mb-4 line-clamp-3 font-cairo">
                {description}
              </p>
            ) : null}

            {normalizedFeatures.length > 0 && (
              <div id="featured-property-features-grid" className="grid grid-cols-6 auto-rows-fr gap-2 items-stretch mb-4">
                {normalizedFeatures.map((feat, idx) => (
                  <FeatureChip
                    key={feat}
                    feature={feat}
                    className={getFeatureSpanClass(idx, normalizedFeatures.length)}
                  />
                ))}
              </div>
            )}

            <div className="grid grid-cols-3 divide-x divide-[#E8E0D1] p-3 sm:p-4 rounded-2xl mar-spec-tray mb-4 sm:mb-6 text-xs">
              <div className="flex flex-col items-center justify-center gap-1">
                <span className="text-xs mar-text-meta font-cairo">الغرف</span>
                <div className="flex items-center gap-1">
                  <Bed className="w-4 h-4 text-[#945E24]" strokeWidth={1.75} aria-hidden="true" />
                  <span className="font-bold text-[#111315] font-cairo text-sm tabular-nums">{property.specs.bedrooms}</span>
                </div>
              </div>
              <div className="flex flex-col items-center justify-center gap-1">
                <span className="text-xs mar-text-meta font-cairo">الحمامات</span>
                <div className="flex items-center gap-1">
                  <Bath className="w-4 h-4 text-[#945E24]" strokeWidth={1.75} aria-hidden="true" />
                  <span className="font-bold text-[#111315] font-cairo text-sm tabular-nums">{property.specs.bathrooms}</span>
                </div>
              </div>
              <div className="flex flex-col items-center justify-center gap-1">
                <span className="text-xs mar-text-meta font-cairo">المساحة</span>
                <div className="flex items-center gap-1">
                  <Ruler className="w-4 h-4 text-[#945E24]" strokeWidth={1.75} aria-hidden="true" />
                  <span className="font-bold text-[#111315] font-cairo text-sm tabular-nums">{formatArea(property.specs.area)}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#EFE9DC] flex items-center justify-between gap-3 flex-nowrap">
            <div className="min-w-0">
              <span className="block text-xs mar-text-meta mb-1 font-cairo">السعر الإجمالي</span>
              <div className="text-[length:var(--pf-type-h3)] sm:text-[length:var(--pf-type-h2)] font-bold text-[#111315] font-heading">
                <SarPrice amount={property.pricing.price} symbolClassName="text-[#945E24]" />
              </div>
              {property.pricing.monthlyInstallment && (
                <div className="text-xs mar-text-meta mt-1 font-cairo inline-flex items-center gap-1">
                  <span>قسط شهري متوقع:</span>
                  <strong className="text-[#2E333B] font-cairo font-bold">
                    <SarPrice amount={property.pricing.monthlyInstallment} symbolClassName="text-[#945E24]" />
                  </strong>
                </div>
              )}
            </div>

            <Link
              href={`/property/${property.slug}`}
              className="pf-control font-bold btn-premium-gold rounded-full group/btn cursor-pointer font-cairo whitespace-nowrap shrink-0"
            >
              <span>عرض كامل التفاصيل</span>
              <ArrowLeft className="w-4 h-4 shrink-0 transition-transform duration-300 group-hover/btn:-translate-x-1" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function SimplifiedPropertyCard({ property }: { property: Property }) {
  return (
    <div className="group relative flex flex-col h-full mar-card-luxury rounded-[1.5rem] overflow-hidden hover:-translate-y-1.5 w-[min(86vw,21rem)] shrink-0">
      <div
        className="mar-card-hairline absolute top-0 start-0 w-full h-[2px] bg-gradient-to-r from-transparent via-[#C98A42]/90 to-transparent z-20"
        aria-hidden="true"
      />

      <div className="relative aspect-[16/10] overflow-hidden bg-[#14171D] border-b border-[#ECE5D8]">
        <div data-pf-overlap-ok="true" className="absolute inset-0 bg-gradient-to-t from-[#0B0D10]/70 via-[#0B0D10]/14 to-transparent z-10" aria-hidden="true" />
        <Image
          src={property.media.thumbnail || property.media.images?.[0] || getPropertyImage(property.type)}
          alt={property.title}
          fill
          loading="lazy"
          sizes="(max-width: 768px) 280px, 336px"
          data-pf-overlap-ok="true"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div className="absolute bottom-3 end-3 z-20">
          <CompareToggleButton
            type="properties"
            variant="icon"
            surface="dark"
            item={{
              slug: property.slug,
              title: property.title,
              thumbnail: property.media.thumbnail || property.media.images?.[0] || getPropertyImage(property.type),
              subtitle: property.location.district,
            }}
          />
        </div>
        <div className="absolute top-3 end-3 z-20">
          <span className="mar-glass-badge inline-flex items-center gap-2 px-3 py-1 text-xs font-semibold rounded-lg font-cairo shadow-sm">
            <span className="size-1.5 rounded-full bg-[#DA9A4E]" aria-hidden="true" />
            <span>{property.type === 'annex' ? 'ملحق' : property.type === 'villa' ? 'فيلا' : property.type === 'penthouse' ? 'روف' : 'شقة'}</span>
          </span>
        </div>
        <div className="absolute top-3 start-3 z-20">
          <span className="mar-glass-badge inline-flex items-center gap-2 px-3 py-1 text-xs font-bold rounded-full font-cairo shadow-sm">
            <span
              className={`size-1.5 rounded-full ${
                property.status === 'sold'
                  ? 'bg-rose-400'
                  : property.status === 'reserved'
                    ? 'bg-[#DA9A4E]'
                    : 'bg-emerald-400'
              }`}
              aria-hidden="true"
            />
            <span>{property.status === 'sold' ? 'مباع' : property.status === 'reserved' ? 'محجوز' : 'متاح'}</span>
          </span>
        </div>
      </div>

      <div className="p-4 sm:p-6 flex flex-col flex-1 text-start">
        <div className="flex items-center gap-2 mb-2 min-w-0 text-xs font-medium text-[#646B78] font-cairo">
          <Building2 className="w-3.5 h-3.5 text-[#945E24]/85 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span className="truncate">{property.project.name}</span>
        </div>

        <h3 className="text-base font-bold text-[#111315] min-h-[3.25rem] mb-2 group-hover:text-[#945E24] transition-colors duration-300 font-heading leading-[1.65] line-clamp-2">
          {property.title}
        </h3>

        <div className="flex items-center gap-2 text-xs mar-text-meta mb-4 font-cairo">
          <MapPin className="w-3.5 h-3.5 text-[#945E24] shrink-0" aria-hidden="true" />
          <span className="line-clamp-1">{property.location.district}</span>
        </div>

        <div className="grid grid-cols-3 divide-x divide-[#E8E0D1] mar-spec-tray rounded-xl py-2 px-2 mb-4 text-xs font-cairo tabular-nums">
          <div className="flex items-center justify-center gap-1 px-1">
            <Bed className="w-3.5 h-3.5 text-[#945E24] shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span className="font-bold text-[#111315]">{property.specs.bedrooms} غرف</span>
          </div>
          <div className="flex items-center justify-center gap-1 px-1">
            <Bath className="w-3.5 h-3.5 text-[#945E24] shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span className="font-bold text-[#111315]">{property.specs.bathrooms} حمام</span>
          </div>
          <div className="flex items-center justify-center gap-1 px-1">
            <Ruler className="w-3.5 h-3.5 text-[#945E24] shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span className="font-bold text-[#111315]">{formatArea(property.specs.area)}</span>
          </div>
        </div>

        <div className="mt-auto pt-3 border-t border-[#EFE9DC] flex items-center justify-between gap-2 flex-nowrap">
          <div className="min-w-0">
            <span className="block text-xs mar-text-meta font-cairo">السعر</span>
            <div className="text-base font-bold text-[#111315] font-heading">
              <SarPrice amount={property.pricing.price} symbolClassName="text-[#945E24]" />
            </div>
          </div>

          <Link
            href={`/property/${property.slug}`}
            prefetch={false}
            className="pf-control font-bold btn-premium-gold rounded-full cursor-pointer font-cairo whitespace-nowrap shrink-0 group/btn"
          >
            <span>عرض التفاصيل</span>
            <ArrowLeft className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover/btn:-translate-x-1" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}

interface PropertyListingsSectionProps {
  properties: Property[];
  selectedCity: string;
  setSelectedCity: (city: string) => void;
  selectedType: string;
  setSelectedType: (type: string) => void;
  selectedRooms: string;
  setSelectedRooms: (rooms: string) => void;
  maxPrice: string;
  setMaxPrice: (price: string) => void;
  isLoading?: boolean;
  isLoadingRemaining?: boolean;
  loadedPropertyCount?: number;
  onLoadMore?: () => void;
  hasMore?: boolean;
}

export default function PropertyListingsSection({
  properties,
  selectedCity,
  setSelectedCity,
  selectedType,
  setSelectedType,
  selectedRooms,
  setSelectedRooms,
  maxPrice,
  setMaxPrice,
  isLoading = false,
  isLoadingRemaining = false,
  loadedPropertyCount = 0,
  onLoadMore,
  hasMore = false,
}: PropertyListingsSectionProps) {
  const shouldReduceMotion = useReducedMotion();
  const [showLocalFilters, setShowLocalFilters] = useState<boolean>(false);
  const [isLocalFiltersOpenComplete, setIsLocalFiltersOpenComplete] = useState<boolean>(false);
  const [propertiesViewMode, setPropertiesViewMode] = useState<'grid' | 'table'>('grid');
  const propertiesTableRef = useRef<HTMLDivElement>(null);

  const featuredProperty = useMemo(() => {
    if (properties.length === 0) return null;
    const scoreProperty = (p: Property) => {
      let s = 0;
      if (p.featured) s += 1000;
      if (p.featured && p.type === 'apartment') s += 100;
      const hasPhoto = Boolean(p.media.thumbnail?.trim() || p.media.images?.[0]?.trim());
      if (hasPhoto) s += 250;
      if (p.status === 'available') s += 120;
      else if (p.status === 'reserved') s += 60;
      if (p.description?.trim()) s += 40;
      if (p.pricing.price > 0) s += 20;
      return s;
    };
    return properties.reduce((best, candidate) =>
      scoreProperty(candidate) > scoreProperty(best) ? candidate : best,
    );
  }, [properties]);

  // Keep homepage carousel curated & fast (max 12 cards).
  const carouselProperties = useMemo(() => {
    if (!featuredProperty) return [];
    return properties.filter((p) => p.id !== featuredProperty.id).slice(0, 12);
  }, [properties, featuredProperty]);

  useEffect(() => {
    if (propertiesViewMode !== 'table' || !propertiesTableRef.current) return;
    const el = propertiesTableRef.current;
    const frame = requestAnimationFrame(() => {
      el.scrollLeft = el.scrollWidth;
    });
    return () => cancelAnimationFrame(frame);
  }, [propertiesViewMode]);

  return (
    <div className="w-full bg-white mar-section-space">
      <section id="listings-section" className="mar-container scroll-mt-28">
        <div className="flex flex-col items-center text-center pb-6 sm:pb-8">
          <RevealEyebrow className="mb-3">
            <span className="inline-flex items-center gap-2 py-2 px-4 text-xs sm:text-sm font-bold text-white bg-[#111315] border border-white/20 rounded-full font-cairo shadow-sm">
              <Building2 className="w-3.5 h-3.5 text-[#DA9A4E] shrink-0" aria-hidden="true" />
              <span>قائمتنا المحدثة</span>
            </span>
          </RevealEyebrow>
          <RevealTitle accentLine="center" className="mb-3">
            <h2 className="mar-section-title font-bold text-brand-black font-heading heading-engraved">
              تصفح آخر العروض والفرص الحالية
            </h2>
          </RevealTitle>
          <RevealText delay={0.18}>
            <p className="mar-section-lead max-w-[29rem] mx-auto font-cairo text-balance">
              اختر من مجموعة حصرية من الوحدات السكنية والاستثمارية، المصممة بأعلى معايير الجودة والخصوصية.
            </p>
          </RevealText>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 pb-8">
          {CATEGORY_TABS.map((tab) => {
            const isSelected = selectedType === tab.id;
            const Icon = tab.icon;

            return (
              <button
                key={tab.id}
                type="button"
                className={`group pf-control rounded-full font-bold transition-[transform,background-color,color,border-color,box-shadow] duration-200 border cursor-pointer font-cairo select-none ${
                  isSelected
                    ? 'bg-[#111315] text-white border-[#C98A42] shadow-[0_6px_20px_rgba(0,0,0,0.18)] -translate-y-0.5'
                    : 'bg-white hover:bg-gray-50 text-gray-700 hover:text-brand-black border-gray-200/90 hover:border-[#C98A42]/50 shadow-xs hover:shadow-sm hover:-translate-y-0.5'
                }`}
                onClick={() => setSelectedType(tab.id)}
              >
                <Icon
                  className={`size-4 shrink-0 transition-colors duration-200 ${
                    isSelected ? 'text-[#DA9A4E]' : 'text-gray-500 group-hover:text-[#945E24]'
                  }`}
                  aria-hidden="true"
                />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-4 pb-6 pt-2 border-b border-gray-100 mb-8">
          <div className="text-xs sm:text-sm text-gray-600 font-cairo tabular-nums">
            تم العثور على <strong className="text-brand-black font-bold font-heading text-sm sm:text-base">{loadedPropertyCount || properties.length}</strong> وحدة مطروحة
          </div>

          <div className="grid grid-cols-[1fr_auto] sm:flex items-stretch sm:items-center gap-3 w-full sm:w-auto">
            <div className="grid grid-cols-2 bg-gray-100 border border-gray-200 rounded-xl p-1 min-w-0 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setPropertiesViewMode('grid')}
                className={`pf-control rounded-lg transition-[background-color,color,border-color,box-shadow] duration-200 cursor-pointer font-bold font-almarai whitespace-nowrap ${
                  propertiesViewMode === 'grid'
                    ? 'bg-[#111315] text-white border border-[#C98A42]/60 shadow-sm'
                    : 'text-gray-700 hover:text-brand-black'
                }`}
              >
                كروت العرض
              </button>
              <button
                type="button"
                onClick={() => setPropertiesViewMode('table')}
                className={`pf-control rounded-lg transition-[background-color,color,border-color,box-shadow] duration-200 cursor-pointer font-bold font-almarai whitespace-nowrap ${
                  propertiesViewMode === 'table'
                    ? 'bg-[#111315] text-white border border-[#C98A42]/60 shadow-sm'
                    : 'text-gray-700 hover:text-brand-black'
                }`}
              >
                جدول التفاصيل
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowLocalFilters(!showLocalFilters)}
              className={`flex items-center justify-center p-0 rounded-xl border transition-[background-color,color,border-color,transform] duration-200 cursor-pointer shrink-0 w-11 h-11 min-w-[44px] min-h-[44px] ${
                showLocalFilters
                  ? 'bg-[#111315] text-[#DA9A4E] border-[#C98A42] shadow-md scale-95'
                  : 'bg-white text-gray-700 border-gray-200 hover:border-[#C98A42] hover:text-[#945E24] shadow-sm'
              }`}
              title="تصفية العقارات"
              aria-label="تصفية العقارات"
              aria-expanded={showLocalFilters}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75" />
              </svg>
            </button>
          </div>
        </div>

        <AnimatePresence>
          {showLocalFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0, y: -10 }}
              animate={{ opacity: 1, height: 'auto', y: 0 }}
              exit={{ opacity: 0, height: 0, y: -10 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onAnimationStart={() => setIsLocalFiltersOpenComplete(false)}
              onAnimationComplete={() => {
                if (showLocalFilters) setIsLocalFiltersOpenComplete(true);
              }}
              className={`w-full mb-8 relative z-30 ${isLocalFiltersOpenComplete ? 'overflow-visible' : 'overflow-hidden'}`}
            >
              <div className="p-4 sm:p-6 bg-white border border-gray-200 rounded-3xl shadow-[0_15px_40px_rgba(0,0,0,0.08)] flex flex-col gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                  <div className="space-y-2 text-start">
                    <label htmlFor="local-filter-city" className="text-[length:var(--pf-type-label)] font-bold text-gray-700 mb-2 flex items-center gap-1 font-cairo">
                      <MapPin className="w-3.5 h-3.5 text-[#945E24]" aria-hidden="true" /> المدينة
                    </label>
                    <CustomSelect
                      id="local-filter-city"
                      title="تصفية بالمدينة"
                      options={CITY_OPTIONS}
                      value={selectedCity}
                      onChange={setSelectedCity}
                    />
                  </div>

                  <div className="space-y-2 text-start">
                    <label htmlFor="local-filter-type" className="text-[length:var(--pf-type-label)] font-bold text-gray-700 mb-2 flex items-center gap-1 font-cairo">
                      <Building className="w-3.5 h-3.5 text-[#945E24]" aria-hidden="true" /> نوع العقار
                    </label>
                    <CustomSelect
                      id="local-filter-type"
                      title="تصفية بنوع العقار"
                      options={TYPE_OPTIONS}
                      value={selectedType}
                      onChange={setSelectedType}
                    />
                  </div>

                  <div className="space-y-2 text-start">
                    <label htmlFor="local-filter-rooms" className="text-[length:var(--pf-type-label)] font-bold text-gray-700 mb-2 flex items-center gap-1 font-cairo">
                      <Layers className="w-3.5 h-3.5 text-[#945E24]" aria-hidden="true" /> عدد الغرف
                    </label>
                    <CustomSelect
                      id="local-filter-rooms"
                      title="تصفية بعدد الغرف"
                      options={ROOMS_OPTIONS}
                      value={selectedRooms}
                      onChange={setSelectedRooms}
                    />
                  </div>

                  <div className="space-y-2 text-start">
                    <label htmlFor="local-filter-price" className="text-[length:var(--pf-type-label)] font-bold text-gray-700 mb-2 flex items-center gap-1 font-cairo">
                      <SaudiRiyalSymbol className="w-3.5 h-3.5 text-[#945E24]" /> السعر الأقصى
                    </label>
                    <CustomSelect
                      id="local-filter-price"
                      title="تصفية بالحد الأقصى للسعر"
                      options={PRICE_OPTIONS}
                      value={maxPrice}
                      onChange={setMaxPrice}
                    />
                  </div>
                </div>

                {(selectedCity !== 'all' || selectedType !== 'all' || selectedRooms !== 'all' || maxPrice !== 'all') && (
                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCity('all');
                        setSelectedType('all');
                        setSelectedRooms('all');
                        setMaxPrice('all');
                      }}
                      className="pf-control text-gray-600 hover:text-[#945E24] transition-colors duration-200 underline cursor-pointer font-cairo"
                    >
                      إعادة تعيين الفلاتر
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {isLoading ? (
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
        ) : properties.length > 0 ? (
          <div className="space-y-8">
            {propertiesViewMode === 'table' ? (
              <div className="space-y-4">
                <div
                  ref={propertiesTableRef}
                  className="custom-table-wrapper w-full max-h-[60vh] overflow-auto rounded-2xl border border-gray-200 bg-white shadow-xl scrollbar-thin"
                  dir="rtl"
                >
                  <table className="w-full min-w-[950px] text-start text-xs sm:text-sm table-auto border-collapse" dir="rtl">
                    <thead className="sticky top-0 z-20 shadow-sm bg-gray-50">
                      <tr className="border-b border-gray-200 text-brand-black font-cairo">
                        <th className="py-4 px-4 font-bold whitespace-nowrap border-x border-gray-200/80 text-start bg-gray-50">الصورة</th>
                        <th className="py-4 px-4 font-bold whitespace-nowrap border-x border-gray-200/80 text-start bg-gray-50">اسم الوحدة</th>
                        <th className="py-4 px-4 font-bold whitespace-nowrap border-x border-gray-200/80 text-start bg-gray-50">النوع</th>
                        <th className="py-4 px-4 font-bold whitespace-nowrap border-x border-gray-200/80 text-start bg-gray-50">الموقع</th>
                        <th className="py-4 px-4 font-bold whitespace-nowrap border-x border-gray-200/80 text-start bg-gray-50">المساحة</th>
                        <th className="py-4 px-4 font-bold whitespace-nowrap border-x border-gray-200/80 text-start bg-gray-50">الغرف / الحمامات</th>
                        <th className="py-4 px-4 font-bold whitespace-nowrap border-x border-gray-200/80 text-start bg-gray-50">السعر</th>
                        <th className="py-4 px-4 font-bold whitespace-nowrap text-center border-x border-gray-200/80 bg-gray-50">التفاصيل</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 text-gray-800 bg-white">
                      {properties.map((property) => {
                        let typeLabel = 'شقة';
                        if (property.type === 'villa') typeLabel = 'فيلا';
                        else if (property.type === 'annex') typeLabel = 'ملحق';
                        else if (property.type === 'penthouse') typeLabel = 'بنتهاوس';
                        else if (property.type === 'duplex') typeLabel = 'دوبلكس';

                        return (
                          <tr key={property.id} className="odd:bg-white even:bg-gray-50/50 hover:bg-[#C98A42]/[0.05] transition-colors duration-150 border-b border-gray-100">
                            <td className="py-3 px-4 border-x border-gray-200/60 text-start">
                              <div className="relative w-14 h-10 rounded-lg overflow-hidden border border-gray-200 shadow-sm shrink-0">
                                <Image src={property.media.thumbnail} alt={property.title} fill sizes="56px" className="object-cover" />
                              </div>
                            </td>
                            <td className="py-3 px-4 font-semibold text-brand-black border-x border-gray-200/60 text-start whitespace-nowrap font-cairo">{property.title}</td>
                            <td className="py-3 px-4 text-gray-600 border-x border-gray-200/60 text-start">
                              <span className="inline-block py-1 px-3 text-xs font-semibold text-white bg-[#111315] border border-[#C98A42]/50 rounded-full whitespace-nowrap font-cairo">
                                {typeLabel}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-gray-600 border-x border-gray-200/60 text-start whitespace-nowrap font-cairo">
                              {property.location.city}، {property.location.district}
                            </td>
                            <td className="py-3 px-4 font-cairo text-brand-black border-x border-gray-200/60 font-semibold text-start whitespace-nowrap tabular-nums">
                              {property.specs.area} م²
                            </td>
                            <td className="py-3 px-4 text-gray-600 border-x border-gray-200/60 text-start whitespace-nowrap font-cairo tabular-nums">
                              {property.specs.bedrooms} غرف / {property.specs.bathrooms} حمام
                            </td>
                            <td className="py-3 px-4 font-bold text-brand-black font-cairo border-x border-gray-200/60 text-start whitespace-nowrap">
                              <SarPrice amount={property.pricing.price} />
                            </td>
                            <td className="py-3 px-4 text-center border-x border-gray-200/60">
                              <Link
                                href={`/property/${property.slug}`}
                                prefetch={false}
                                className="pf-control font-bold btn-premium-gold rounded-lg font-cairo whitespace-nowrap min-w-[125px]"
                              >
                                عرض كامل التفاصيل
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {hasMore && onLoadMore && (
                  <div className="text-center">
                    <button
                      type="button"
                      disabled={isLoadingRemaining}
                      onClick={onLoadMore}
                      className="pf-control font-bold btn-mar-outline font-cairo disabled:opacity-60"
                    >
                      {isLoadingRemaining ? 'جاري تحميل المزيد…' : 'تحميل وحدات إضافية'}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                {featuredProperty && (
                  <FeaturedPropertyCard property={featuredProperty} shouldReduceMotion={shouldReduceMotion} />
                )}
                {carouselProperties.length > 0 && (
                  <motion.div
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 'some', margin: '0px 0px -15% 0px' }}
                    transition={{ duration: shouldReduceMotion ? 0.05 : 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="w-full mt-6 mb-8 relative"
                  >
                    <RTLContinuousCarousel gap="gap-4 sm:gap-6">
                      {carouselProperties.map((property) => (
                        <div key={property.id} className="ps-1 h-full flex">
                          <SimplifiedPropertyCard property={property} />
                        </div>
                      ))}
                    </RTLContinuousCarousel>
                  </motion.div>
                )}
              </>
            )}

            <div className="text-center mt-6">
              <Link
                href="/properties"
                className="group pf-control font-bold btn-premium-gold cursor-pointer font-cairo"
              >
                <span>عرض جميع الوحدات العقارية</span>
                <ArrowLeft className="w-4 h-4 transition-transform duration-300 -translate-x-0.5 group-hover:-translate-x-1.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="text-center py-16 bg-gray-50 border border-gray-200 rounded-3xl max-w-md mx-auto shadow-sm p-6">
            <Building className="w-12 h-12 text-gray-500 mx-auto mb-3" aria-hidden="true" />
            <p className="text-sm font-semibold text-gray-700 font-cairo">عذرا، لم نجد أي عروض تطابق فلاتر البحث الحالية.</p>
            <button
              type="button"
              className="mt-4 pf-control font-bold text-[#945E24] underline hover:text-[#7A4B1B] cursor-pointer font-cairo"
              onClick={() => {
                setSelectedCity('all');
                setSelectedType('all');
                setSelectedRooms('all');
                setMaxPrice('all');
              }}
            >
              إعادة تهيئة الفلاتر
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
