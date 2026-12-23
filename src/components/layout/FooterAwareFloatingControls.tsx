'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';

// One observer for all floating controls, preserving their own internal state.
export default function FooterAwareFloatingControls({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [footerVisible, setFooterVisible] = useState(false);

  useEffect(() => {
    const footer = document.getElementById('mar-site-footer');
    if (!footer) { setFooterVisible(false); return; }
    const sync = () => {
      const { top, bottom } = footer.getBoundingClientRect();
      setFooterVisible(top < window.innerHeight && bottom > 0);
    };
    sync();
    const observer = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(([entry]) => setFooterVisible(entry.isIntersecting), { threshold: 0 })
      : null;
    observer?.observe(footer);
    if (!observer) {
      window.addEventListener('scroll', sync, { passive: true });
      window.addEventListener('resize', sync);
    }
    window.addEventListener('pageshow', sync);
    return () => {
      observer?.disconnect();
      if (!observer) {
        window.removeEventListener('scroll', sync);
        window.removeEventListener('resize', sync);
      }
      window.removeEventListener('pageshow', sync);
    };
  }, [pathname]);

  return (
    <div data-mar-floating-controls="" style={{ display: footerVisible ? 'none' : 'contents' }}>
      {children}
    </div>
  );
}
