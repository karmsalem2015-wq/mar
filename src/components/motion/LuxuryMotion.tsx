'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';

export const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Viewport contract that waits until the element has entered ~18% into the visible viewport
 * from the bottom edge, ensuring every reveal plays clearly in front of the user's eyes
 * instead of firing off-screen before the user scrolls into the section.
 */
export const LUXURY_VIEWPORT = {
  once: true,
  amount: 'some',
  margin: '0px 0px -15% 0px',
} as const;

/**
 * Whisper-thin architectural scroll progress hairline pinned to the top edge (RTL right-to-left).
 * Purely GPU transform (scaleX) via Framer Motion MotionValue — zero React re-renders during scroll.
 */
export function ScrollProgressBar() {
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  if (shouldReduceMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 inset-x-0 h-[2px] z-[60] pointer-events-none origin-right bg-gradient-to-l from-[#B87B36] via-[#DA9A4E] to-[#C98A42]"
      style={{ scaleX }}
    />
  );
}

/**
 * Subtle eyebrow pill micro-reveal (gentle lift + crisp scale settle).
 */
export function RevealEyebrow({
  children,
  className = '',
  delay = 0,
  immediate = false,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  immediate?: boolean;
}) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.96 }}
      {...(immediate
        ? { animate: { opacity: 1, y: 0, scale: 1 } }
        : { whileInView: { opacity: 1, y: 0, scale: 1 }, viewport: LUXURY_VIEWPORT })}
      transition={{ duration: 0.48, delay, ease: LUXURY_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Architectural masked curtain reveal for Arabic headings.
 * Observes the un-transformed outer container via Framer Motion variants so IntersectionObserver
 * ALWAYS measures true layout bounds (never clipped by the inner overflow-hidden mask or y-offset).
 */
export function RevealTitle({
  children,
  className = '',
  maskClassName = '',
  delay = 0.06,
  immediate = false,
  accentLine = 'none',
}: {
  children: React.ReactNode;
  className?: string;
  maskClassName?: string;
  delay?: number;
  immediate?: boolean;
  accentLine?: 'none' | 'center' | 'start';
}) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return (
      <div className={className}>
        {children}
        {accentLine !== 'none' && (
          <span
            aria-hidden="true"
            className={`mt-3 block h-[2px] w-12 rounded-full bg-gradient-to-l from-[#B87B36] via-[#DA9A4E] to-transparent ${
              accentLine === 'center' ? 'mx-auto bg-gradient-to-r from-transparent via-[#C98A42] to-transparent w-16' : ''
            }`}
          />
        )}
      </div>
    );
  }

  const containerMotionProps = immediate
    ? { initial: 'hidden' as const, animate: 'visible' as const }
    : { initial: 'hidden' as const, whileInView: 'visible' as const, viewport: LUXURY_VIEWPORT };

  return (
    <motion.div {...containerMotionProps} className={className}>
      <div className={`overflow-hidden py-1 -my-1 ${maskClassName}`}>
        <motion.div
          variants={{
            hidden: { y: '100%', opacity: 0.001 },
            visible: {
              y: '0%',
              opacity: 1,
              transition: { duration: 0.72, delay, ease: LUXURY_EASE },
            },
          }}
        >
          {children}
        </motion.div>
      </div>
      {accentLine !== 'none' && (
        <motion.span
          aria-hidden="true"
          variants={{
            hidden: { scaleX: 0, opacity: 0 },
            visible: {
              scaleX: 1,
              opacity: 1,
              transition: { duration: 0.74, delay: delay + 0.16, ease: LUXURY_EASE },
            },
          }}
          className={`mt-3 block h-[2px] rounded-full ${
            accentLine === 'center'
              ? 'mx-auto w-16 origin-center bg-gradient-to-r from-transparent via-[#C98A42]/85 to-transparent'
              : 'w-12 origin-right bg-gradient-to-l from-[#C98A42] to-[#DA9A4E]/30'
          }`}
        />
      )}
    </motion.div>
  );
}

/**
 * Calm delayed body/lead reveal creating a 3-beat cadence (Eyebrow -> Masked Title -> Soft Text).
 */
export function RevealText({
  children,
  className = '',
  delay = 0.16,
  immediate = false,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  immediate?: boolean;
}) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      {...(immediate
        ? { animate: { opacity: 1, y: 0 } }
        : { whileInView: { opacity: 1, y: 0 }, viewport: LUXURY_VIEWPORT })}
      transition={{ duration: 0.62, delay, ease: LUXURY_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Refined GPU-only entrance for luxury cards (gentle rise + subtle scale settle, capped stagger).
 */
export function RevealCard({
  children,
  className = '',
  index = 0,
  delay,
}: {
  children: React.ReactNode;
  className?: string;
  index?: number;
  delay?: number;
}) {
  const shouldReduceMotion = useReducedMotion();
  const computedDelay = delay ?? Math.min(index * 0.075, 0.28);

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={LUXURY_VIEWPORT}
      transition={{ duration: 0.62, delay: computedDelay, ease: LUXURY_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Smooth requestAnimationFrame cubic-out counter triggered once on viewport entry.
 */
export function SmoothNumber({
  value,
  duration = 950,
  className = '',
}: {
  value: number;
  duration?: number;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(value);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (shouldReduceMotion || value <= 0 || hasAnimatedRef.current) {
      setDisplay(value);
      return;
    }

    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setDisplay(value);
      return;
    }

    let rafId = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || hasAnimatedRef.current) return;
        hasAnimatedRef.current = true;
        observer.disconnect();

        const start = performance.now();
        const tick = (now: number) => {
          const progress = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          setDisplay(Math.round(eased * value));
          if (progress < 1) {
            rafId = requestAnimationFrame(tick);
          }
        };
        rafId = requestAnimationFrame(tick);
      },
      { rootMargin: '0px 0px -15% 0px', threshold: 0.1 },
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [value, duration, shouldReduceMotion]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {new Intl.NumberFormat('en-US').format(display)}
    </span>
  );
}
