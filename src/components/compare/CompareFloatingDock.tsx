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

  useEffect(() => {
    if (hasSavedCompareItems()) {
      setActivated(true);
      return;
    }
    const onActivate = () => setActivated(true);
    window.addEventListener(COMPARE_ACTIVE_EVENT, onActivate);
    window.addEventListener('storage', onActivate);
    return () => {
      window.removeEventListener(COMPARE_ACTIVE_EVENT, onActivate);
      window.removeEventListener('storage', onActivate);
    };
  }, []);

  if (!activated || pathname === '/compare') return null;

  return (
    <Suspense fallback={null}>
      <CompareFloatingDockBar />
    </Suspense>
  );
}
