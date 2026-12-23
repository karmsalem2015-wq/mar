import React from 'react';
import type { Metadata } from 'next';
import { getSiteSettings } from '@/app/actions/settings';
import { buildPageMetadata } from '@/lib/seo';
import ContactClient from './ContactClient';

export const revalidate = 60;

export const metadata: Metadata = buildPageMetadata({
  title: 'تواصل مباشرة مع مستشارينا',
  description:
    'تواصل مباشرة مع مستشاري شركة مار العقارية في جدة والرياض عبر الهاتف أو واتساب أو نموذج الاستفسار لحجز المعاينات والاستشارات العقارية.',
  path: '/contact',
  image: '/hero-bg-3.webp',
});

export default async function ContactPage() {
  const settings = await getSiteSettings();
  return <ContactClient initialSettings={settings} />;
}
