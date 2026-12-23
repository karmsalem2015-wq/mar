import type Hls from 'hls.js';

const PLAYLIST = '/media/hero/mobile-hls-abr-v1/master.m3u8';

export function createMobileHeroHls(
  video: HTMLVideoElement,
  original: string,
  finished: () => boolean,
) {
  let hls: Hls | null = null;
  let disposed = false;
  let mode: 'idle' | 'hls' | 'native' | 'mp4' = 'idle';
  let pending: Promise<void> | undefined;
  let resolvePending: (() => void) | undefined;
  let setupTimeout: number | undefined;
  let warmupTimer: number | undefined;
  const poster = video.closest('#mar-story')?.querySelector<HTMLImageElement>('picture img');

  const inactive = () => disposed || finished() || !video.isConnected;
  const resolve = () => {
    window.clearTimeout(setupTimeout);
    resolvePending?.();
    resolvePending = undefined;
  };

  function fallback() {
    if (inactive() || mode === 'mp4') return false;
    const position = video.currentTime || 0;
    const shouldResume = !video.paused && video.dataset.heroIntent === 'true';
    mode = 'mp4';
    video.dataset.heroTransport = 'mp4';
    hls?.destroy();
    hls = null;
    video.preload = 'auto';
    video.src = original;
    if (position > 0.05 || shouldResume) {
      video.addEventListener('loadedmetadata', () => {
        if (inactive() || mode !== 'mp4') return;
        if (position > 0.05) video.currentTime = Math.min(position, video.duration || position);
        if (shouldResume) void video.play().catch(() => {});
      }, { once: true });
    }
    resolve();
    return true;
  }

  function prepare(): Promise<void> {
    if (pending) return pending;
    if (inactive()) return Promise.resolve();
    pending = new Promise<void>((done) => { resolvePending = done; });
    video.preload = 'auto';
    // Prefer MSE where supported for explicit, conservative bandwidth probing.
    // Safari without MSE uses native adaptive HLS with the same master playlist.
    const nativeHls = () => {
      if (!video.canPlayType('application/vnd.apple.mpegurl')) return false;
      mode = 'native';
      video.dataset.heroTransport = 'hls-native';
      video.src = PLAYLIST;
      resolve();
      return true;
    };

    setupTimeout = window.setTimeout(() => fallback(), 8000);
    void import('hls.js').then(({ default: HlsPlayer }) => {
      if (inactive() || mode === 'mp4') { resolve(); return; }
      if (!HlsPlayer.isSupported()) { if (!nativeHls()) fallback(); return; }
      mode = 'hls';
      video.dataset.heroTransport = 'hls';
      hls = new HlsPlayer({
        // Keep pre-buffering bounded; fetch complete fragments in order.
        startLevel: -1,
        abrEwmaDefaultEstimate: 160_000,
        abrEwmaDefaultEstimateMax: 10_000_000,
        abrBandWidthFactor: 0.75,
        abrBandWidthUpFactor: 0.65,
        maxBufferLength: 10,
        maxMaxBufferLength: 12,
        maxBufferSize: 8 * 1024 * 1024,
        backBufferLength: 6,
        startFragPrefetch: true,
        // The existing CSP has no blob worker permission. fMP4 is already
        // remuxed at build time, so avoid a worker policy change.
        enableWorker: false,
      });
      hls.on(HlsPlayer.Events.MEDIA_ATTACHED, () => {
        if (inactive() || mode !== 'hls') return;
        hls?.loadSource(PLAYLIST);
        resolve();
      });
      hls.on(HlsPlayer.Events.ERROR, (_event, data) => {
        if (data.fatal) fallback();
      });
      hls.attachMedia(video);
    }).catch(() => { if (!nativeHls()) fallback(); });
    return pending;
  }

  const afterPoster = () => {
    if (inactive() || warmupTimer !== undefined) return;
    warmupTimer = window.setTimeout(() => { void prepare(); }, 250);
  };
  if (!poster || poster.complete) afterPoster();
  else {
    poster.addEventListener('load', afterPoster, { once: true });
    poster.addEventListener('error', afterPoster, { once: true });
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    window.clearTimeout(warmupTimer);
    poster?.removeEventListener('load', afterPoster);
    poster?.removeEventListener('error', afterPoster);
    resolve();
    hls?.destroy();
    hls = null;
  }

  return { prepare, fallback, dispose };
}
