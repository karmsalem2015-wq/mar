'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import HeroDesktopWheelSection from './HeroDesktopWheelSection';
import HeroMobileCinematicSection from './HeroMobileCinematicSection';
import { HERO_MEDIA } from './heroStory';
import HeroPoster, { DESKTOP_MEDIA_QUERY } from './HeroPoster';
import { cancelInitialHeroBuffer, waitForInitialHeroBuffer } from './heroMediaWarmup';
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
  const desktopPendingRef = useRef(false);
  const desktopAttemptRef = useRef(0);
  const pendingStartRef = useRef(false);

  const startDesktopPlayback = useCallback(() => {
    const root = desktopRootRef.current;
    const video = root?.querySelector('video');
    if (!video || desktopTourCompletedRef.current || video.ended || video.error || desktopPendingRef.current || !video.paused) return;
    desktopStartedRef.current = true;
    setDesktopHintMode(null);
    video.dataset.heroIntent = 'true';
    video.preload = 'auto';
    if (!video.getAttribute('src')) video.src = HERO_MEDIA.desktop.src;
    video.playbackRate = DESKTOP_CONTINUOUS_PLAYBACK_RATE;
    const attempt = ++desktopAttemptRef.current;
    desktopPendingRef.current = true;
    const cancelled = () => desktopTourCompletedRef.current || attempt !== desktopAttemptRef.current || !video.isConnected;
    video.dispatchEvent(new Event('mar:hero-buffer-start'));
    void waitForInitialHeroBuffer(video, cancelled).then(async (ready) => {
      if (!ready || cancelled()) return;
      video.playbackRate = DESKTOP_CONTINUOUS_PLAYBACK_RATE;
      await video.play();
    }).catch(() => {
      if (!cancelled()) {
        setDesktopHintMode('resume');
        video.dispatchEvent(new Event('mar:hero-buffer-stop'));
      }
    }).finally(() => {
      if (attempt === desktopAttemptRef.current) desktopPendingRef.current = false;
    });
  }, []);

  const pauseDesktopPlayback = useCallback(() => {
    const root = desktopRootRef.current;
    const video = root?.querySelector('video');
    if (!video || desktopTourCompletedRef.current) return;
    desktopAttemptRef.current += 1;
    desktopPendingRef.current = false;
    cancelInitialHeroBuffer(video);
    video.dispatchEvent(new Event('mar:hero-buffer-stop'));
    if (!video.paused) video.pause();
    video.playbackRate = DESKTOP_CONTINUOUS_PLAYBACK_RATE;
    setDesktopHintMode(desktopStartedRef.current ? 'resume' : 'start');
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
      desktopPendingRef.current = false;
      desktopAttemptRef.current += 1;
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
      if (video && (!video.paused || desktopPendingRef.current)) pauseDesktopPlayback();
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (desktopTourCompletedRef.current || window.scrollY > 40) return;
      if (isInteractiveTarget(event.target)) return;
      if (event.key === 'ArrowDown' || event.key === ' ') {
        const video = getVideo();
        if (!video || video.error) return;
        event.preventDefault();
        if (video.paused && !desktopPendingRef.current) startDesktopPlayback();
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
            className="flex min-h-9 items-center gap-1.5 rounded-full border border-[#C98A42]/45 bg-black/80 px-3 py-1.5 text-xs font-bold text-white shadow-lg backdrop-blur-md font-cairo"
          >
            <span aria-hidden="true" className="text-[#DA9A4E]">↓</span>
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
      <HeroDesktopWheelSection searchBar={searchBar} />

      {desktopHintMode && !showDesktopFinal && (
        <div className="pointer-events-none absolute inset-x-0 bottom-7 z-[65] flex justify-center px-4">
          <button
            type="button"
            data-hero-interactive="true"
            data-hero-start="true"
            onClick={startDesktopPlayback}
            className="pointer-events-auto flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full border border-[#C98A42]/45 bg-black/78 px-4 py-2 text-xs font-bold text-white shadow-xl backdrop-blur-md transition-[background-color,border-color,transform] duration-200 hover:border-[#DA9A4E] hover:bg-black/88 active:scale-[0.98] font-cairo"
          >
            <span
              className="flex size-7 items-center justify-center rounded-full border border-[#C98A42]/45 bg-[#C98A42]/18 text-[#DA9A4E]"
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
