'use client';

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { ChevronRight, ChevronLeft } from 'lucide-react';

export interface RTLContinuousCarouselProps {
  children: React.ReactNode[];
  speed?: number; // legacy scale (default 0.8 -> ~42 px/s)
  className?: string;
  itemClassName?: string;
  gap?: string;
}

export default function RTLContinuousCarousel({
  children,
  speed = 0.8,
  className = '',
  itemClassName = '',
  gap = 'gap-4 sm:gap-6',
}: RTLContinuousCarouselProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isHoveredRef = useRef(false);
  const isTouchingRef = useRef(false);
  const isPausedRef = useRef(false);
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const subpixelAccRef = useRef(0);

  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const startScrollLeftRef = useRef(0);
  const hasDraggedRef = useRef(false);
  const [isDraggingState, setIsDraggingState] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPrefersReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof IntersectionObserver === 'undefined') {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { rootMargin: '120px 0px', threshold: 0 },
    );

    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  const pauseTemporarily = useCallback((ms = 2500) => {
    isPausedRef.current = true;
    if (resumeTimerRef.current) {
      clearTimeout(resumeTimerRef.current);
    }
    resumeTimerRef.current = setTimeout(() => {
      isPausedRef.current = false;
    }, ms);
  }, []);

  // Keep DOM lightweight: 2x duplication (3x only when < 4 items) instead of 4x-6x.
  const rawItems = React.useMemo(() => React.Children.toArray(children), [children]);
  const copyCount = rawItems.length === 0 ? 0 : rawItems.length < 4 ? 3 : 2;
  const duplicatedItems = React.useMemo(() => {
    if (copyCount === 0) return [];
    const out: React.ReactNode[] = [];
    for (let i = 0; i < copyCount; i += 1) {
      out.push(...rawItems);
    }
    return out;
  }, [rawItems, copyCount]);

  // Delta-time normalized sub-pixel smooth auto-scroll (identical speed on 60Hz/120Hz/144Hz).
  useEffect(() => {
    const container = containerRef.current;
    if (!container || duplicatedItems.length === 0 || !isInView || prefersReducedMotion) return;

    const pxPerSecond = Math.max(18, speed * 52);
    let lastTime = performance.now();

    const step = (time: number) => {
      const dt = Math.min((time - lastTime) / 1000, 0.05);
      lastTime = time;

      if (
        !isHoveredRef.current &&
        !isTouchingRef.current &&
        !isDraggingRef.current &&
        !isPausedRef.current
      ) {
        subpixelAccRef.current += pxPerSecond * dt;
        const wholePx = Math.floor(subpixelAccRef.current);
        if (wholePx >= 1) {
          subpixelAccRef.current -= wholePx;
          container.scrollBy({ left: -wholePx, behavior: 'auto' });

          const { scrollLeft, scrollWidth, clientWidth } = container;
          const maxScroll = scrollWidth - clientWidth;
          if (maxScroll > 100) {
            const singleCycle = scrollWidth / Math.max(copyCount, 1);
            const currentAbs = Math.abs(scrollLeft);
            if (currentAbs >= singleCycle) {
              container.scrollLeft = scrollLeft < 0 ? scrollLeft + singleCycle : scrollLeft - singleCycle;
            }
          }
        }
      }

      animationFrameRef.current = requestAnimationFrame(step);
    };

    animationFrameRef.current = requestAnimationFrame(step);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (resumeTimerRef.current) {
        clearTimeout(resumeTimerRef.current);
      }
    };
  }, [duplicatedItems.length, copyCount, speed, isInView, prefersReducedMotion]);

  const handleNext = () => {
    const container = containerRef.current;
    if (!container) return;
    const scrollAmount = Math.max(container.clientWidth * 0.45, 310);
    container.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
    pauseTemporarily(2800);
  };

  const handlePrev = () => {
    const container = containerRef.current;
    if (!container) return;
    const scrollAmount = Math.max(container.clientWidth * 0.45, 310);
    container.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    pauseTemporarily(2800);
  };

  const onTouchStart = () => {
    isTouchingRef.current = true;
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
  };

  const onTouchEnd = () => {
    isTouchingRef.current = false;
    pauseTemporarily(2500);
  };

  const onMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    const container = containerRef.current;
    if (!container) return;

    isDraggingRef.current = true;
    hasDraggedRef.current = false;
    startXRef.current = e.pageX;
    startScrollLeftRef.current = container.scrollLeft;
    setIsDraggingState(true);
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current || !containerRef.current) return;
    const deltaX = e.pageX - startXRef.current;

    if (Math.abs(deltaX) > 6) {
      hasDraggedRef.current = true;
    }

    containerRef.current.scrollLeft = startScrollLeftRef.current - deltaX;
  };

  const onMouseUp = () => {
    if (isDraggingRef.current) {
      isDraggingRef.current = false;
      setIsDraggingState(false);
      pauseTemporarily(2000);
    }
  };

  const onClickCapture = (e: React.MouseEvent) => {
    if (hasDraggedRef.current) {
      e.preventDefault();
      e.stopPropagation();
      hasDraggedRef.current = false;
    }
  };

  return (
    <div
      data-pf-carousel="true"
      className={`relative w-full select-none font-cairo group/continuous ${className}`}
      dir="rtl"
      onMouseEnter={() => {
        isHoveredRef.current = true;
      }}
      onMouseLeave={() => {
        isHoveredRef.current = false;
        onMouseUp();
      }}
    >
      <div className="hidden md:flex items-center justify-end gap-2 mb-2 px-1">
        <button
          type="button"
          onClick={handlePrev}
          aria-label="العنصر السابق"
          title="السابق"
          className="flex p-0 w-11 h-11 rounded-full bg-white text-[#111315] hover:bg-[#111315] hover:text-[#C98A42] border border-gray-200 hover:border-[#C98A42] shadow-sm hover:shadow-md items-center justify-center transition-[transform,background-color,color,border-color,box-shadow] duration-200 cursor-pointer hover:scale-105 active:scale-95 min-w-[44px] min-h-[44px]"
        >
          <ChevronRight className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={handleNext}
          aria-label="العنصر التالي"
          title="التالي"
          className="flex p-0 w-11 h-11 rounded-full bg-white text-[#111315] hover:bg-[#111315] hover:text-[#C98A42] border border-gray-200 hover:border-[#C98A42] shadow-sm hover:shadow-md items-center justify-center transition-[transform,background-color,color,border-color,box-shadow] duration-200 cursor-pointer hover:scale-105 active:scale-95 min-w-[44px] min-h-[44px]"
        >
          <ChevronLeft className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
        </button>
      </div>

      <div
        ref={containerRef}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onClickCapture={onClickCapture}
        className={`w-full flex flex-row flex-nowrap items-stretch overflow-x-auto py-3 px-1 scrollbar-none ${
          isDraggingState ? 'cursor-grabbing' : 'cursor-grab'
        } ${gap}`}
        style={{
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
          WebkitOverflowScrolling: 'touch',
        }}
        dir="rtl"
      >
        {duplicatedItems.map((child, idx) => (
          <div
            key={idx}
            className={`shrink-0 flex transition-transform duration-300 ${itemClassName}`}
          >
            {child}
          </div>
        ))}
      </div>
    </div>
  );
}
