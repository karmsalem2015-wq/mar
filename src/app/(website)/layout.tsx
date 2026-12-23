// src/app/(website)/layout.tsx
import React from 'react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import InquiryModal from '@/components/layout/InquiryModal';
import FloatingContact from '@/components/layout/FloatingContact';
import CompareFloatingDock from '@/components/compare/CompareFloatingDock';
import FooterAwareFloatingControls from '@/components/layout/FooterAwareFloatingControls';
import { ScrollProgressBar } from '@/components/motion/LuxuryMotion';
import { getSiteSettings } from '@/app/actions/settings';
import { buildOrganizationJsonLd, serializeJsonLd } from '@/lib/seo';

export default async function WebsiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSiteSettings();
  const organizationJsonLd = buildOrganizationJsonLd(settings);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(organizationJsonLd) }}
      />
      <ScrollProgressBar />
      <Navbar />
      {children}
      <Footer settings={settings} />
      <InquiryModal />
      <FooterAwareFloatingControls>
        <CompareFloatingDock />
        <FloatingContact settings={settings} />
      </FooterAwareFloatingControls>
    </>
  );
}
