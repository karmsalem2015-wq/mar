import React from 'react';
import type { Metadata } from 'next';
import type { Property } from '@/lib/mockData';
import { getPublicPropertiesList } from '@/app/actions/properties';
import { normalizeProperty } from '@/lib/normalizers';
import { buildItemListJsonLd, buildPageMetadata, serializeJsonLd } from '@/lib/seo';
import PropertiesClient from './PropertiesClient';

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const rawProperties = await getPublicPropertiesList();
  const properties: Property[] = (rawProperties || []).map(normalizeProperty);
  const description =
    properties.length > 0
      ? `تصفح ${properties.length} من الوحدات السكنية الفاخرة المتاحة للبيع من شقق وفلل وملاحق روف في أرقى أحياء جدة والرياض بتشطيبات معتمدة.`
      : 'تصفح مجموعتنا من الوحدات السكنية الفاخرة من شقق وفلل وملاحق روف في أرقى أحياء جدة والرياض بمواقع استراتيجية وتشطيبات معتمدة.';

  return buildPageMetadata({
    title: 'استكشف الوحدات السكنية الفاخرة',
    description,
    path: '/properties',
    image:
      properties[0]?.media.thumbnail ||
      properties[0]?.media.images?.[0] ||
      '/hero-bg-luxury.webp',
  });
}

export default async function PropertiesPage() {
  const rawProperties = await getPublicPropertiesList();
  const initialProperties: Property[] = (rawProperties || []).map(normalizeProperty);

  const itemListJsonLd =
    initialProperties.length > 0
      ? buildItemListJsonLd(
          'الوحدات السكنية المتاحة لدى مار العقارية',
          '/properties',
          initialProperties.map((property) => ({
            name: property.title,
            path: `/property/${encodeURIComponent(property.slug)}`,
            image: property.media.thumbnail || property.media.images?.[0] || '/properties/apartment.webp',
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
      <PropertiesClient initialProperties={initialProperties} />
    </>
  );
}
