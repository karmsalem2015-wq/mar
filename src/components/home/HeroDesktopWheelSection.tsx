'use client';

import HeroPoster from './HeroPoster';
import { cancelInitialHeroBuffer, warmHeroMedia } from './heroMediaWarmup';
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

const DESKTOP_PLAYBACK_RATE = 1.5;

type HeroRuntimeWindow = Window & {
  __MAR_HERO_DIAG__?: () => unknown;
  __MAR_HERO_PRELOAD__?: {
    status: 'idle' | 'loading' | 'ready' | 'direct-fallback' | 'error';
    variant?: 'desktop';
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
      ? 'inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#CB841B] via-[#E6A821] to-[#FDE36E] px-3.5 py-1.5 text-xs font-bold text-[#111315] shadow-md shadow-[#E6A821]/15 hover:brightness-105 active:scale-[0.98] transition-[filter,transform] duration-200 font-cairo sm:flex-none cursor-pointer'
      : 'inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-full border border-white/25 bg-black/50 hover:bg-white/15 px-3.5 py-1.5 text-xs font-bold text-white backdrop-blur-sm transition-[background-color,border-color] duration-200 hover:border-white/45 font-cairo sm:flex-none cursor-pointer';

  const content = (
    <>
      {action.kind === 'inquiry' ? (
        <MessageCircle className="size-3.5 text-[#DA9A4E]" aria-hidden="true" />
      ) : (
        <Building2 className="size-3.5" aria-hidden="true" />
      )}
      <span>{action.label}</span>
      {action.kind === 'link' && <ArrowLeft className="size-3.5" aria-hidden="true" />}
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
    <button type="button" className={className} onClick={onOpenInquiry} data-hero-interactive="true">
      {content}
    </button>
  );
}

function StoryCardBody({
  stop,
  shouldReduceMotion,
  openInquiry,
}: {
  stop: HeroStoryStop;
  shouldReduceMotion?: boolean | null;
  openInquiry: () => void;
}) {
  return (
    <>
      <div
        className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#C98A42] to-transparent opacity-85"
        aria-hidden="true"
      />

      <div className="mb-1.5 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C98A42]/18 px-2.5 py-0.5 text-xs font-bold text-[#DA9A4E] border border-[#C98A42]/35 font-cairo shadow-xs">
          <span className="size-1.5 rounded-full bg-[#C98A42]" aria-hidden="true" />
          <span>{stop.eyebrow}</span>
        </span>
        <span className="font-mono text-xs font-bold text-white/80 tabular-nums" dir="ltr">
          {stop.sceneNumber} / 05
        </span>
      </div>

      <h2 className="text-balance text-sm sm:text-base md:text-lg font-bold leading-snug text-white font-heading drop-shadow-md">
        {stop.title}
      </h2>
      <p className="mt-1 text-xs sm:text-[0.8125rem] leading-snug text-white/95 font-cairo drop-shadow-xs">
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

      {stop.sceneNumber === '01' && !shouldReduceMotion && (
        <div className="mt-2 flex items-center gap-1.5 border-t border-white/15 pt-1.5 text-xs text-white/85 font-cairo">
          <span
            className="size-4 rounded-full bg-[#C98A42]/20 border border-[#C98A42]/40 flex items-center justify-center text-[#DA9A4E] shrink-0"
            aria-hidden="true"
          >
            <ArrowDown className="size-2.5" aria-hidden="true" />
          </span>
          <span>حرّك عجلة الماوس للتجوّل داخل المشروع</span>
        </div>
      )}
    </>
  );
}

interface HeroDesktopWheelSectionProps {
  searchBar?: ReactNode;
}

export default function HeroDesktopWheelSection({
  searchBar,
}: HeroDesktopWheelSectionProps = {}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const progressTrackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const uiRafRef = useRef<number | null>(null);
  const videoFrameRef = useRef<number | null>(null);
  const activeStopIndexRef = useRef(0);
  const lastAriaPercentRef = useRef(-1);
  const tourCompletedRef = useRef(false);
  const waitingEventsRef = useRef(0);
  const stalledEventsRef = useRef(0);
  const playStartsRef = useRef(0);
  const playPausesRef = useRef(0);

  const [activeStopIndex, setActiveStopIndex] = useState(0);
  const [isStoryCompleted, setIsStoryCompleted] = useState(false);
  const [wasSkipped, setWasSkipped] = useState(false);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const openInquiry = useInquiryStore((state) => state.open);

  const syncPresentation = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const duration = Number.isFinite(video.duration) && video.duration > 0
      ? video.duration
      : HERO_MEDIA.desktop.duration;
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

  const pausePlayback = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!video.paused) {
      video.pause();
      playPausesRef.current += 1;
    }
    video.playbackRate = DESKTOP_PLAYBACK_RATE;
    syncPresentation();
  }, [syncPresentation]);

  const completeTour = useCallback(
    (seekToEnd = false) => {
      if (tourCompletedRef.current) return;
      tourCompletedRef.current = true;
      stopUiLoop();
      pausePlayback();
      const video = videoRef.current;
      // Avoid decoder flush backward-seek when video already reached natural end.
      if (seekToEnd && video && !video.ended && Number.isFinite(video.duration)) {
        video.currentTime = Math.max(video.duration - 0.04, 0);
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
    },
    [pausePlayback, stopUiLoop],
  );

  useEffect(() => {
    if (shouldReduceMotion) return;
    (window as HeroRuntimeWindow).__MAR_HERO_PRELOAD__ = {
      status: 'idle',
      variant: 'desktop',
      source: HERO_MEDIA.desktop.src,
    };
    const video = videoRef.current;
    if (!video) return;
    const startBuffer = () => setIsBuffering(true);
    const stopBuffer = () => setIsBuffering(false);
    video.addEventListener('mar:hero-buffer-start', startBuffer);
    video.addEventListener('mar:hero-buffer-stop', stopBuffer);
    const cleanup = warmHeroMedia(video, HERO_MEDIA.desktop.src, () => tourCompletedRef.current);
    return () => {
      cleanup();
      video.removeEventListener('mar:hero-buffer-start', startBuffer);
      video.removeEventListener('mar:hero-buffer-stop', stopBuffer);
    };
  }, [shouldReduceMotion]);

  const markMediaReady = useCallback(() => {
    if (tourCompletedRef.current) return;
    (window as HeroRuntimeWindow).__MAR_HERO_PRELOAD__ = {
      status: 'ready',
      variant: 'desktop',
      source: HERO_MEDIA.desktop.src,
    };
    window.dispatchEvent(new Event('mar:hero-media-ready'));
  }, []);

  useEffect(() => {
    const skip = () => {
      completeTour(false);
      setWasSkipped(true);
      const video = videoRef.current;
      if (video?.getAttribute('src')) {
        cancelInitialHeroBuffer(video);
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
    if (shouldReduceMotion) completeTour(false);
  }, [shouldReduceMotion, completeTour]);

  useEffect(() => {
    const runtimeWindow = window as HeroRuntimeWindow;
    runtimeWindow.__MAR_HERO_DIAG__ = () => {
      const video = videoRef.current;
      return {
        engine: 'desktop-wheel-native-playback',
        transportMode: video && !video.paused ? 'playback' : 'idle',
        oneWay: true,
        sourceMode: video?.currentSrc ? 'direct' : 'none',
        currentTime: video?.currentTime ?? 0,
        duration: video?.duration ?? 0,
        playbackRate: video?.playbackRate ?? DESKTOP_PLAYBACK_RATE,
        readyState: video?.readyState ?? 0,
        networkState: video?.networkState ?? 0,
        waitingEvents: waitingEventsRef.current,
        stalledEvents: stalledEventsRef.current,
        playStarts: playStartsRef.current,
        playPauses: playPausesRef.current,
        completed: tourCompletedRef.current,
      };
    };

    return () => {
      delete runtimeWindow.__MAR_HERO_DIAG__;
      delete runtimeWindow.__MAR_HERO_PRELOAD__;
    };
  }, []);

  useEffect(() => {
    return () => {
      stopUiLoop();
    };
  }, [stopUiLoop]);

  const displayedStop = shouldReduceMotion
    ? HERO_STORY_STOPS[0]
    : activeStopIndex >= 0
      ? (HERO_STORY_STOPS[activeStopIndex] ?? null)
      : null;

  return (
    <section
      id="mar-story"
      data-pf-full-bleed="true"
      aria-label="جولة مار العقارية"
      className="relative h-[100svh] w-full bg-[#060D1A]"
    >
      <div className="relative h-screen h-[100svh] w-full overflow-hidden bg-[#060D1A]">
        <div
          data-pf-overlap-ok="true"
          className={`absolute inset-0 transition-opacity duration-500 ${
            isVideoReady && !wasSkipped && !videoFailed && !shouldReduceMotion ? 'opacity-0 pointer-events-none' : 'opacity-100'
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
            className={`absolute inset-0 size-full object-cover transform-gpu transition-opacity duration-300 ${
              isVideoReady ? 'opacity-100' : 'opacity-0'
            }`}
            onLoadStart={(event) => {
              if (tourCompletedRef.current) return;
              if (event.currentTarget.dataset.heroIntent === 'true') setIsBuffering(true);
              (window as HeroRuntimeWindow).__MAR_HERO_PRELOAD__ = {
                status: 'loading',
                variant: 'desktop',
                source: HERO_MEDIA.desktop.src,
              };
            }}
            onLoadedData={(event) => {
              const video = event.currentTarget;
              video.playbackRate = DESKTOP_PLAYBACK_RATE;
              markMediaReady();
              syncPresentation();
            }}
            onCanPlay={markMediaReady}
            onPlay={(event) => {
              if (event.currentTarget.dataset.heroPriming === 'true') return;
              if (event.currentTarget.readyState < 3) setIsBuffering(true);
              playStartsRef.current += 1;
              startUiLoop();
            }}
            onPause={(event) => {
              if (event.currentTarget.dataset.heroPriming === 'true') return;
              setIsBuffering(false);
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
              if (event.currentTarget.dataset.heroIntent === 'true') setIsBuffering(true);
            }}
            onPlaying={(event) => {
              if (tourCompletedRef.current || event.currentTarget.dataset.heroPriming === 'true') return;
              setIsVideoReady(true);
              setIsBuffering(false);
            }}
            onStalled={() => {
              stalledEventsRef.current += 1;
            }}
            onEnded={() => completeTour(false)}
            onError={() => {
              if (tourCompletedRef.current) return;
              (window as HeroRuntimeWindow).__MAR_HERO_PRELOAD__ = {
                status: 'error',
                variant: 'desktop',
                source: HERO_MEDIA.desktop.src,
                error: 'Unable to play the cinematic tour',
              };
              setVideoFailed(true);
              completeTour(false);
            }}
          />
        )}

        <div
          data-pf-overlap-ok="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(6,13,26,0.48)_0%,rgba(6,13,26,0.06)_45%,rgba(6,13,26,0.46)_100%)]"
          aria-hidden="true"
        />

        {isBuffering && !shouldReduceMotion && !videoFailed && !isStoryCompleted && (
          <div className="absolute left-1/2 -translate-x-1/2 top-24 z-30 min-w-44 rounded-full border border-[#C98A42]/35 bg-[#111315]/90 px-4 py-2 text-xs text-white backdrop-blur-md font-cairo shadow-lg">
            <div className="flex items-center gap-2">
              <span className="size-2 rounded-full bg-[#C98A42]" aria-hidden="true" />
              <span role="status">جارٍ تحميل الجولة السينمائية…</span>
            </div>
          </div>
        )}

        {videoFailed && (
          <div className="absolute left-1/2 -translate-x-1/2 top-24 z-30 rounded-full border border-white/20 bg-[#111315]/90 px-4 py-2 text-xs text-white/90 backdrop-blur-md font-cairo">
            تعذّر تشغيل الجولة على هذا الجهاز
          </div>
        )}

        <div
          data-pf-overlap-ok="true"
          className="pointer-events-none absolute inset-y-0 right-10 lg:right-14 xl:right-20 z-20 flex items-end pb-14 lg:pb-16"
        >
          <AnimatePresence mode="wait" initial={false}>
            {displayedStop && displayedStop.desktopSide === 'right' && !isStoryCompleted && (
              <motion.article
                key={displayedStop.id}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8, scale: 0.985 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-auto w-full max-w-[24rem] rounded-2xl border border-white/20 hover:border-[#C98A42]/50 bg-black/48 px-4 py-3 text-right text-white shadow-[0_14px_32px_rgba(0,0,0,0.38)] backdrop-blur-md relative overflow-hidden transition-colors duration-200"
              >
                <StoryCardBody stop={displayedStop} shouldReduceMotion={shouldReduceMotion} openInquiry={openInquiry} />
              </motion.article>
            )}
          </AnimatePresence>
        </div>

        <div
          data-pf-overlap-ok="true"
          className="pointer-events-none absolute inset-y-0 left-10 lg:left-14 xl:left-20 z-20 flex items-end pb-14 lg:pb-16"
        >
          <AnimatePresence mode="wait" initial={false}>
            {displayedStop && displayedStop.desktopSide === 'left' && !isStoryCompleted && (
              <motion.article
                key={displayedStop.id}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8, scale: 0.985 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-auto w-full max-w-[24rem] rounded-2xl border border-white/20 hover:border-[#C98A42]/50 bg-black/48 px-4 py-3 text-right text-white shadow-[0_14px_32px_rgba(0,0,0,0.38)] backdrop-blur-md relative overflow-hidden transition-colors duration-200"
              >
                <StoryCardBody stop={displayedStop} shouldReduceMotion={shouldReduceMotion} openInquiry={openInquiry} />
              </motion.article>
            )}
          </AnimatePresence>
        </div>

        {searchBar && (
          <div
            aria-hidden={!(shouldReduceMotion || isStoryCompleted)}
            className={`absolute inset-x-0 z-[60] flex justify-center px-3 transition-[opacity,transform,visibility] duration-500 ease-out bottom-10 lg:bottom-12 ${
              shouldReduceMotion || isStoryCompleted
                ? 'visible opacity-100 translate-y-0 pointer-events-auto'
                : 'invisible opacity-0 translate-y-5 pointer-events-none'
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
              className="h-full origin-right scale-x-0 bg-gradient-to-l from-[#B87B36] via-[#C98A42] to-[#DA9A4E] will-change-transform"
            />
          </div>
        )}
      </div>
    </section>
  );
}
