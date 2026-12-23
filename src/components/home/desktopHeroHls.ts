import type Hls from 'hls.js';

export const DESKTOP_HLS_PLAYLIST = '/media/hero/desktop-hls-abr-static-v1/master.m3u8';

export function createDesktopHeroHls(
  video: HTMLVideoElement,
  finished: () => boolean,
  failed: () => void,
  playbackRate: number,
) {
  let hls: Hls | null = null;
  let disposed = false;
  let mode: 'idle' | 'hls' | 'native' | 'failed' = 'idle';
  let pending: Promise<boolean> | undefined;
  let resolvePending: ((ready: boolean) => void) | undefined;
  let warmupTimer: number | undefined;
  const poster = video.closest('#mar-story')?.querySelector<HTMLImageElement>('picture img');

  const inactive = () => disposed || finished() || !video.isConnected;
  const resolve = (ready: boolean) => {
    resolvePending?.(ready);
    resolvePending = undefined;
  };

  function fail() {
    if (inactive() || mode === 'failed') return;
    mode = 'failed';
    video.dataset.heroTransport = 'hls-error';
    hls?.destroy();
    hls = null;
    resolve(false);
    failed();
  }

  // If MSE fails, the only alternate transport is native HLS using the SAME
  // adaptive playlist. Under no circumstances request the original desktop MP4.
  function nativeHls() {
    if (inactive() || mode === 'native' || mode === 'failed' ||
        !video.canPlayType('application/vnd.apple.mpegurl')) return false;
    const position = video.currentTime || 0;
    const resume = !video.paused && video.dataset.heroIntent === 'true';
    mode = 'native';
    video.dataset.heroTransport = 'hls-native';
    delete video.dataset.heroBandwidth;
    hls?.destroy();
    hls = null;
    video.preload = 'auto';
    video.defaultPlaybackRate = playbackRate;
    video.playbackRate = playbackRate;
    video.src = DESKTOP_HLS_PLAYLIST;
    if (position > 0.05 || resume) {
      video.addEventListener('loadedmetadata', () => {
        if (inactive() || mode !== 'native') return;
        if (position > 0.05) video.currentTime = Math.min(position, video.duration || position);
        if (resume) void video.play().catch(() => {});
      }, { once: true });
    }
    resolve(true);
    return true;
  }

  function recover() {
    if (inactive()) return true;
    if (!nativeHls()) fail();
    return true;
  }

  function prepare(): Promise<boolean> {
    if (pending) return pending;
    if (inactive()) return Promise.resolve(false);
    pending = new Promise<boolean>((done) => { resolvePending = done; });
    video.preload = 'auto';
    video.defaultPlaybackRate = playbackRate;
    video.playbackRate = playbackRate;
    video.dataset.heroTransport = 'hls-loading';

    // No time-based fallback: slow visitors may need longer to load the player.
    // The light browser build excludes unused streaming/DRM features.
    void import('hls.js/light').then(({ default: HlsPlayer }) => {
      if (inactive()) { resolve(false); return; }
      if (!HlsPlayer.isSupported()) { recover(); return; }
      mode = 'hls';
      video.dataset.heroTransport = 'hls';
      const player = new HlsPlayer({
        startLevel: 0,
        testBandwidth: false,
        abrEwmaDefaultEstimate: 160_000,
        abrEwmaDefaultEstimateMax: 10_000_000,
        abrBandWidthFactor: 0.75,
        abrBandWidthUpFactor: 0.65,
        maxBufferLength: 10,
        maxMaxBufferLength: 12,
        maxBufferSize: 12 * 1024 * 1024,
        backBufferLength: 6,
        startFragPrefetch: true,
        enableWorker: false,
      });
      hls = player;
      player.on(HlsPlayer.Events.MEDIA_ATTACHED, () => {
        if (inactive() || mode !== 'hls') return;
        hls?.loadSource(DESKTOP_HLS_PLAYLIST);
        resolve(true);
      });
      player.on(HlsPlayer.Events.FRAG_LOADED, () => {
        if (mode === 'hls' && hls) video.dataset.heroBandwidth = String(Math.round(hls.bandwidthEstimate / 1000));
      });
      player.on(HlsPlayer.Events.LEVEL_SWITCHED, (_event, data) => {
        const level = hls?.levels[data.level];
        if (level) video.dataset.heroLevel = String(level.width);
      });
      player.on(HlsPlayer.Events.ERROR, (_event, data) => {
        if (data.fatal) recover();
      });
      player.attachMedia(video);
    }).catch(() => recover());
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

  // Report actual fragment transfer progress when the browser exposes the
  // total bytes. Native HLS/unknown Content-Length has no byte percentage;
  // use the observed playable buffer instead, never a timer-based fake.
  function readProgress(): number | null {
    if (video.readyState >= 3) return 100;
    if (mode === 'hls' && hls) {
      const stats = hls.inFlightFragments.main.frag?.stats;
      if (stats && stats.total > 0 && Number.isFinite(stats.loaded)) {
        return Math.max(0, Math.min(100, Math.floor((stats.loaded / stats.total) * 100)));
      }
    }
    const position = video.currentTime;
    for (let i = 0; i < video.buffered.length; i++) {
      if (video.buffered.start(i) <= position + 0.05 && video.buffered.end(i) >= position) {
        // A segment lasts roughly 2s. The bar represents readiness, not
        // total-tour bytes, when native HLS does not expose download stats.
        return Math.max(0, Math.min(99, Math.floor((video.buffered.end(i) - position) / 2 * 100)));
      }
    }
    return null;
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    window.clearTimeout(warmupTimer);
    poster?.removeEventListener('load', afterPoster);
    poster?.removeEventListener('error', afterPoster);
    resolve(false);
    hls?.destroy();
    hls = null;
  }
  return { prepare, recover, readProgress, dispose };
}

export type DesktopHeroHlsTransport = ReturnType<typeof createDesktopHeroHls>;
