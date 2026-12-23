import Image from 'next/image';
import Link from 'next/link';
import { BRAND } from '@/config/brand';

interface BrandMarkProps {
  compact?: boolean;
  priority?: boolean;
  className?: string;
  variant?: 'dark' | 'white' | 'footer';
  size?: 'sm' | 'md' | 'lg';
  withArabicText?: boolean;
  showSubtitle?: boolean;
  useIcon?: boolean;
  src?: string;
}

const HEADER_LOGO_SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-7 sm:h-9 w-auto',
  md: 'h-8 sm:h-10 xl:h-12 w-auto',
  lg: 'h-10 sm:h-13 md:h-15 w-auto',
};

const FOOTER_LOGO_SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-9 w-auto',
  md: 'h-11 sm:h-12 md:h-14 w-auto',
  lg: 'h-[60px] sm:h-[64px] md:h-[68px] w-auto',
};

const ICON_SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'size-8 sm:size-9',
  md: 'size-10 sm:size-11 md:size-12',
  lg: 'size-16 sm:size-20 md:size-24',
};

export default function BrandMark({
  compact = false,
  priority = false,
  className = '',
  variant = 'dark',
  size = 'md',
  withArabicText = false,
  showSubtitle = true,
  useIcon = false,
  src,
}: BrandMarkProps) {
  const isFooter = variant === 'footer';
  const rawLogoSrc =
    src ||
    (isFooter
      ? '/mar-logo-gold-tight.webp'
      : useIcon
        ? BRAND.icon || '/icon.png'
        : '/heder-logo.webp');

  const logoSrc =
    rawLogoSrc === '/heder-logo.png'
      ? '/heder-logo.webp'
      : rawLogoSrc === '/mar-logo-gold-tight.png'
        ? '/mar-logo-gold-tight.webp'
        : rawLogoSrc;

  const isWhite = variant === 'white' || variant === 'footer';
  const isSquareIcon = useIcon || logoSrc === BRAND.icon || logoSrc === '/icon.png';

  const sizeClasses = isSquareIcon
    ? ICON_SIZE_CLASSES[size]
    : isFooter
      ? FOOTER_LOGO_SIZE_CLASSES[size]
      : HEADER_LOGO_SIZE_CLASSES[size];

  const intrinsicWidth = isSquareIcon ? 192 : isFooter ? 164 : 246;
  const intrinsicHeight = isSquareIcon ? 192 : 300;
  const imageSizes = isSquareIcon ? '96px' : isFooter ? '64px' : '(max-width: 640px) 48px, 64px';

  return (
    <Link
      href="/"
      aria-label={`${BRAND.nameAr} — الرئيسية`}
      className={`group inline-flex min-h-11 items-center gap-2 sm:gap-3 transition-opacity duration-200 hover:opacity-95 ${className}`}
    >
      <div className="relative flex shrink-0 items-center">
        <Image
          src={logoSrc}
          alt={`${BRAND.nameAr} - ${BRAND.nameEn}`}
          width={intrinsicWidth}
          height={intrinsicHeight}
          sizes={imageSizes}
          className={`${sizeClasses} object-contain transition-transform duration-300 group-hover:scale-[1.03]`}
          priority={priority}
        />
      </div>

      {withArabicText && !compact && (
        <div
          className={`flex flex-col border-r pr-2 sm:pr-3 text-right justify-center select-none ${
            isWhite ? 'border-[#C98A42]/35' : 'border-gray-200'
          }`}
        >
          <span
            className={`font-heading text-[length:var(--pf-type-label)] sm:text-[length:var(--pf-type-body)] xl:text-[length:var(--pf-type-lead)] font-bold leading-tight whitespace-nowrap transition-colors duration-200 ${
              variant === 'white'
                ? 'bg-[image:var(--grad-gold)] bg-clip-text text-transparent forced-colors:text-[CanvasText]'
                : isWhite ? 'text-[#DA9A4E]' : 'text-brand-black'
            }`}
          >
            {BRAND.nameAr}
          </span>
          {showSubtitle && (
            <span
              className={`hidden xl:block font-cairo text-[length:var(--pf-type-label)] font-semibold leading-none mt-1 whitespace-nowrap transition-colors ${
                isWhite ? 'text-white/90' : 'text-[#945E24]'
              }`}
            >
              {BRAND.promiseAr}
            </span>
          )}
        </div>
      )}
    </Link>
  );
}
