// src/app/layout.tsx
import type { Metadata } from 'next';
import '@fontsource/almarai/700.css';
import '@fontsource/tajawal/400.css';
import '@fontsource/tajawal/700.css';
import '../styles/globals.css';
import { BRAND } from '@/config/brand';
import SmoothScrollProvider from '@/components/providers/SmoothScrollProvider';

export const metadata: Metadata = {
  metadataBase: new URL(BRAND.website),
  title: { 
    default: `${BRAND.nameAr} | ${BRAND.promiseAr}`,
    template: `%s | ${BRAND.nameAr}`,
  },
  description: BRAND.storyAr,
  icons: {
    icon: '/icon.png',
    apple: '/icon.png',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="ar"
      dir="rtl"
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var p=window.location.pathname;if(p.indexOf('/mar-cp')===0){var t=localStorage.getItem('mar-admin-theme')||'dark';document.documentElement.setAttribute('data-theme',t);}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="bg-white font-tajawal text-brand-black antialiased">
        <SmoothScrollProvider>
          {children}
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
