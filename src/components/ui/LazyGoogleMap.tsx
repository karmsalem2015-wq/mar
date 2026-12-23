'use client';

import React, { useEffect, useRef, useState } from 'react';
import { MapPin } from 'lucide-react';

interface LazyGoogleMapProps {
  src: string;
  title: string;
  className?: string;
  children?: React.ReactNode;
}

export default function LazyGoogleMap({
  src,
  title,
  className = '',
  children,
}: LazyGoogleMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [shouldMount, setShouldMount] = useState(false);

  useEffect(() => {
    const node = containerRef.current;
    if (!node || shouldMount) return;

    if (typeof IntersectionObserver === 'undefined') {
      setShouldMount(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldMount(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px 0px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [shouldMount]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full flex-1 rounded-2xl overflow-hidden border border-gray-200 shadow-md bg-gray-100 min-h-[220px] ${className}`}
    >
      {shouldMount ? (
        <iframe
          src={src}
          className="absolute inset-0 w-full h-full border-0"
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          title={title}
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center bg-[#F7F7F7] font-cairo">
          <div className="w-11 h-11 rounded-xl bg-[#111315] border border-[#C98A42]/35 flex items-center justify-center text-[#DA9A4E]">
            <MapPin className="w-5 h-5" aria-hidden="true" />
          </div>
          <button
            type="button"
            onClick={() => setShouldMount(true)}
            className="pf-control min-h-[44px] py-2 rounded-full bg-white border border-gray-300 hover:border-[#C98A42] text-brand-black text-sm font-bold transition-colors cursor-pointer font-cairo"
          >
            عرض الخريطة التفاعلية
          </button>
        </div>
      )}
      {children}
    </div>
  );
}
