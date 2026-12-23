// Dismissal belongs to the current document, not persistent browser storage.
// Refreshing at the hero starts a fresh tour; refreshing farther down does not.
const TOUR_POSITION_KEY = 'mar:tour-reload-position:v1';
type TourWindow = Window & { __MAR_HERO_SKIPPED__?: boolean };

export function hasDismissedTour(): boolean {
  return Boolean((window as TourWindow).__MAR_HERO_SKIPPED__);
}

export function rememberTourDismissed() {
  (window as TourWindow).__MAR_HERO_SKIPPED__ = true;
}

export function rememberHeroPagePosition() {
  try { sessionStorage.setItem(TOUR_POSITION_KEY, String(window.scrollY)); }
  catch { /* browser restoration still works without storage */ }
}

export function reloadStartedOutsideHero(): boolean {
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  if (navigation?.type !== 'reload') return false;
  try { return Number(sessionStorage.getItem(TOUR_POSITION_KEY) ?? 0) > 60; }
  catch { return false; }
}

export function unlockHeroTour() {
  document.documentElement.removeAttribute('data-mar-tour-lock');
  document.getElementById('mar-story')?.removeAttribute('data-mar-tour-active');
}
