// src/components/compare/CompareFloatingDock.tsx
'use client';

import React, { useState, useEffect, lazy, Suspense } from 'react';
import { usePathname } from 'next/navigation';
import { COMPARE_STORAGE_KEY, COMPARE_ACTIVE_EVENT } from '@/store/useCompareStore';

const CompareFloatingDockBar = lazy(() => import('./CompareFloatingDockBar'));

function hasSavedCompareItems(): boolean {
  try {
    const raw = window.localStorage.getItem(COMPARE_STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    const s = parsed?.state;
    return Boolean(
      (Array.isArray(s?.propertySlugs) && s.propertySlugs.length > 0) ||
        (Array.isArray(s?.projectSlugs) && s.projectSlugs.length > 0),
    );
  } catch {
    return false;
  }
}

/**
 * Zero-overhead host on cold load — activates and downloads CompareFloatingDockBar
 * only on the first added item or when persisted compare items exist in localStorage.
 */
export default function CompareFloatingDock() {
  const pathname = usePathname();
  const [activated, setActivated] = useState(false);
  const [hiddenByHomeHero, setHiddenByHomeHero] = useState(pathname === '/');

  useEffect(() => {
    if (hasSavedCompareItems()) {
      setActivated(true);
    }
    const onActivate = () => setActivated(true);
    window.addEventListener(COMPARE_ACTIVE_EVENT, onActivate);
    window.addEventListener('storage', onActivate);
    return () => {
      window.removeEventListener(COMPARE_ACTIVE_EVENT, onActivate);
      window.removeEventListener('storage', onActivate);
    };
  }, []);

  useEffect(() => {
    if (pathname !== '/') {
      setHiddenByHomeHero(false);
      return;
    }

    const checkHeroOverlap = () => {
      const skipped = Boolean(
        (window as Window & { __MAR_HERO_SKIPPED__?: boolean }).__MAR_HERO_SKIPPED__,
      );
      if (skipped) {
        setHiddenByHomeHero(false);
        return;
      }
      const contentStart = document.getElementById('content-start');
      if (contentStart) {
        const rect = contentStart.getBoundingClientRect();
        setHiddenByHomeHero(rect.top > window.innerHeight * 0.65);
        return;
      }
      setHiddenByHomeHero(window.scrollY < 260);
    };

    const handleTourDone = () => setHiddenByHomeHero(false);
    checkHeroOverlap();
    window.addEventListener('scroll', checkHeroOverlap, { passive: true });
    window.addEventListener('resize', checkHeroOverlap, { passive: true });
    window.addEventListener('mar:tour-complete', handleTourDone);
    window.addEventListener('mar:tour-skip', handleTourDone);
    return () => {
      window.removeEventListener('scroll', checkHeroOverlap);
      window.removeEventListener('resize', checkHeroOverlap);
      window.removeEventListener('mar:tour-complete', handleTourDone);
      window.removeEventListener('mar:tour-skip', handleTourDone);
    };
  }, [pathname]);

  if (!activated || pathname === '/compare' || hiddenByHomeHero) return null;

  return (
    <Suspense fallback={null}>
      <CompareFloatingDockBar />
    </Suspense>
  );
}
