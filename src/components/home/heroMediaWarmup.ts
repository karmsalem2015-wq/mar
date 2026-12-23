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
