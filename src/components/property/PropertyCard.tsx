// src/components/property/PropertyCard.tsx
'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { Property } from '@/lib/mockData';
import { SarPrice } from '@/components/ui/SaudiRiyalSymbol';
import CompareToggleButton from '@/components/compare/CompareToggleButton';
import { Bed, Bath, Ruler, MapPin, ArrowLeft, Building2 } from 'lucide-react';
import { LUXURY_EASE } from '@/components/motion/LuxuryMotion';

interface PropertyCardProps {
  property: Property;
  index?: number;
}

export default function PropertyCard({ property, index = 0 }: PropertyCardProps) {
  const shouldReduceMotion = useReducedMotion();

  const formatArea = (area: number) => {
    return `${new Intl.NumberFormat('en-US').format(area)} م²`;
  };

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

  const renderStatusBadge = (status: Property['status']) => {
    switch (status) {
      case 'available':
        return (
          <span className="mar-glass-badge inline-flex items-center gap-2 px-3 py-1 text-xs font-bold rounded-full shadow-sm font-cairo">
            <span className="size-1.5 rounded-full bg-emerald-400 shrink-0" aria-hidden="true" />
            <span>متاح للبيع</span>
          </span>
        );
      case 'reserved':
        return (
          <span className="mar-glass-badge inline-flex items-center gap-2 px-3 py-1 text-xs font-bold rounded-full shadow-sm font-cairo">
            <span className="size-1.5 rounded-full bg-[#DA9A4E] shrink-0" aria-hidden="true" />
            <span>محجوز</span>
          </span>
        );
      case 'sold':
        return (
          <span className="mar-glass-badge inline-flex items-center gap-2 px-3 py-1 text-xs font-bold rounded-full shadow-sm font-cairo">
            <span className="size-1.5 rounded-full bg-rose-400 shrink-0" aria-hidden="true" />
            <span>مباع</span>
          </span>
        );
      case 'coming_soon':
        return (
          <span className="mar-glass-badge inline-flex items-center gap-2 px-3 py-1 text-xs font-bold rounded-full shadow-sm font-cairo">
            <span className="size-1.5 rounded-full bg-[#DA9A4E] shrink-0" aria-hidden="true" />
            <span>طرح مرتقب</span>
          </span>
        );
      default:
        return null;
    }
  };

  const statusBadge = renderStatusBadge(property.status);
  const hasRealImage = Boolean(property.media.thumbnail || property.media.images?.[0]);
  const displayImage = property.media.thumbnail || property.media.images?.[0] || getPropertyImage(property.type);

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, y: 20, scale: 0.985 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 'some', margin: '0px 0px -15% 0px' }}
      transition={{
        duration: shouldReduceMotion ? 0.05 : 0.56,
        delay: shouldReduceMotion ? 0 : (index % 3) * 0.065,
        ease: LUXURY_EASE,
      }}
      className="group relative flex flex-col w-full h-full mar-card-luxury rounded-[1.5rem] overflow-hidden hover:-translate-y-1.5 font-cairo"
    >
      <div
        className="mar-card-hairline absolute top-0 start-0 w-full h-[2px] bg-gradient-to-r from-transparent via-[#C98A42]/90 to-transparent z-20"
        aria-hidden="true"
      />

      <div className="relative aspect-[16/10] overflow-hidden bg-[#14171D] border-b border-[#ECE5D8]">
        <div
          data-pf-overlap-ok="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0B0D10]/72 via-[#0B0D10]/14 to-transparent z-10"
          aria-hidden="true"
        />

        {statusBadge ? <div className="absolute top-4 start-4 z-20">{statusBadge}</div> : null}

        {!hasRealImage && (
          <div className="absolute top-4 end-4 z-20">
            <span className="mar-glass-badge px-3 py-1 text-xs font-medium text-white/90 rounded-full font-cairo">
              صورة توضيحية
            </span>
          </div>
        )}

        <div className="absolute bottom-4 start-4 z-20">
          <span className="mar-glass-badge inline-flex items-center gap-2 px-3 py-1 text-xs font-semibold rounded-lg font-cairo">
            <span className="size-1.5 rounded-full bg-[#DA9A4E] shrink-0" aria-hidden="true" />
            <span>
              {property.type === 'annex'
                ? 'ملحق روف'
                : property.type === 'villa'
                  ? 'فيلا مستقلة'
                  : property.type === 'penthouse'
                    ? 'بنتهاوس'
                    : 'شقة سكنية'}
            </span>
          </span>
        </div>

        <div className="absolute bottom-4 end-4 z-20">
          <CompareToggleButton
            type="properties"
            variant="icon"
            surface="dark"
            item={{
              slug: property.slug,
              title: property.title,
              thumbnail: displayImage,
              subtitle: property.location.district,
            }}
          />
        </div>

        <Image
          src={displayImage}
          alt={property.title}
          fill
          loading="lazy"
          sizes="(max-width: 768px) 100vw, 33vw"
          data-pf-overlap-ok="true"
          className="object-cover mar-card-img-zoom z-0"
        />
      </div>

      <div className="flex flex-col flex-1 p-4 sm:p-6 text-right">
        <div className="flex items-center gap-2 mb-2 min-w-0 text-xs font-medium text-[#646B78]">
          <Building2 className="w-3.5 h-3.5 text-[#945E24]/85 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span className="truncate">{property.project.name}</span>
        </div>

        <h3 className="text-base font-bold text-[#111315] mb-2 line-clamp-1 leading-[1.65] group-hover:text-[#945E24] transition-colors font-heading">
          {property.title}
        </h3>

        <div className="flex items-center gap-2 text-xs mar-text-meta mb-4">
          <MapPin className="w-3.5 h-3.5 text-[#945E24] shrink-0" aria-hidden="true" />
          <span className="line-clamp-1">
            {property.location.district}، {property.location.city}
          </span>
        </div>

        <div className="grid grid-cols-3 divide-x divide-[#E8E0D1] py-3 px-2 rounded-2xl mar-spec-tray mb-4 text-xs">
          <div className="flex flex-col items-center justify-center gap-1 px-1">
            <span className="text-xs mar-text-meta">الغرف</span>
            <div className="flex items-center gap-1">
              <Bed className="w-3.5 h-3.5 text-[#945E24]" strokeWidth={1.75} aria-hidden="true" />
              <span className="font-bold text-[#111315] font-mono tabular-nums">{property.specs.bedrooms}</span>
            </div>
          </div>
          <div className="flex flex-col items-center justify-center gap-1 px-1">
            <span className="text-xs mar-text-meta">الحمامات</span>
            <div className="flex items-center gap-1">
              <Bath className="w-3.5 h-3.5 text-[#945E24]" strokeWidth={1.75} aria-hidden="true" />
              <span className="font-bold text-[#111315] font-mono tabular-nums">{property.specs.bathrooms}</span>
            </div>
          </div>
          <div className="flex flex-col items-center justify-center gap-1 px-1">
            <span className="text-xs mar-text-meta">المساحة</span>
            <div className="flex items-center gap-1">
              <Ruler className="w-3.5 h-3.5 text-[#945E24]" strokeWidth={1.75} aria-hidden="true" />
              <span className="font-bold text-[#111315] font-mono tabular-nums">{formatArea(property.specs.area)}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 flex-nowrap mt-auto pt-4 border-t border-[#EFE9DC]">
          <div className="min-w-0">
            <span className="block text-xs mar-text-meta mb-1">السعر الإجمالي</span>
            <div className="text-base sm:text-[length:var(--pf-type-lead)] font-bold text-[#111315] font-almarai">
              <SarPrice amount={property.pricing.price} symbolClassName="text-[#945E24]" />
            </div>
            {property.pricing.monthlyInstallment ? (
              <div className="text-xs mar-text-meta mt-1 font-cairo">
                <span>قسط </span>
                <SarPrice amount={property.pricing.monthlyInstallment} className="font-semibold text-[#3E434B]" symbolClassName="text-[#945E24]" />
              </div>
            ) : null}
          </div>

          <Link
            href={`/property/${property.slug}`}
            prefetch={false}
            className="btn-premium-gold pf-control shrink-0 font-bold rounded-full cursor-pointer group/btn font-almarai shadow-sm whitespace-nowrap"
          >
            <span>عرض التفاصيل</span>
            <ArrowLeft className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover/btn:-translate-x-1" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
