// Wait for the poster before asking the native media engine for metadata.
// This lets the browser reuse its initial byte ranges when play() is requested;
// preload="metadata" is a browser hint, not a fixed byte limit.
export function warmHeroMedia(
  video: HTMLVideoElement,
  source: string,
  isFinished: () => boolean,
) {
  const poster = video.closest('#mar-story')?.querySelector<HTMLImageElement>('picture img');
  let timer: number | undefined;
  let disposed = false;
  const prepare = () => {
    if (disposed || timer !== undefined) return;
    timer = window.setTimeout(() => {
      if (disposed || isFinished() || !video.isConnected || video.getAttribute('src')) return;
      video.preload = 'metadata';
      video.src = source;
    }, 250);
  };

  if (!poster || poster.complete) prepare();
  else {
    poster.addEventListener('load', prepare, { once: true });
    poster.addEventListener('error', prepare, { once: true });
  }

  return () => {
    disposed = true;
    if (timer !== undefined) window.clearTimeout(timer);
    poster?.removeEventListener('load', prepare);
    poster?.removeEventListener('error', prepare);
  };
}

const INITIAL_BUFFER_SECONDS = 6;
const MAX_INITIAL_WAIT_MS = 15_000;
const pendingBuffer = new WeakMap<HTMLVideoElement, () => void>();

export function cancelInitialHeroBuffer(video: HTMLVideoElement) {
  pendingBuffer.get(video)?.();
}

function bufferedAhead(video: HTMLVideoElement) {
  const now = video.currentTime;
  for (let i = 0; i < video.buffered.length; i++) {
    if (video.buffered.start(i) <= now + 0.05 && video.buffered.end(i) >= now) {
      return video.buffered.end(i) - now;
    }
  }
  return 0;
}

// Gate only the first visible start. A muted native play request primes the
// decoder and prompts browsers that ignore a preload upgrade to keep fetching.
// Pause at the first decoded frame, keep the poster visible, then resume when
// the buffered target is reached. No source reset or second download required.
export function waitForInitialHeroBuffer(
  video: HTMLVideoElement,
  cancelled: () => boolean,
): Promise<boolean> {
  cancelInitialHeroBuffer(video);
  if (cancelled()) return Promise.resolve(false);
  const enough = () => {
    const target = Number.isFinite(video.duration)
      ? Math.min(INITIAL_BUFFER_SECONDS, Math.max(video.duration - video.currentTime, 0))
      : INITIAL_BUFFER_SECONDS;
    return video.readyState >= 2 && bufferedAhead(video) >= target;
  };
  if (video.currentTime > 0.05 || enough()) return Promise.resolve(true);

  const startedAt = performance.now();
  video.dataset.heroPriming = 'true';
  return new Promise((resolve) => {
    let finished = false;
    const pauseAtFirstFrame = () => video.pause();
    video.addEventListener('playing', pauseAtFirstFrame, { once: true });
    const interval = window.setInterval(check, 100);
    const cancel = () => finish(false);
    pendingBuffer.set(video, cancel);

    function finish(ready: boolean) {
      if (finished) return;
      finished = true;
      window.clearInterval(interval);
      video.removeEventListener('playing', pauseAtFirstFrame);
      if (!video.paused) video.pause();
      delete video.dataset.heroPriming;
      pendingBuffer.delete(video);
      resolve(ready);
    }
    function check() {
      if (cancelled() || !video.isConnected || video.error) finish(false);
      else if (enough() || performance.now() - startedAt >= MAX_INITIAL_WAIT_MS) finish(true);
    }

    // Make the priming request in the visitor's original gesture. Browsers
    // that block it can still fetch via preload; bounded timeout is the fallback.
    void video.play().catch(() => {});
    check();
  });
}
