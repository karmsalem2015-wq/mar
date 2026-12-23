import React from 'react';
import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo';
import AboutClient from './AboutClient';

export const metadata: Metadata = buildPageMetadata({
  title: 'بناء الغد برؤية عمرانية رائدة',
  description:
    'تعرف على مسيرة شركة مار العقارية وخبرتها الممتدة لأكثر من 15 عاما في التطوير العقاري وبناء المجتمعات السكنية الفاخرة في المملكة.',
  path: '/about',
  image: '/hero-bg-luxury.webp',
});

export default function AboutPage() {
  return <AboutClient />;
}
