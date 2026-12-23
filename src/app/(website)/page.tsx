import React from 'react';
import type { Metadata } from 'next';
import HomePageClient from '@/components/home/HomePageClient';
import {
  getHomePropertyStats,
  getHomePropertiesPage,
  getHomeProjectsPreview,
} from '@/app/actions/properties';
import { normalizeProperty, normalizeProject } from '@/lib/normalizers';
import { BRAND } from '@/config/brand';
import { buildPageMetadata } from '@/lib/seo';

export const revalidate = 60;

export const metadata: Metadata = buildPageMetadata({
  title: `${BRAND.nameAr} | ${BRAND.promiseAr}`,
  description:
    'شركة مار العقارية لتطوير وبناء المشاريع والوحدات السكنية الفاخرة في جدة والرياض وفق أعلى معايير الجودة والكود السعودي.',
  path: '/',
  absoluteTitle: true,
});

export default async function HomePage() {
  const [stats, rawProperties, rawProjects] = await Promise.all([
    getHomePropertyStats(),
    getHomePropertiesPage(0, 20),
    getHomeProjectsPreview(14),
  ]);

  const initialProperties = (rawProperties || []).map(normalizeProperty);
  const initialProjects = (rawProjects || []).map(normalizeProject);

  return (
    <HomePageClient
      initialProperties={initialProperties}
      initialProjects={initialProjects}
      totalPropertyCount={stats.total}
      cityPropertyCounts={stats.cityCounts}
    />
  );
}
