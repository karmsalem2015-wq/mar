import React from 'react';
import type { Metadata } from 'next';
import type { Project } from '@/lib/mockData';
import { getPublicProjectsList } from '@/app/actions/properties';
import { normalizeProject } from '@/lib/normalizers';
import { buildItemListJsonLd, buildPageMetadata, serializeJsonLd } from '@/lib/seo';
import ProjectsClient from './ProjectsClient';

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const rawProjects = await getPublicProjectsList();
  const projects: Project[] = (rawProjects || []).map(normalizeProject);
  const description =
    projects.length > 0
      ? `تصفح ${projects.length} من مشاريعنا السكنية الفاخرة في جدة والرياض، مجتمعات عمرانية متكاملة بمواقع استراتيجية ومعايير هندسية معتمدة.`
      : 'استكشف مشاريعنا السكنية الفاخرة في جدة والرياض، مجتمعات عمرانية متكاملة بمواقع استراتيجية ومعايير بناء وجودة هندسية معتمدة.';

  return buildPageMetadata({
    title: 'استكشف مشاريعنا السكنية الفاخرة',
    description,
    path: '/projects',
    image: projects[0]?.media.hero || '/hero-bg-luxury.webp',
  });
}

export default async function ProjectsPage() {
  const rawProjects = await getPublicProjectsList();
  const initialProjects: Project[] = (rawProjects || []).map(normalizeProject);

  const itemListJsonLd =
    initialProjects.length > 0
      ? buildItemListJsonLd(
          'مشاريع مار العقارية',
          '/projects',
          initialProjects.map((project) => ({
            name: project.name,
            path: `/projects/${encodeURIComponent(project.slug)}`,
            image: project.media.hero || '/projects/mar-project-showcase.webp',
          })),
        )
      : null;

  return (
    <>
      {itemListJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(itemListJsonLd) }}
        />
      )}
      <ProjectsClient initialProjects={initialProjects} />
    </>
  );
}
