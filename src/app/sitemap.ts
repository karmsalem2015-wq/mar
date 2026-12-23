import type { MetadataRoute } from 'next';
import { USE_DATABASE } from '@/config/brand';
import { PROJECTS, PROPERTIES } from '@/lib/mockData';
import { getSupabasePublicClient } from '@/lib/supabase/server';
import { SITE_URL } from '@/lib/seo';

export const revalidate = 3600;

interface SitemapRecordRow {
  slug: string | null;
  updated_at?: string | null;
  created_at?: string | null;
}

const DEFAULT_FALLBACK_DATE = new Date('2026-01-15T00:00:00.000Z');
const LEGAL_STATIC_DATE = new Date('2026-01-10T00:00:00.000Z');

const STATIC_PUBLIC_ROUTES: readonly {
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
  priority: number;
  isLegal?: boolean;
}[] = [
  { path: '/', changeFrequency: 'daily', priority: 1 },
  { path: '/projects', changeFrequency: 'daily', priority: 0.9 },
  { path: '/properties', changeFrequency: 'daily', priority: 0.9 },
  { path: '/compare', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/about', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/contact', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/privacy', changeFrequency: 'yearly', priority: 0.3, isLegal: true },
  { path: '/terms', changeFrequency: 'yearly', priority: 0.3, isLegal: true },
  { path: '/disclaimer', changeFrequency: 'yearly', priority: 0.3, isLegal: true },
];

function parseDateOrNull(value?: string | null): Date | null {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function buildUrl(path: string): string {
  return new URL(path, SITE_URL).toString();
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let projectRows: SitemapRecordRow[] = [];
  let propertyRows: SitemapRecordRow[] = [];

  if (!USE_DATABASE) {
    projectRows = PROJECTS.map((p) => ({ slug: p.slug }));
    propertyRows = PROPERTIES.map((u) => ({
      slug: u.slug,
      created_at: u.publishedAt || null,
    }));
  } else if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    try {
      const supabase = getSupabasePublicClient() as any;
      const [projectsRes, propertiesRes] = await Promise.all([
        supabase
          .from('projects')
          .select('slug, updated_at, created_at')
          .eq('published', true)
          .order('updated_at', { ascending: false }),
        supabase
          .from('properties')
          .select('slug, updated_at, created_at')
          .eq('published', true)
          .order('updated_at', { ascending: false }),
      ]);

      if (!projectsRes.error && Array.isArray(projectsRes.data)) {
        projectRows = projectsRes.data as SitemapRecordRow[];
      }
      if (!propertiesRes.error && Array.isArray(propertiesRes.data)) {
        propertyRows = propertiesRes.data as SitemapRecordRow[];
      }
    } catch (error) {
      console.warn('Sitemap dynamic query failed, returning static routes:', error);
    }
  }

  let latestDynamicDate = DEFAULT_FALLBACK_DATE;
  for (const row of [...projectRows, ...propertyRows]) {
    const dt = parseDateOrNull(row.updated_at || row.created_at);
    if (dt && dt.getTime() > latestDynamicDate.getTime()) {
      latestDynamicDate = dt;
    }
  }

  const entries: MetadataRoute.Sitemap = [];
  const seen = new Set<string>();

  const pushEntry = (entry: MetadataRoute.Sitemap[number]) => {
    if (!entry.url || seen.has(entry.url)) return;
    seen.add(entry.url);
    entries.push(entry);
  };

  for (const route of STATIC_PUBLIC_ROUTES) {
    pushEntry({
      url: buildUrl(route.path),
      lastModified: route.isLegal ? LEGAL_STATIC_DATE : latestDynamicDate,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    });
  }

  for (const project of projectRows) {
    const slug = project.slug?.trim();
    if (!slug) continue;
    const lastModified =
      parseDateOrNull(project.updated_at || project.created_at) ?? DEFAULT_FALLBACK_DATE;
    pushEntry({
      url: buildUrl(`/projects/${encodeURIComponent(slug)}`),
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.8,
    });
  }

  for (const property of propertyRows) {
    const slug = property.slug?.trim();
    if (!slug) continue;
    const lastModified =
      parseDateOrNull(property.updated_at || property.created_at) ?? DEFAULT_FALLBACK_DATE;
    pushEntry({
      url: buildUrl(`/property/${encodeURIComponent(slug)}`),
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.8,
    });
  }

  return entries;
}
