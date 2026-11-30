// src/components/property/PropertyCard.tsx
'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { Property } from '@/lib/mockData';
import { SarPrice } from '@/components/ui/SaudiRiyalSymbol';
import { Bed, Bath, Ruler, MapPin, ArrowLeft } from 'lucide-react';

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
          <span className="px-3 py-1 text-xs font-bold text-white bg-status-available border border-status-available rounded-full shadow-sm">
            متاح للبيع
          </span>
        );
      case 'reserved':
        return (
          <span className="px-3 py-1 text-xs font-bold text-white bg-status-reserved border border-status-reserved rounded-full shadow-sm">
            محجوز
          </span>
        );
      case 'sold':
        return (
          <span className="px-3 py-1 text-xs font-bold text-white bg-status-sold border border-status-sold rounded-full shadow-sm">
            مباع
          </span>
        );
      case 'coming_soon':
        return (
          <span className="px-3 py-1 text-xs font-bold text-white bg-status-soon border border-status-soon rounded-full shadow-sm">
            قريباً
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
      initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{
        duration: shouldReduceMotion ? 0.05 : 0.42,
        delay: shouldReduceMotion ? 0 : (index % 3) * 0.06,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="group relative flex flex-col h-full bg-white rounded-2xl overflow-hidden border border-gray-200/90 hover:border-[#CAA048] transition-[transform,border-color,box-shadow] duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(0,0,0,0.08),0_0_0_1px_rgba(202,160,72,0.4)] font-cairo"
    >
      <div
        className="absolute top-0 start-0 w-full h-[2.5px] bg-gradient-to-r from-transparent via-[#CAA048] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20"
        aria-hidden="true"
      />

      <div className="relative aspect-[4/3] overflow-hidden bg-[#14171D]">
        <div
          data-pf-overlap-ok="true"
          className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent z-10"
          aria-hidden="true"
        />

        {statusBadge ? <div className="absolute top-4 start-4 z-20">{statusBadge}</div> : null}

        {!hasRealImage && (
          <div className="absolute top-4 end-4 z-20">
            <span className="px-2.5 py-1 text-xs font-bold text-white bg-[#111315] rounded-full font-cairo">
              صورة توضيحية
            </span>
          </div>
        )}

        <div className="absolute bottom-4 start-4 z-20">
          <span className="px-2.5 py-1 text-xs font-bold text-white bg-[#111315] rounded-md font-cairo">
            {property.type === 'annex'
              ? 'ملحق روف'
              : property.type === 'villa'
                ? 'فيلا مستقلة'
                : property.type === 'penthouse'
                  ? 'بنتهاوس'
                  : 'شقة سكنية'}
          </span>
        </div>

        <Image
          src={displayImage}
          alt={property.title}
          fill
          loading="lazy"
          sizes="(max-width: 768px) 100vw, 33vw"
          data-pf-overlap-ok="true"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105 z-0"
        />
      </div>

      <div className="flex flex-col flex-1 p-5 sm:p-6 text-right">
        <div className="flex items-center gap-1.5 mb-2 text-xs font-semibold text-gray-600">
          <span className="w-1.5 h-1.5 rounded-full bg-[#CAA048]" aria-hidden="true" />
          <span className="truncate">{property.project.name}</span>
        </div>

        <h3 className="text-base font-bold text-brand-black mb-2.5 line-clamp-1 leading-snug group-hover:text-[#8A6208] transition-colors font-heading">
          {property.title}
        </h3>

        <div className="flex items-center gap-1.5 text-xs text-gray-600 mb-4">
          <MapPin className="w-3.5 h-3.5 text-[#8A6208] shrink-0" aria-hidden="true" />
          <span className="line-clamp-1">
            {property.location.district}، {property.location.city}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 py-2.5 px-2 rounded-xl bg-gray-50 border border-gray-100 mb-4 text-xs text-gray-700">
          <div className="flex flex-col items-center justify-center gap-0.5">
            <span className="text-xs text-gray-600 font-medium">الغرف</span>
            <div className="flex items-center gap-1">
              <Bed className="w-3.5 h-3.5 text-[#8A6208]" aria-hidden="true" />
              <span className="font-bold text-brand-black font-mono tabular-nums">{property.specs.bedrooms}</span>
            </div>
          </div>
          <div className="flex flex-col items-center justify-center gap-0.5 border-x border-gray-200">
            <span className="text-xs text-gray-600 font-medium">الحمامات</span>
            <div className="flex items-center gap-1">
              <Bath className="w-3.5 h-3.5 text-[#8A6208]" aria-hidden="true" />
              <span className="font-bold text-brand-black font-mono tabular-nums">{property.specs.bathrooms}</span>
            </div>
          </div>
          <div className="flex flex-col items-center justify-center gap-0.5">
            <span className="text-xs text-gray-600 font-medium">المساحة</span>
            <div className="flex items-center gap-1">
              <Ruler className="w-3.5 h-3.5 text-[#8A6208]" aria-hidden="true" />
              <span className="font-bold text-brand-black font-mono tabular-nums">{formatArea(property.specs.area)}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 flex-nowrap mt-auto pt-3.5 border-t border-gray-100">
          <div className="min-w-0">
            <span className="block text-xs text-gray-600 font-medium mb-0.5">السعر الإجمالي</span>
            <div className="text-base sm:text-lg font-bold text-brand-black font-almarai">
              <SarPrice amount={property.pricing.price} />
            </div>
            {property.pricing.monthlyInstallment ? (
              <div className="text-xs text-gray-600 mt-0.5 font-cairo">
                <span>قسط </span>
                <SarPrice amount={property.pricing.monthlyInstallment} className="font-semibold text-gray-700" />
              </div>
            ) : null}
          </div>

          <Link
            href={`/property/${property.slug}`}
            prefetch={false}
            className="btn-premium-gold shrink-0 min-h-[42px] py-2 px-3.5 text-xs font-bold inline-flex items-center justify-center gap-1.5 rounded-xl cursor-pointer group/btn font-almarai shadow-sm whitespace-nowrap"
          >
            <span>عرض التفاصيل</span>
            <ArrowLeft className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover/btn:-translate-x-1" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
