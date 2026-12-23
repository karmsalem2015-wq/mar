'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';

type ScrollToEventDetail = {
  target?: string | number | HTMLElement;
  immediate?: boolean;
  offset?: number;
};

export default function SmoothScrollProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    // Check if user prefers reduced motion or is on a touch device
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    const isTouchDevice =
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      window.matchMedia('(pointer: coarse)').matches;

    const handleNativeScrollTo = (event: Event) => {
      const detail = (event as CustomEvent<ScrollToEventDetail>).detail;
      if (!detail?.target) return;
      if (typeof detail.target === 'number') {
        window.scrollTo({ top: detail.target, behavior: detail.immediate ? 'auto' : 'smooth' });
        return;
      }
      const el =
        typeof detail.target === 'string'
          ? document.querySelector<HTMLElement>(detail.target)
          : detail.target;
      el?.scrollIntoView({ behavior: detail.immediate ? 'auto' : 'smooth', block: 'start' });
    };

    if (prefersReducedMotion || isTouchDevice) {
      window.addEventListener('mar:scroll-to', handleNativeScrollTo);
      return () => {
        window.removeEventListener('mar:scroll-to', handleNativeScrollTo);
      };
    }

    const lenis = new Lenis({
      duration: 0.72,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      // Let tour gestures stay inside the hero and do not animate the page
      // when the pointer is over the fixed header or another control.
      prevent: () => document.documentElement.dataset.marTourLock === 'true' &&
        Boolean(document.querySelector('#mar-story[data-mar-tour-active="true"]')),
      wheelMultiplier: 0.95,
      touchMultiplier: 1.15,
      infinite: false,
    });

    const handleLenisScrollTo = (event: Event) => {
      const detail = (event as CustomEvent<ScrollToEventDetail>).detail;
      if (!detail || detail.target === undefined) return;
      lenis.resize();
      lenis.scrollTo(detail.target, {
        immediate: Boolean(detail.immediate),
        offset: detail.offset ?? 0,
        force: true,
      });
    };

    const handleTourComplete = () => {
      lenis.resize();
    };

    window.addEventListener('mar:scroll-to', handleLenisScrollTo);
    window.addEventListener('mar:tour-complete', handleTourComplete);

    let rafId: number;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }

    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mar:scroll-to', handleLenisScrollTo);
      window.removeEventListener('mar:tour-complete', handleTourComplete);
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}
