import React from 'react';
import HomePageClient from '@/components/home/HomePageClient';
import {
  getHomePropertyStats,
  getHomePropertiesPage,
  getHomeProjectsPreview,
} from '@/app/actions/properties';
import { normalizeProperty, normalizeProject } from '@/lib/normalizers';

export const revalidate = 60;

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
