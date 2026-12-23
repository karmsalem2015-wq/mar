// src/app/(website)/compare/page.tsx
import React from 'react';
import type { Metadata } from 'next';
import { getPublicPropertiesList, getPublicProjectsList } from '@/app/actions/properties';
import { normalizeProperty, normalizeProject } from '@/lib/normalizers';
import { buildPageMetadata } from '@/lib/seo';
import CompareClient from '@/components/compare/CompareClient';
import { MAX_COMPARE_ITEMS } from '@/lib/compareUtils';
import type { CompareType } from '@/store/useCompareStore';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = buildPageMetadata({
  title: 'المقارنة الذكية للوحدات والمشاريع',
  description:
    'قارن بين الوحدات السكنية والمشاريع العقارية من شركة مار العقارية في السعر والمساحة والمواصفات والمرافق بوضوح تام.',
  path: '/compare',
  image: '/projects/mar-project-showcase.webp',
});

interface ComparePageProps {
  searchParams: Promise<{
    type?: string;
    items?: string;
    props?: string;
    projects?: string;
  }>;
}

function parseSlugList(raw?: string): { slugs: string[]; wasClamped: boolean } {
  if (!raw || !raw.trim()) return { slugs: [], wasClamped: false };
  const unique = Array.from(
    new Set(
      raw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    ),
  );
  return {
    slugs: unique.slice(0, MAX_COMPARE_ITEMS),
    wasClamped: unique.length > MAX_COMPARE_ITEMS,
  };
}

export default async function ComparePage({ searchParams }: ComparePageProps) {
  const [resolvedParams, rawProperties, rawProjects] = await Promise.all([
    searchParams,
    getPublicPropertiesList(),
    getPublicProjectsList(),
  ]);

  const allProperties = (rawProperties || []).map(normalizeProperty);
  const allProjects = (rawProjects || []).map(normalizeProject);

  const initialType: CompareType =
    resolvedParams.type === 'projects' ? 'projects' : 'properties';

  const parsedProps = parseSlugList(resolvedParams.props);
  const parsedProjects = parseSlugList(resolvedParams.projects);
  const parsedLegacy = parseSlugList(resolvedParams.items);

  let initialPropertySlugs = parsedProps.slugs;
  let initialProjectSlugs = parsedProjects.slugs;
  let initialClamped = parsedProps.wasClamped || parsedProjects.wasClamped;

  if (
    initialPropertySlugs.length === 0 &&
    initialProjectSlugs.length === 0 &&
    parsedLegacy.slugs.length > 0
  ) {
    if (initialType === 'projects') {
      initialProjectSlugs = parsedLegacy.slugs;
    } else {
      initialPropertySlugs = parsedLegacy.slugs;
    }
    initialClamped = initialClamped || parsedLegacy.wasClamped;
  }

  const hasUrlItems =
    typeof resolvedParams.props === 'string' ||
    typeof resolvedParams.projects === 'string' ||
    (typeof resolvedParams.items === 'string' && resolvedParams.items.trim().length > 0);

  return (
    <CompareClient
      allProperties={allProperties}
      allProjects={allProjects}
      initialType={initialType}
      initialPropertySlugs={initialPropertySlugs}
      initialProjectSlugs={initialProjectSlugs}
      hasUrlItems={hasUrlItems}
      initialClamped={initialClamped}
    />
  );
}
