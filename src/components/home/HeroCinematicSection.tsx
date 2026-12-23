'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import HeroDesktopWheelSection from './HeroDesktopWheelSection';
import HeroMobileCinematicSection from './HeroMobileCinematicSection';
import type { DesktopHeroHlsTransport } from './desktopHeroHls';
import HeroPoster, { DESKTOP_MEDIA_QUERY } from './HeroPoster';
import { hasDismissedTour, rememberTourDismissed, rememberHeroPagePosition, reloadStartedOutsideHero, unlockHeroTour } from './heroTourSession';
const DESKTOP_FINAL_FRAME = '/media/hero/frames/desktop/frame_0381.webp';
// Smooth 1.5x cadence: zero dropped frames on 60Hz/120Hz displays & mobile decoders
const DESKTOP_CONTINUOUS_PLAYBACK_RATE = 1.5;
const REVERSE_WHEEL_PAUSE_THRESHOLD = -14;

type DesktopHintMode = 'start' | 'resume' | null;

type HeroPreloadWindow = Window & {
  __MAR_HERO_PRELOAD__?: {
    status?: 'idle' | 'loading' | 'ready' | 'direct-fallback' | 'error';
  };
};

interface HeroCinematicSectionProps {
  searchBar?: ReactNode;
}

export default function HeroCinematicSection({ searchBar }: HeroCinematicSectionProps = {}) {
  const [isDesktop, setIsDesktop] = useState<boolean | null>(null);
  const [desktopFinalReady, setDesktopFinalReady] = useState(false);
  const [showDesktopFinal, setShowDesktopFinal] = useState(false);
  const [desktopHintMode, setDesktopHintMode] = useState<DesktopHintMode>('start');
  const finalPreloadStartedRef = useRef(false);
  const desktopRootRef = useRef<HTMLDivElement>(null);
  const mobileRootRef = useRef<HTMLDivElement>(null);
  const desktopTourCompletedRef = useRef(false);
  const desktopStartedRef = useRef(false);
  const pendingStartRef = useRef(false);
  const desktopTransportRef = useRef<DesktopHeroHlsTransport | null>(null);
  const desktopPlayPendingRef = useRef(false);
  const desktopPlayAttemptRef = useRef(0);

  const startDesktopPlayback = useCallback(() => {
    const root = desktopRootRef.current;
    const video = root?.querySelector('video');
    const transport = desktopTransportRef.current;
    if (!video || !transport || desktopTourCompletedRef.current || video.ended || video.error || desktopPlayPendingRef.current) return;
    desktopStartedRef.current = true;
    setDesktopHintMode(null);
    video.dataset.heroIntent = 'true';
    video.preload = 'auto';
    video.playbackRate = DESKTOP_CONTINUOUS_PLAYBACK_RATE;
    if (!video.paused) return;
    const attempt = ++desktopPlayAttemptRef.current;
    desktopPlayPendingRef.current = true;
    void transport.prepare().then((ready) => {
      if (!ready || attempt !== desktopPlayAttemptRef.current || desktopTourCompletedRef.current || !video.isConnected) return;
      video.playbackRate = DESKTOP_CONTINUOUS_PLAYBACK_RATE;
      return video.play();
    }).catch(() => {
      if (attempt === desktopPlayAttemptRef.current && !desktopTourCompletedRef.current) {
        setDesktopHintMode(desktopStartedRef.current ? 'resume' : 'start');
      }
    }).finally(() => {
      if (attempt === desktopPlayAttemptRef.current) desktopPlayPendingRef.current = false;
    });
  }, []);

  const pauseDesktopPlayback = useCallback(() => {
    const root = desktopRootRef.current;
    const video = root?.querySelector('video');
    if (!video || desktopTourCompletedRef.current) return;
    desktopPlayPendingRef.current = false;
    desktopPlayAttemptRef.current += 1;
    if (!video.paused) video.pause();
    video.playbackRate = DESKTOP_CONTINUOUS_PLAYBACK_RATE;
    setDesktopHintMode(desktopStartedRef.current ? 'resume' : 'start');
  }, []);

  // Wait for scroll restoration/deep-link navigation before locking anything.
  // A refresh at the hero starts a fresh tour; a restored section never locks.
  useEffect(() => {
    let dismissed = false;
    let frame = 0;
    const reloadAway = reloadStartedOutsideHero();
    const complete = () => {
      dismissed = true;
      rememberTourDismissed();
      unlockHeroTour();
    };
    const dismiss = () => {
      if (dismissed) return;
      complete();
      window.dispatchEvent(new Event('mar:tour-skip'));
    };
    const evaluatePosition = () => {
      if (document.hidden || dismissed) return;
      const hero = document.getElementById('mar-story');
      if (!hero) return;
      let anchor: HTMLElement | null = null;
      try {
        if (location.hash) anchor = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      } catch { /* invalid fragment */ }
      const awayFromHero = reloadAway || window.scrollY > 60 || hero.getBoundingClientRect().bottom <= 80 ||
        Boolean(anchor && anchor !== hero && !hero.contains(anchor));
      if (hasDismissedTour() || awayFromHero) {
        dismiss();
        return;
      }
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
          hero.dataset.marTourActive === 'true') {
        document.documentElement.dataset.marTourLock = 'true';
      }
    };
    let restored = false;
    const onScroll = () => {
      rememberHeroPagePosition();
      if (restored && window.scrollY > 60) dismiss();
    };
    const afterRestore = () => {
      if (!restored) { restored = true; evaluatePosition(); }
    };
    frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(afterRestore);
    });
    const timer = window.setTimeout(evaluatePosition, 150);
    const onPageHide = () => {
      rememberHeroPagePosition();
      document.documentElement.removeAttribute('data-mar-tour-lock');
    };
    window.addEventListener('mar:tour-complete', complete);
    window.addEventListener('mar:tour-skip', complete);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('hashchange', evaluatePosition);
    window.addEventListener('pageshow', evaluatePosition);
    window.addEventListener('pagehide', onPageHide);
    document.addEventListener('visibilitychange', evaluatePosition);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      document.documentElement.removeAttribute('data-mar-tour-lock');
      window.removeEventListener('mar:tour-complete', complete);
      window.removeEventListener('mar:tour-skip', complete);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('hashchange', evaluatePosition);
      window.removeEventListener('pageshow', evaluatePosition);
      window.removeEventListener('pagehide', onPageHide);
      document.removeEventListener('visibilitychange', evaluatePosition);
    };
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia(DESKTOP_MEDIA_QUERY);
    const update = () => setIsDesktop(mediaQuery.matches);
    update();
    mediaQuery.addEventListener('change', update);
    return () => mediaQuery.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (isDesktop !== true) {
      desktopTourCompletedRef.current = false;
      desktopStartedRef.current = false;
      setDesktopHintMode('start');
      return;
    }

    const root = desktopRootRef.current;
    if (!root) return;

    const isInteractiveTarget = (target: EventTarget | null) =>
      target instanceof Element && Boolean(target.closest('a,button,input,textarea,select,[data-hero-interactive="true"]'));

    const getVideo = () => root.querySelector('video');

    const handleWheelCapture = (event: WheelEvent) => {
      if (event.ctrlKey || desktopTourCompletedRef.current || event.deltaY === 0) return;
      const video = getVideo();
      // Start loading on the first intentional wheel gesture, not on page load.
      if (!video || video.error || isInteractiveTarget(event.target)) return;
      event.preventDefault();
      event.stopPropagation();

      if (event.deltaY > 0) {
        startDesktopPlayback();
      } else if (event.deltaY <= REVERSE_WHEEL_PAUSE_THRESHOLD) {
        // Ignore micro reverse trackpad bounce so playback feels effortless.
        pauseDesktopPlayback();
      }
    };

    const handlePointerDownCapture = (event: PointerEvent) => {
      if (desktopTourCompletedRef.current || isInteractiveTarget(event.target)) return;
      const video = getVideo();
      if (video && (!video.paused || desktopPlayPendingRef.current)) pauseDesktopPlayback();
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (desktopTourCompletedRef.current || window.scrollY > 40) return;
      if (isInteractiveTarget(event.target)) return;
      if (event.key === 'ArrowDown' || event.key === ' ') {
        const video = getVideo();
        if (!video || video.error) return;
        event.preventDefault();
        if (video.paused) startDesktopPlayback();
        else if (event.key === ' ') pauseDesktopPlayback();
      }
    };

    root.addEventListener('wheel', handleWheelCapture, { passive: false, capture: true });
    root.addEventListener('pointerdown', handlePointerDownCapture, { capture: true });
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      root.removeEventListener('wheel', handleWheelCapture, true);
      root.removeEventListener('pointerdown', handlePointerDownCapture, true);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDesktop, startDesktopPlayback, pauseDesktopPlayback]);

  useEffect(() => {
    if (!isDesktop) {
      finalPreloadStartedRef.current = false;
      desktopTourCompletedRef.current = false;
      desktopStartedRef.current = false;
      setDesktopFinalReady(false);
      setShowDesktopFinal(false);
      setDesktopHintMode('start');
      return;
    }

    let disposed = false;

    const preloadFinalFrame = () => {
      if (finalPreloadStartedRef.current) return;
      finalPreloadStartedRef.current = true;

      const image = new window.Image();
      image.decoding = 'async';
      image.src = DESKTOP_FINAL_FRAME;

      const markReady = () => {
        if (!disposed) setDesktopFinalReady(true);
      };

      if (image.complete) {
        void image.decode().then(markReady).catch(markReady);
      } else {
        image.onload = () => {
          void image.decode().then(markReady).catch(markReady);
        };
        image.onerror = () => {
          finalPreloadStartedRef.current = false;
        };
      }
    };

    const handleMediaReady = () => preloadFinalFrame();

    const handleTourComplete = () => {
      desktopTourCompletedRef.current = true;
      desktopPlayPendingRef.current = false;
      desktopPlayAttemptRef.current += 1;
      setDesktopHintMode(null);
      preloadFinalFrame();
      setShowDesktopFinal(true);
    };

    window.addEventListener('mar:hero-media-ready', handleMediaReady);
    window.addEventListener('mar:tour-complete', handleTourComplete);
    if ((window as HeroPreloadWindow).__MAR_HERO_PRELOAD__?.status === 'ready') {
      preloadFinalFrame();
    }
    if ((window as Window & { __MAR_HERO_SKIPPED__?: boolean }).__MAR_HERO_SKIPPED__) {
      handleTourComplete();
    }
    return () => {
      disposed = true;
      window.removeEventListener('mar:hero-media-ready', handleMediaReady);
      window.removeEventListener('mar:tour-complete', handleTourComplete);
    };
  }, [isDesktop]);

  useEffect(() => {
    if (isDesktop === null || !pendingStartRef.current) return;
    pendingStartRef.current = false;
    const root = isDesktop ? desktopRootRef.current : mobileRootRef.current;
    root?.querySelector<HTMLButtonElement>('[data-hero-start]')?.click();
  }, [isDesktop]);

  if (isDesktop === null) {
    return (
      <section
        id="mar-story"
        data-mar-tour-active="true"
        aria-label="جولة مار العقارية"
        data-pf-full-bleed="true"
        className="relative h-[100svh] w-full overflow-hidden bg-[#060D1A]"
      >
        <HeroPoster />
        <div className="pointer-events-none absolute inset-0 bg-black/20" aria-hidden="true" />
        <div className="absolute inset-x-0 bottom-[clamp(3.5rem,11svh,6.5rem)] z-40 flex justify-center px-3 motion-reduce:hidden">
          <button
            type="button"
            onClick={() => { pendingStartRef.current = true; }}
            className="flex min-h-9 items-center gap-1.5 rounded-full border border-[#E6B657]/45 bg-black/80 px-3 py-1.5 text-xs font-bold text-white shadow-lg backdrop-blur-md font-cairo"
          >
            <span aria-hidden="true" className="text-[#F3C76B]">↓</span>
            شاهد الجولة
          </button>
        </div>
      </section>
    );
  }

  if (!isDesktop) {
    return (
      <div
        ref={mobileRootRef}
        data-pf-full-bleed="true"
        className="relative h-[100svh] w-full bg-[#060D1A]"
      >
        <HeroMobileCinematicSection searchBar={searchBar} />
      </div>
    );
  }

  return (
    <div
      ref={desktopRootRef}
      data-pf-full-bleed="true"
      className="relative h-[100svh] w-full bg-[#060D1A]"
    >
      <HeroDesktopWheelSection searchBar={searchBar} transportRef={desktopTransportRef} />

      {desktopHintMode && !showDesktopFinal && (
        <div className="pointer-events-none absolute inset-x-0 bottom-7 z-[65] flex justify-center px-4">
          <button
            type="button"
            data-hero-interactive="true"
            data-hero-start="true"
            onClick={startDesktopPlayback}
            className="pointer-events-auto flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full border border-[#E6B657]/45 bg-black/78 px-4 py-2 text-xs font-bold text-white shadow-xl backdrop-blur-md transition-[background-color,border-color,transform] duration-200 hover:border-[#F3C76B] hover:bg-black/88 active:scale-[0.98] font-cairo"
          >
            <span
              className="flex size-7 items-center justify-center rounded-full border border-[#E6B657]/45 bg-[#E6B657]/10 text-[#F3C76B]"
              aria-hidden="true"
            >
              <span className="text-sm leading-none">↓</span>
            </span>
            <span>
              {desktopHintMode === 'start'
                ? 'حرّك عجلة الماوس أو اضغط هنا لبدء الجولة'
                : 'حرّك عجلة الماوس أو اضغط لاستكمال الجولة'}
            </span>
          </button>
        </div>
      )}

      {desktopFinalReady && (
        <div
          className={`pointer-events-none absolute inset-0 z-[5] overflow-hidden transition-opacity duration-300 ease-out ${
            showDesktopFinal ? 'opacity-100' : 'opacity-0'
          }`}
          aria-hidden="true"
        >
          <Image
            src={DESKTOP_FINAL_FRAME}
            alt=""
            fill
            unoptimized
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(6,13,26,0.48)_0%,rgba(6,13,26,0.06)_45%,rgba(6,13,26,0.46)_100%)]" />
        </div>
      )}
    </div>
  );
}
