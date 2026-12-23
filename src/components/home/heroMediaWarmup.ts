// Let the poster load first, then start native progressive loading.
// The user can begin playing at any time; do not impose a buffer threshold.
// The browser manages how much additional video to fetch before playback.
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
      video.preload = 'auto';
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
