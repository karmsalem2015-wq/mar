'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Building2, BriefcaseBusiness, Home, Info, Menu, Phone, X, ArrowDown } from 'lucide-react';
import BrandMark from '@/components/brand/BrandMark';
import { useInquiryStore } from '@/store/useInquiryStore';
import { hasDismissedTour, rememberTourDismissed, unlockHeroTour } from '@/components/home/heroTourSession';

const NAV_LINKS = [
  { href: '/', label: 'الرئيسية', icon: Home },
  { href: '/properties', label: 'العقارات', icon: Building2 },
  { href: '/projects', label: 'مشاريعنا', icon: BriefcaseBusiness },
  { href: '/about', label: 'عن مار', icon: Info },
  { href: '/contact', label: 'تواصل معنا', icon: Phone },
] as const;

export default function Navbar() {
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [isPastHero, setIsPastHero] = useState(false);
  const [isTourCompleted, setIsTourCompleted] = useState(false);
  const scrollRafRef = useRef<number | null>(null);
  const previousPathRef = useRef(pathname);
  const openInquiry = useInquiryStore((state) => state.open);

  const handleSkipTour = () => {
    rememberTourDismissed();
    // Unlock immediately, even if the hero is still hydrating.
    unlockHeroTour();
    window.dispatchEvent(new Event('mar:tour-skip'));
    setIsTourCompleted(true);
    window.dispatchEvent(new Event('mar:tour-complete'));
    window.dispatchEvent(
      new CustomEvent('mar:scroll-to', {
        detail: { target: '#content-start', immediate: true },
      }),
    );
  };

  const checkHeroExit = useCallback(() => {
    const contentStart = document.getElementById('content-start');
    if (contentStart) {
      const rect = contentStart.getBoundingClientRect();
      setIsPastHero(rect.top <= 80);
      return;
    }

    const marStory = document.getElementById('mar-story');
    if (marStory) {
      const rect = marStory.getBoundingClientRect();
      setIsPastHero(rect.bottom <= 80);
      return;
    }

    const firstSection =
      document.querySelector('main > section:first-of-type') ||
      document.querySelector('section:first-of-type');
    if (firstSection) {
      const rect = firstSection.getBoundingClientRect();
      setIsPastHero(rect.bottom <= 80);
      return;
    }

    setIsPastHero(window.scrollY > 400);
  }, []);

  useEffect(() => {
    checkHeroExit();
    const rafId = requestAnimationFrame(checkHeroExit);
    const timeoutId = setTimeout(checkHeroExit, 100);

    const handleScroll = () => {
      if (scrollRafRef.current !== null) return;
      scrollRafRef.current = requestAnimationFrame(() => {
        scrollRafRef.current = null;
        checkHeroExit();
      });
    };

    const handleTourComplete = () => setIsTourCompleted(true);
    const handleResize = () => {
      if (window.matchMedia('(min-width: 64rem)').matches) setShowMobileMenu(false);
      checkHeroExit();
    };
    window.addEventListener('mar:tour-complete', handleTourComplete);
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(rafId);
      if (scrollRafRef.current !== null) {
        cancelAnimationFrame(scrollRafRef.current);
        scrollRafRef.current = null;
      }
      clearTimeout(timeoutId);
      window.removeEventListener('mar:tour-complete', handleTourComplete);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
    };
  }, [checkHeroExit, pathname]);

  const isSinglePage =
    pathname.startsWith('/property/') ||
    (pathname.startsWith('/projects/') && pathname !== '/projects');
  const showDarkHeader = isPastHero || isSinglePage || showMobileMenu;
  const isHomeTour = pathname === '/' && !isPastHero && !isTourCompleted;

  useEffect(() => {
    setShowMobileMenu(false);
    if (previousPathRef.current === '/' && pathname !== '/') {
      rememberTourDismissed();
      unlockHeroTour();
    }
    previousPathRef.current = pathname;
    setIsTourCompleted(hasDismissedTour());
  }, [pathname]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-[65] w-full font-almarai transition-[background-color,border-color,box-shadow] duration-300 ${
        showMobileMenu
          ? 'border-b border-white/15 bg-black/95 shadow-[0_12px_40px_rgba(0,0,0,0.60)] backdrop-blur-xl'
          : showDarkHeader
            ? 'border-b border-white/15 bg-black/88 shadow-[0_12px_40px_rgba(0,0,0,0.40)] backdrop-blur-md'
            : 'border-b-transparent bg-gradient-to-b from-black/72 via-black/38 to-transparent shadow-none backdrop-blur-none pointer-events-auto'
      }`}
    >
      <div className="mar-header-bar w-full mx-auto max-w-[1680px] px-4 sm:px-6 lg:px-8 2xl:w-[76vw] 2xl:px-0 flex min-h-16 sm:min-h-20 py-2 flex-nowrap lg:flex-wrap items-center justify-between gap-x-2 gap-y-2 lg:gap-x-3">
        <BrandMark
          priority
          variant="white"
          size="md"
          withArabicText
          className={`shrink min-w-0 ${isHomeTour
            ? 'max-sm:[&_img]:h-9 max-sm:[&_span:first-child]:text-base'
            : 'max-[420px]:[&_img]:h-7'}`}
        />

        <nav
          className={`hidden items-center justify-center flex-wrap gap-1 rounded-2xl p-1 transition-[background-color,border-color] duration-200 lg:flex max-w-full ${
            showDarkHeader
              ? 'border border-white/15 bg-black/45 backdrop-blur-md shadow-[0_8px_32px_rgba(0,0,0,0.3)]'
              : 'border border-white/20 bg-black/32 backdrop-blur-md shadow-[0_8px_32px_rgba(0,0,0,0.25)]'
          }`}
          aria-label="التنقل الرئيسي"
        >
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href;
            const Icon = link.icon;

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? 'page' : undefined}
                className={`pf-control relative min-h-11 gap-2 rounded-xl px-[clamp(0.75rem,1.25vw,1.25rem)] text-[length:var(--pf-type-label)] font-semibold whitespace-nowrap transition-colors ${
                  isActive
                    ? 'text-[#F3C76B] font-bold'
                    : 'text-white/90 hover:text-white hover:bg-white/10'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="mar-active-navigation"
                    className="absolute inset-0 rounded-xl border border-[#E6B657]/45 bg-[#E6B657]/10 shadow-inner"
                    transition={shouldReduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                <Icon className="relative z-10 hidden xl:inline-block size-4 shrink-0" aria-hidden="true" />
                <span className={`relative z-10 whitespace-nowrap ${isActive ? "bg-[image:var(--grad-gold)] bg-clip-text text-transparent forced-colors:text-[CanvasText]" : ""}`}>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          {pathname === '/' && !isPastHero && !isTourCompleted && !showMobileMenu && (
            <button
              type="button"
              onClick={handleSkipTour}
              aria-label="تخطي الجولة"
              className="group pf-control h-10 min-h-10 [min-block-size:2.5rem] sm:h-[45px] sm:min-h-[45px] sm:[min-block-size:45px] py-0 px-2.5 sm:px-[clamp(0.75rem,1.25vw,1.125rem)] lg:w-[9.25rem] gap-1.5 sm:gap-2 text-[length:var(--pf-type-label)] leading-none font-bold text-white/95 hover:text-[#F3C76B] bg-[#111315]/78 hover:bg-[#111315]/95 border border-[#E6B657]/50 hover:border-[#F3C76B] rounded-full backdrop-blur-md transition-[transform,background-color,border-color,color,box-shadow] duration-250 shadow-[0_4px_16px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.12)] hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
            >
              <span>تخطي <span className="hidden sm:inline">الجولة</span></span>
              <span
                className="flex size-5 items-center justify-center rounded-full bg-[#E6B657]/10 border border-[#E6B657]/35 text-[#F3C76B] transition-transform duration-250 group-hover:translate-y-0.5 shrink-0"
                aria-hidden="true"
              >
                <ArrowDown className="size-3" strokeWidth={2.25} />
              </span>
            </button>
          )}

          <div className="hidden items-center lg:flex">
            <button
              type="button"
              className="btn-premium-gold pf-control h-[45px] min-h-[45px] py-0 px-[clamp(0.75rem,1.25vw,1.125rem)] lg:w-[9.25rem] text-[length:var(--pf-type-label)] leading-none font-bold cursor-pointer whitespace-nowrap"
              onClick={openInquiry}
            >
              احجز استشارتك
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowMobileMenu((isOpen) => !isOpen)}
            className={`flex ${isHomeTour ? 'size-10 sm:size-11' : 'size-11'} items-center justify-center rounded-xl border border-white/25 text-white bg-black/45 backdrop-blur-md hover:bg-black/60 transition-colors lg:hidden`}
            aria-label={showMobileMenu ? 'إغلاق القائمة' : 'فتح القائمة'}
            aria-expanded={showMobileMenu}
            aria-controls="mobile-navigation"
          >
            {showMobileMenu ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showMobileMenu && (
          <motion.nav
            id="mobile-navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
            className="w-full border-t border-white/15 bg-black/95 px-4 py-4 shadow-2xl backdrop-blur-xl lg:hidden overflow-hidden flex flex-col gap-2"
            aria-label="التنقل على الهاتف"
          >
            {NAV_LINKS.map((link) => {
              const isActive = pathname === link.href;
              const Icon = link.icon;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setShowMobileMenu(false)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex min-h-12 items-center gap-3 rounded-xl px-4 text-[length:var(--pf-type-label)] font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#E6B657]/10 font-bold text-[#F3C76B] border border-[#E6B657]/45'
                      : 'text-white/85 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {link.label}
                </Link>
              );
            })}

            <div className="pt-3 mt-1 border-t border-white/10">
              <button
                type="button"
                className="btn-premium-gold pf-control w-full min-h-12 text-[length:var(--pf-type-label)] font-bold flex items-center justify-center gap-2 cursor-pointer shadow-lg rounded-xl"
                onClick={() => {
                  setShowMobileMenu(false);
                  openInquiry();
                }}
              >
                احجز استشارتك
              </button>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
