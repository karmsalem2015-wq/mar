// src/components/property/UnitsCarousel.tsx
'use client';

import React from 'react';
import RTLContinuousCarousel from '@/components/ui/RTLContinuousCarousel';
import PropertyCard from './PropertyCard';
import { Property } from '@/lib/mockData';

interface UnitsCarouselProps {
  properties: Property[];
}

export default function UnitsCarousel({ properties }: UnitsCarouselProps) {
  if (!properties || properties.length === 0) return null;

  return (
    <div className="w-full py-4 relative">
      <RTLContinuousCarousel gap="gap-4 sm:gap-6">
        {properties.map((prop) => (
          <div
            key={prop.id}
            className="w-[min(86vw,21rem)] shrink-0 h-full flex"
          >
            <PropertyCard property={prop} />
          </div>
        ))}
      </RTLContinuousCarousel>
    </div>
  );
}
