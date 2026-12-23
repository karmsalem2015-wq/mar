'use client';

import HeroPoster from './HeroPoster';
import { createMobileHeroHls, MOBILE_HLS_PLAYLIST } from './mobileHeroHls';
import Link from 'next/link';
import { ArrowDown, ArrowLeft, Building2, MessageCircle } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useInquiryStore } from '@/store/useInquiryStore';
import {
  getActiveHeroStopByVideoProgress,
  HERO_MEDIA,
  HERO_STORY_STOPS,
  type HeroStoryAction,
  type HeroStoryStop,
} from './heroStory';

const SWIPE_THRESHOLD_PX = 22;
const MOBILE_PLAYBACK_RATE = 1.5;
const INITIAL_BUFFER_SECONDS = 8;
const RESUME_BUFFER_SECONDS = 6;

function bufferedAhead(video: HTMLVideoElement) {
  for (let i = 0; i < video.buffered.length; i++) {
    if (video.buffered.start(i) <= video.currentTime + 0.1 &&
        video.buffered.end(i) >= video.currentTime) {
      return Math.max(0, video.buffered.end(i) - video.currentTime);
    }
  }
  return 0;
}

function bufferTarget(video: HTMLVideoElement, seconds: number) {
  const remaining = Number.isFinite(video.duration) && video.duration > 0
    ? video.duration - video.currentTime
    : seconds;
  return Math.max(0, Math.min(seconds, remaining - 0.1));
}

type HintMode = 'start' | 'resume' | null;

type HeroRuntimeWindow = Window & {
  __MAR_HERO_DIAG__?: () => unknown;
  __MAR_HERO_PRELOAD__?: {
    status: 'idle' | 'loading' | 'ready' | 'direct-fallback' | 'error';
    variant?: 'mobile';
    bytes?: number;
    totalBytes?: number;
    progress?: number;
    ms?: number;
    source?: string;
    error?: string;
  };
};

