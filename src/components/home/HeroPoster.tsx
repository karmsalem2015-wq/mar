import { getImageProps } from 'next/image';
import { HERO_MEDIA } from './heroStory';

// Use the same art direction in the server shell and the hydrated tour.
// Touch-first devices keep the portrait source even when held sideways.
export const DESKTOP_MEDIA_QUERY = '(min-width: 768px) and (orientation: landscape) and (pointer: fine)';

export default function HeroPoster() {
  const { props } = getImageProps({
    src: HERO_MEDIA.mobile.poster,
    alt: 'جولة سينمائية داخل مشاريع مار العقارية',
    width: 1080,
    height: 1920,
    unoptimized: true,
    loading: 'eager',
    fetchPriority: 'high',
    className: 'absolute inset-0 size-full object-cover landscape:object-contain landscape:md:[@media(pointer:fine)]:object-cover',
  });

  return (
    <picture>
      <source media={DESKTOP_MEDIA_QUERY} type="image/avif" srcSet="/media/hero/mar-hero-desktop-poster-1280.avif" />
      <source media={DESKTOP_MEDIA_QUERY} type="image/webp" srcSet="/media/hero/mar-hero-desktop-poster-1280.webp" />
      <source media={DESKTOP_MEDIA_QUERY} srcSet={HERO_MEDIA.desktop.poster} />
      <source type="image/avif" srcSet="/media/hero/mar-hero-mobile-poster-900.avif" />
      <source type="image/webp" srcSet="/media/hero/mar-hero-mobile-poster-720.webp" />
      {/* next/image getImageProps provides the image fallback for art direction. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img {...props} data-pf-overlap-ok="true" />
    </picture>
  );
}
