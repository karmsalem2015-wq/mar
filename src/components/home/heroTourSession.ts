// Scope the cinematic intro to a browsing session, including refresh and back/forward.
const TOUR_SESSION_KEY = 'mar:tour-dismissed:v1';
type TourWindow = Window & { __MAR_HERO_SKIPPED__?: boolean };

export function hasDismissedTour(): boolean {
  if ((window as TourWindow).__MAR_HERO_SKIPPED__) return true;
  try { return sessionStorage.getItem(TOUR_SESSION_KEY) === '1'; }
  catch { return false; }
}

export function rememberTourDismissed() {
  (window as TourWindow).__MAR_HERO_SKIPPED__ = true;
  try { sessionStorage.setItem(TOUR_SESSION_KEY, '1'); }
  catch { /* keep the in-memory flag when storage is unavailable */ }
}

export function unlockHeroTour() {
  document.documentElement.removeAttribute('data-mar-tour-lock');
  document.getElementById('mar-story')?.removeAttribute('data-mar-tour-active');
}