function StoryAction({
  action,
  onOpenInquiry,
}: {
  action: HeroStoryAction;
  onOpenInquiry: () => void;
}) {
  const className =
    action.emphasis === 'primary'
      ? 'inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#CB841B] via-[#E6A821] to-[#FDE36E] px-3 py-1.5 text-xs font-bold leading-none whitespace-nowrap text-[#111315] shadow-md shadow-[#E6A821]/15 active:scale-[0.98] transition-transform duration-150 font-cairo cursor-pointer'
      : 'inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-full border border-white/25 bg-black/50 px-3 py-1.5 text-xs font-bold leading-none whitespace-nowrap text-white backdrop-blur-sm transition-colors duration-200 font-cairo cursor-pointer';

  const content = (
    <>
      {action.kind === 'inquiry' ? (
        <MessageCircle className="size-3.5 shrink-0 text-[#F3C76B]" aria-hidden="true" />
      ) : (
        <Building2 className="size-3.5 shrink-0" aria-hidden="true" />
      )}
      <span className="whitespace-nowrap">{action.label}</span>
      {action.kind === 'link' && <ArrowLeft className="size-3.5 shrink-0" aria-hidden="true" />}
    </>
  );

  if (action.kind === 'link') {
    return (
      <Link href={action.href} className={className} data-hero-interactive="true">
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      className={className}
      onClick={onOpenInquiry}
      data-hero-interactive="true"
    >
      {content}
    </button>
  );
}

function StoryCardBody({
  stop,
  openInquiry,
}: {
  stop: HeroStoryStop;
  openInquiry: () => void;
}) {
  return (
    <>
      <div
        className="absolute left-0 right-0 top-0 h-px bg-gradient-to-r from-transparent via-[#E6B657] to-transparent opacity-75"
        aria-hidden="true"
      />

      <div className="mb-1.5 flex items-center justify-between gap-2">
        <span className="shrink-0 text-[13px] font-bold leading-normal text-[#F3C76B] font-cairo">
          {stop.eyebrow}
        </span>
        <span className="font-mono text-xs font-medium leading-none tabular-nums text-white/65" dir="ltr">
          {stop.sceneNumber} / 05
        </span>
      </div>

      <h2 className="text-balance text-base font-bold leading-[1.35] text-[#FFF9EE] font-heading">
        {stop.title}
      </h2>
      <p className="mt-1 line-clamp-2 text-[13px] leading-[1.5] text-white/80 font-cairo">
        {stop.description}
      </p>

      {stop.actions && (
        <div className="mt-2.5 flex flex-wrap gap-2">
          {stop.actions.map((action) => (
            <StoryAction
              key={`${action.kind}-${action.label}`}
              action={action}
              onOpenInquiry={openInquiry}
            />
          ))}
        </div>
      )}
    </>
  );
}

interface HeroMobileCinematicSectionProps {
  searchBar?: ReactNode;
}

export default function HeroMobileCinematicSection({
  searchBar,
}: HeroMobileCinematicSectionProps = {}) {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const transportRef = useRef<ReturnType<typeof createMobileHeroHls> | null>(null);
  const progressTrackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const uiRafRef = useRef<number | null>(null);
  const videoFrameRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const activeStopIndexRef = useRef(0);
  const lastAriaPercentRef = useRef(-1);
  const tourCompletedRef = useRef(false);
  const playPendingRef = useRef(false);
  const playAttemptRef = useRef(0);
  const hasStartedRef = useRef(false);
  const playbackIntentRef = useRef(false);
  const hasPlayedRef = useRef(false);
  const waitingEventsRef = useRef(0);
  const stalledEventsRef = useRef(0);
  const playStartsRef = useRef(0);
  const playPausesRef = useRef(0);

  const [activeStopIndex, setActiveStopIndex] = useState(0);
  const [isStoryCompleted, setIsStoryCompleted] = useState(false);
  const [wasSkipped, setWasSkipped] = useState(false);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [loadingPercent, setLoadingPercent] = useState<number | null>(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const [hintMode, setHintMode] = useState<HintMode>('start');
  const shouldReduceMotion = useReducedMotion();
  const openInquiry = useInquiryStore((state) => state.open);

  const syncPresentation = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    const duration = Number.isFinite(video.duration) && video.duration > 0
      ? video.duration
      : HERO_MEDIA.mobile.duration;
    const safeDuration = Math.max(duration - 0.04, 0.01);
    const progress = Math.min(Math.max(video.currentTime / safeDuration, 0), 1);

    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleX(${progress})`;
    }
    const percent = Math.round(progress * 100);
    if (percent !== lastAriaPercentRef.current) {
      lastAriaPercentRef.current = percent;
      progressTrackRef.current?.setAttribute('aria-valuenow', String(percent));
    }

    const nextStopIndex = getActiveHeroStopByVideoProgress(progress, activeStopIndexRef.current);
    if (nextStopIndex !== activeStopIndexRef.current) {
      activeStopIndexRef.current = nextStopIndex;
      setActiveStopIndex(nextStopIndex);
    }
  }, []);

  const stopUiLoop = useCallback(() => {
    if (uiRafRef.current !== null) {
      window.cancelAnimationFrame(uiRafRef.current);
      uiRafRef.current = null;
    }
    const video = videoRef.current;
    if (video && videoFrameRef.current !== null) {
      video.cancelVideoFrameCallback?.(videoFrameRef.current);
    }
    videoFrameRef.current = null;
  }, []);

  const startUiLoop = useCallback(() => {
    const video = videoRef.current;
    if (!video || uiRafRef.current !== null || videoFrameRef.current !== null) return;

    if (typeof video.requestVideoFrameCallback === 'function') {
      const onFrame = () => {
        videoFrameRef.current = null;
        syncPresentation();
        if (!video.paused && !video.ended && !tourCompletedRef.current) {
          videoFrameRef.current = video.requestVideoFrameCallback(onFrame);
        }
      };
      videoFrameRef.current = video.requestVideoFrameCallback(onFrame);
      return;
    }

    const tick = () => {
      uiRafRef.current = null;
      syncPresentation();
      if (!video.paused && !video.ended && !tourCompletedRef.current) {
        uiRafRef.current = window.requestAnimationFrame(tick);
      }
    };
    uiRafRef.current = window.requestAnimationFrame(tick);
  }, [syncPresentation]);

  const pauseForTouch = useCallback(() => {
    const video = videoRef.current;
    playbackIntentRef.current = false;
    playPendingRef.current = false;
    playAttemptRef.current += 1;
    if (!video || tourCompletedRef.current) return;
    video.dataset.heroIntent = 'false';
    setIsBuffering(false);

    if (!video.paused) {
      video.pause();
      playPausesRef.current += 1;
    }
    video.playbackRate = MOBILE_PLAYBACK_RATE;
    stopUiLoop();
    syncPresentation();

    if (hasStartedRef.current) {
      setHintMode('resume');
    }
  }, [stopUiLoop, syncPresentation]);

  // Buffer several segments before the first play, and only restart after
  // enough more media is available following network starvation. Preserve
  // explicit user pause/skip and the approved 1.5x cinematic cadence.
  const queuePlayback = useCallback((seconds: number, rebuffer = false) => {
    const video = videoRef.current;
    const transport = transportRef.current;
    if (!video || !transport || tourCompletedRef.current ||
        !playbackIntentRef.current || playPendingRef.current) return;
    const attempt = ++playAttemptRef.current;
    playPendingRef.current = true;
    setIsBuffering(true);
    setHintMode(null);
    if (rebuffer && !video.paused) video.pause();
    const valid = () => attempt === playAttemptRef.current && playbackIntentRef.current &&
      !tourCompletedRef.current && video.isConnected;
    const waitForBuffer = async () => {
      while (valid()) {
        if (video.readyState >= 2 && bufferedAhead(video) + 0.08 >= bufferTarget(video, seconds)) return true;
        if (video.ended) return false;
        await new Promise<void>(resolve => window.setTimeout(resolve, 150));
      }
      return false;
    };
    void (async () => {
      if (!await transport.prepare() || !valid()) return;
      if (!await waitForBuffer() || !valid()) return;
      video.playbackRate = MOBILE_PLAYBACK_RATE;
      try {
        await video.play();
      } catch (error) {
        // Source transitions can interrupt play. Retry one transient abort
        // only while the visitor still intends playback.
        if (!valid() || !(error instanceof DOMException) || error.name !== 'AbortError') throw error;
        if (!await waitForBuffer() || !valid()) return;
        await video.play();
      }
      if (valid()) startUiLoop();
    })().catch(() => {
      if (!valid()) return;
      playbackIntentRef.current = false;
      video.dataset.heroIntent = 'false';
      setIsBuffering(false);
      setHintMode('resume');
    }).finally(() => {
      if (attempt === playAttemptRef.current) playPendingRef.current = false;
    });
  }, [startUiLoop]);

  const startPlayback = useCallback(() => {
    const video = videoRef.current;
    if (!video || !transportRef.current || videoFailed || tourCompletedRef.current ||
        playPendingRef.current) return;
    hasStartedRef.current = true;
    playbackIntentRef.current = true;
    setHintMode(null);
    video.dataset.heroIntent = 'true';
    video.preload = 'auto';
    video.playbackRate = MOBILE_PLAYBACK_RATE;
    if (!video.paused) return;
    playStartsRef.current += 1;
    queuePlayback(hasPlayedRef.current ? RESUME_BUFFER_SECONDS : INITIAL_BUFFER_SECONDS);
  }, [queuePlayback, videoFailed]);

  const completeTour = useCallback(() => {
    if (tourCompletedRef.current) return;
    tourCompletedRef.current = true;
    playbackIntentRef.current = false;
    playAttemptRef.current += 1;
    playPendingRef.current = false;
    setHintMode(null);
    stopUiLoop();

    const video = videoRef.current;
    if (video) {
      video.pause();
      video.playbackRate = MOBILE_PLAYBACK_RATE;
    }

    if (progressBarRef.current) progressBarRef.current.style.transform = 'scaleX(1)';
    if (lastAriaPercentRef.current !== 100) {
      lastAriaPercentRef.current = 100;
      progressTrackRef.current?.setAttribute('aria-valuenow', '100');
    }
    activeStopIndexRef.current = -1;
    setActiveStopIndex(-1);
    setIsStoryCompleted(true);
    window.dispatchEvent(new CustomEvent('mar:tour-complete'));
  }, [stopUiLoop]);

  useEffect(() => {
    if (shouldReduceMotion) return;
    (window as HeroRuntimeWindow).__MAR_HERO_PRELOAD__ = {
      status: 'idle',
      variant: 'mobile',
      source: MOBILE_HLS_PLAYLIST,
    };
    const video = videoRef.current;
    if (!video) return;
    const transport = createMobileHeroHls(
      video,
      () => tourCompletedRef.current,
      () => {
        if (tourCompletedRef.current) return;
        setVideoFailed(true);
        completeTour();
      },
      MOBILE_PLAYBACK_RATE,
    );
    transportRef.current = transport;
    return () => {
      transport.dispose();
      if (transportRef.current === transport) transportRef.current = null;
    };
  }, [shouldReduceMotion, completeTour]);

  const markMediaReady = useCallback(() => {
    if (tourCompletedRef.current) return;
    (window as HeroRuntimeWindow).__MAR_HERO_PRELOAD__ = {
      status: 'ready',
      variant: 'mobile',
      source: MOBILE_HLS_PLAYLIST,
    };
    window.dispatchEvent(new Event('mar:hero-media-ready'));
  }, []);

  useEffect(() => {
    const skip = () => {
      completeTour();
      setWasSkipped(true);
      const video = videoRef.current;
      transportRef.current?.dispose();
      if (video?.getAttribute('src')) {
        video.removeAttribute('src');
        video.load();
      }
    };
    window.addEventListener('mar:tour-skip', skip);
    if ((window as Window & { __MAR_HERO_SKIPPED__?: boolean }).__MAR_HERO_SKIPPED__) {
      skip();
    }
    return () => window.removeEventListener('mar:tour-skip', skip);
  }, [completeTour]);

  useEffect(() => {
    if (shouldReduceMotion) completeTour();
  }, [shouldReduceMotion, completeTour]);

  useEffect(() => {
    if (shouldReduceMotion) return;
    const section = sectionRef.current;
    if (!section) return;

    const isInteractiveTarget = (target: EventTarget | null) => {
      return target instanceof Element && Boolean(
        target.closest('a,button,input,textarea,select,[data-hero-interactive="true"]')
      );
    };

    const handleTouchStart = (event: TouchEvent) => {
      if (tourCompletedRef.current || videoFailed || isInteractiveTarget(event.target)) return;
      const touch = event.touches[0];
      touchStartYRef.current = touch?.clientY ?? null;

      const video = videoRef.current;
      if (video && (!video.paused || playPendingRef.current)) {
        pauseForTouch();
      }
    };

    const handleTouchMove = (event: TouchEvent) => {
      if (tourCompletedRef.current || videoFailed || isInteractiveTarget(event.target)) return;
      event.preventDefault();
    };

    const handleTouchEnd = (event: TouchEvent) => {
      if (tourCompletedRef.current || videoFailed || isInteractiveTarget(event.target)) return;

      const startY = touchStartYRef.current;
      touchStartYRef.current = null;
      const endY = event.changedTouches[0]?.clientY;
      if (startY === null || endY === undefined) return;

      const deltaY = startY - endY;
      if (deltaY >= SWIPE_THRESHOLD_PX) {
        event.preventDefault();
        startPlayback();
      } else if (hasStartedRef.current) {
        setHintMode('resume');
      } else {
        setHintMode('start');
      }
    };

    const handleWheel = (event: WheelEvent) => {
      if (tourCompletedRef.current || videoFailed || event.ctrlKey || event.deltaY === 0 || isInteractiveTarget(event.target)) return;
      event.preventDefault();
      if (event.deltaY > 0) startPlayback();
      else if (event.deltaY <= -14) pauseForTouch();
    };

    section.addEventListener('touchstart', handleTouchStart, { passive: true });
    section.addEventListener('touchmove', handleTouchMove, { passive: false });
    section.addEventListener('touchend', handleTouchEnd, { passive: false });
    section.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      section.removeEventListener('touchstart', handleTouchStart);
      section.removeEventListener('touchmove', handleTouchMove);
      section.removeEventListener('touchend', handleTouchEnd);
      section.removeEventListener('wheel', handleWheel);
    };
  }, [pauseForTouch, shouldReduceMotion, startPlayback, videoFailed]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && !tourCompletedRef.current) {
        pauseForTouch();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [pauseForTouch]);

  useEffect(() => {
    const runtimeWindow = window as HeroRuntimeWindow;
    runtimeWindow.__MAR_HERO_DIAG__ = () => {
      const video = videoRef.current;
      return {
        engine: 'mobile-one-swipe-native-playback',
        transportMode: video && !video.paused ? 'playback' : 'idle',
        oneWay: true,
        sourceMode: video?.dataset.heroTransport || (video?.currentSrc ? 'direct' : 'none'),
        currentTime: video?.currentTime ?? 0,
        duration: video?.duration ?? 0,
        playbackRate: video?.playbackRate ?? MOBILE_PLAYBACK_RATE,
        readyState: video?.readyState ?? 0,
        networkState: video?.networkState ?? 0,
        waitingEvents: waitingEventsRef.current,
        stalledEvents: stalledEventsRef.current,
        playStarts: playStartsRef.current,
        playPauses: playPausesRef.current,
        completed: tourCompletedRef.current,
        hintMode,
      };
    };

    return () => {
      delete runtimeWindow.__MAR_HERO_DIAG__;
      delete runtimeWindow.__MAR_HERO_PRELOAD__;
    };
  }, [hintMode]);

  useEffect(() => {
    return () => {
      playbackIntentRef.current = false;
      playAttemptRef.current += 1;
      playPendingRef.current = false;
      stopUiLoop();
      const video = videoRef.current;
      if (video && !video.paused) video.pause();
    };
  }, [stopUiLoop]);

  useEffect(() => {
    if (!isBuffering || isVideoReady) {
      setLoadingPercent(null);
      return;
    }
    const sample = () => {
      const video = videoRef.current;
      if (!video) return;
      const target = bufferTarget(video, INITIAL_BUFFER_SECONDS);
      setLoadingPercent(target > 0 ? Math.max(0, Math.min(100, Math.floor(bufferedAhead(video) / target * 100))) : null);
    };
    sample();
    const timer = window.setInterval(sample, 125);
    return () => window.clearInterval(timer);
  }, [isBuffering, isVideoReady]);

  const displayedStop = shouldReduceMotion
    ? HERO_STORY_STOPS[0]
    : activeStopIndex >= 0
      ? (HERO_STORY_STOPS[activeStopIndex] ?? null)
      : null;

  return (
    <section
      ref={sectionRef}
      id="mar-story"
      data-mar-tour-active={!isStoryCompleted && !videoFailed && !shouldReduceMotion ? "true" : undefined}
      data-pf-full-bleed="true"
      aria-label="جولة مار العقارية"
      className="relative h-[100svh] w-full bg-[#060D1A] overscroll-none"
      style={{ touchAction: isStoryCompleted || videoFailed || shouldReduceMotion ? 'pan-y' : 'none' }}
    >
      <div className="relative h-[100svh] w-full overflow-hidden bg-[#060D1A]">
        <div
          data-pf-overlap-ok="true"
          className={`absolute inset-0 transition-opacity duration-500 ${
            isVideoReady && !wasSkipped && !videoFailed && !shouldReduceMotion ? 'pointer-events-none opacity-0' : 'opacity-100'
          }`}
        >
          <HeroPoster />
        </div>

        {!shouldReduceMotion && !wasSkipped && (
          <video
            ref={videoRef}
            preload="none"
            muted
            playsInline
            disablePictureInPicture
            aria-hidden="true"
            tabIndex={-1}
            data-pf-overlap-ok="true"
            className={`absolute inset-0 size-full object-cover landscape:object-contain transform-gpu transition-opacity duration-300 ${
              isVideoReady ? 'opacity-100' : 'opacity-0'
            }`}
            onLoadStart={(event) => {
              if (tourCompletedRef.current) return;
              if (event.currentTarget.dataset.heroIntent === 'true') setIsBuffering(true);
              (window as HeroRuntimeWindow).__MAR_HERO_PRELOAD__ = {
                status: 'loading',
                variant: 'mobile',
                source: MOBILE_HLS_PLAYLIST,
              };
            }}
            onLoadedData={(event) => {
              const video = event.currentTarget;
              video.playbackRate = MOBILE_PLAYBACK_RATE;
              markMediaReady();
              syncPresentation();
            }}
            onCanPlay={markMediaReady}
            onPlay={(event) => {
              if (event.currentTarget.readyState < 3) setIsBuffering(true);
              setHintMode(null);
              startUiLoop();
            }}
            onPause={() => {
              if (!playPendingRef.current) setIsBuffering(false);
              stopUiLoop();
              syncPresentation();
            }}
            onSeeked={() => {
              syncPresentation();
            }}
            onTimeUpdate={(event) => {
              if (event.currentTarget.seeking || (videoFrameRef.current === null && uiRafRef.current === null)) {
                syncPresentation();
              }
            }}
            onWaiting={(event) => {
              waitingEventsRef.current += 1;
              if (!playbackIntentRef.current) return;
              setIsBuffering(true);
              if (hasPlayedRef.current && !playPendingRef.current) queuePlayback(RESUME_BUFFER_SECONDS, true);
            }}
            onPlaying={() => {
              if (tourCompletedRef.current) return;
              hasPlayedRef.current = true;
              setIsVideoReady(true);
              setIsBuffering(false);
            }}
            onStalled={(event) => {
              stalledEventsRef.current += 1;
              if (playbackIntentRef.current && hasPlayedRef.current &&
                  event.currentTarget.readyState < 3 && !playPendingRef.current) {
                queuePlayback(RESUME_BUFFER_SECONDS, true);
              }
            }}
            onEnded={() => completeTour()}
            onError={() => {
              if (tourCompletedRef.current) return;
              if (transportRef.current?.recover()) return;
              (window as HeroRuntimeWindow).__MAR_HERO_PRELOAD__ = {
                status: 'error',
                variant: 'mobile',
                source: MOBILE_HLS_PLAYLIST,
                error: 'Unable to play the cinematic tour',
              };
              setVideoFailed(true);
              completeTour();
            }}
          />
        )}

        <div
          data-pf-overlap-ok="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(6,13,26,0.26)_0%,rgba(6,13,26,0.02)_40%,rgba(6,13,26,0.72)_100%)]"
          aria-hidden="true"
        />

        {isBuffering && !isVideoReady && !shouldReduceMotion && !videoFailed && !isStoryCompleted && (
          <div className="pointer-events-none absolute right-4 top-20 z-30 w-[min(15rem,calc(100%-2rem))] rounded-xl border border-[#E6B657]/35 bg-[#111315]/90 px-3.5 py-2.5 text-xs text-white backdrop-blur-md font-cairo shadow-lg">
            <div className="flex items-center justify-between gap-2">
              <span role="status" className="flex items-center gap-1.5">
                <span className="size-1.5 shrink-0 rounded-full bg-[#E6B657]" aria-hidden="true" />
                {loadingPercent === null ? 'جارٍ تجهيز الجولة…' : 'جارٍ تحميل الجولة…'}
              </span>
              {loadingPercent !== null && (
                <span className="shrink-0 font-bold tabular-nums text-[#F3C76B]" dir="ltr" aria-hidden="true">{loadingPercent}%</span>
              )}
            </div>
            <div
              className="mt-2 h-1 overflow-hidden rounded-full bg-white/15"
              role="progressbar"
              aria-label="جاهزية بدء الجولة"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={loadingPercent ?? undefined}
            >
              <div
                className="h-full rounded-full bg-gradient-to-l from-[#C9903A] to-[#F3C76B] transition-[width] duration-150 ease-out motion-reduce:transition-none"
                style={{ width: `${loadingPercent ?? 0}%` }}
              />
            </div>
          </div>
        )}

        {isBuffering && isVideoReady && !videoFailed && !isStoryCompleted && (
          <div role="status" className="pointer-events-none absolute right-4 top-20 z-30 rounded-full border border-[#E6B657]/35 bg-[#111315]/90 px-3.5 py-1.5 text-xs text-white backdrop-blur-md font-cairo">
            جارٍ استكمال تحميل الجولة…
          </div>
        )}

        {videoFailed && (
          <div className="absolute right-4 top-20 z-30 rounded-full border border-white/20 bg-[#111315]/90 px-3.5 py-1.5 text-xs text-white/90 backdrop-blur-md font-cairo">
            تعذّر تشغيل الجولة على هذا الجهاز
          </div>
        )}

        {!isStoryCompleted && (
          <div className="pointer-events-none absolute inset-x-0 bottom-[max(1.5rem,calc(clamp(3.5rem,11svh,6.5rem)_-_5svh))] z-40 flex flex-col items-center gap-2 px-3 pb-[env(safe-area-inset-bottom)]">
            <AnimatePresence>
              {hintMode && !videoFailed && (
                <motion.div
                  key={hintMode}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.18 }}
                >
                  <button
                    type="button"
                    data-hero-interactive="true"
                    data-hero-start="true"
                    onClick={startPlayback}
                    className="pointer-events-auto flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#E6B657]/45 bg-black/80 px-3 py-1.5 text-xs font-bold text-white shadow-lg backdrop-blur-md active:scale-[0.98] transition-transform duration-150 font-cairo"
                  >
                    <span
                      className="flex size-6 items-center justify-center rounded-full border border-[#E6B657]/45 bg-[#E6B657]/10 text-[#F3C76B]"
                      aria-hidden="true"
                    >
                      <ArrowDown className="size-3 rotate-180" aria-hidden="true" />
                    </span>
                    <span>{hintMode === 'start' ? 'اسحب لأعلى أو اضغط لبدء الجولة' : 'اسحب لأعلى أو اضغط للاستكمال'}</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence mode="wait" initial={false}>
              {displayedStop && (
                <motion.div
                  key={displayedStop.id}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6, scale: 0.985 }}
                  transition={{ duration: shouldReduceMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-auto relative w-full max-w-[19.5rem] overflow-hidden rounded-xl border border-[#E6B657]/25 bg-black/80 px-3 py-2.5 text-right text-white shadow-[0_8px_24px_rgba(0,0,0,0.24)] backdrop-blur-sm"
                >
                  <StoryCardBody
                    stop={displayedStop}
                    openInquiry={openInquiry}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {searchBar && (
          <div
            aria-hidden={!(shouldReduceMotion || isStoryCompleted)}
            className={`absolute inset-x-0 bottom-[clamp(2.5rem,9svh,5.5rem)] z-[60] flex justify-center px-3 transition-[opacity,transform,visibility] duration-500 ease-out ${
              shouldReduceMotion || isStoryCompleted
                ? 'visible pointer-events-auto translate-y-0 opacity-100'
                : 'invisible pointer-events-none translate-y-5 opacity-0'
            }`}
          >
            <div className="w-full max-w-5xl">{searchBar}</div>
          </div>
        )}

        {!shouldReduceMotion && !isStoryCompleted && (
          <div
            ref={progressTrackRef}
            className="absolute inset-x-0 bottom-0 z-30 h-1 bg-white/15"
            role="progressbar"
            aria-label="تقدم الجولة"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={0}
          >
            <div
              ref={progressBarRef}
              className="h-full origin-right scale-x-0 bg-gradient-to-l from-[#C9903A] via-[#E6B657] to-[#F3C76B] will-change-transform"
            />
          </div>
        )}
      </div>
    </section>
  );
}
