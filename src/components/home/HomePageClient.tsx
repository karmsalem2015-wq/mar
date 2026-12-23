'use client';

import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import dynamic from 'next/dynamic';
import type { Property, Project } from '@/lib/mockData';
import { getHomePropertiesPage, getPublicProjectsList } from '@/app/actions/properties';
import { USE_DATABASE } from '@/config/brand';
import { normalizeProperty, normalizeProject } from '@/lib/normalizers';
import { useInquiryStore } from '@/store/useInquiryStore';

import HeroSection from '@/components/home/HeroCinematicSection';
import HeroDiagnosticsOverlay from '@/components/home/HeroDiagnosticsOverlay';
import SearchBarSection from '@/components/home/SearchBarSection';
import CitiesSection from '@/components/home/CitiesSection';
import PropertyListingsSection from '@/components/home/PropertyListingsSection';
import ProjectHighlightSection from '@/components/home/ProjectHighlightSection';
import RequestPropertyBanner from '@/components/home/RequestPropertyBanner';
import VirtualTourSection from '@/components/home/VirtualTourSection';
import WhyUsSection from '@/components/home/WhyUsSection';
import TestimonialsSection from '@/components/home/TestimonialsSection';
import PartnersMarquee from '@/components/home/PartnersMarquee';

const ContactSectionPlaceholder = () => (
  <section
    id="contact-section"
    aria-label="تواصل معنا"
    className="relative w-full overflow-hidden mar-section-space bg-[#F7F7F7] border-y border-gray-200/80 z-10 min-h-[760px] sm:min-h-[720px]"
  />
);

const ContactFormSection = dynamic(
  () => import('@/components/home/ContactFormSection'),
  {
    ssr: false,
    loading: ContactSectionPlaceholder,
  },
);

function LazyContactFormSection() {
  const triggerRef = useRef<HTMLDivElement>(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const el = triggerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShouldLoad(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: '400px 0px', threshold: 0 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  if (shouldLoad) {
    return <ContactFormSection />;
  }

  return (
    <div ref={triggerRef}>
      <ContactSectionPlaceholder />
    </div>
  );
}

interface HomePageClientProps {
  initialProperties: Property[];
  initialProjects: Project[];
  totalPropertyCount: number;
  cityPropertyCounts: Record<string, number>;
}

const HOME_LOAD_MORE_BATCH = 24;

export default function HomePageClient({
  initialProperties,
  initialProjects,
  totalPropertyCount,
  cityPropertyCounts,
}: HomePageClientProps) {
  const [dbProperties, setDbProperties] = useState<Property[]>(initialProperties);
  const [dbProjects, setDbProjects] = useState<Project[]>(initialProjects);
  const [isLoadingRemainingProperties, setIsLoadingRemainingProperties] = useState(false);
  const [hasLoadedAllProjects, setHasLoadedAllProjects] = useState(!USE_DATABASE);
  const loadingPageRef = useRef(false);
  const loadingAllPropsRef = useRef(false);
  const loadingAllProjectsRef = useRef(false);

  // Filter States
  const [selectedCity, setSelectedCity] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedRooms, setSelectedRooms] = useState<string>('all');
  const [maxPrice, setMaxPrice] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const openInquiry = useInquiryStore((state) => state.open);

  const hasActiveFilter =
    selectedCity !== 'all' ||
    selectedType !== 'all' ||
    selectedRooms !== 'all' ||
    maxPrice !== 'all' ||
    searchQuery.trim() !== '';

  const loadMoreProperties = useCallback(async () => {
    if (!USE_DATABASE || loadingPageRef.current || dbProperties.length >= totalPropertyCount) return;
    loadingPageRef.current = true;
    setIsLoadingRemainingProperties(true);
    try {
      const rows = await getHomePropertiesPage(dbProperties.length, HOME_LOAD_MORE_BATCH);
      const normalized: Property[] = (rows || []).map(normalizeProperty);
      if (normalized.length > 0) {
        setDbProperties((prev) => {
          const ids = new Set(prev.map((p) => p.id));
          return [...prev, ...normalized.filter((p) => !ids.has(p.id))];
        });
      }
    } catch (e) {
      console.error('Error loading additional properties:', e);
    } finally {
      loadingPageRef.current = false;
      setIsLoadingRemainingProperties(false);
    }
  }, [dbProperties.length, totalPropertyCount]);

  // Only fetch deeper catalog rows when the visitor actively filters/searches,
  // keeping initial hero video playback completely free of background network & main-thread storms.
  useEffect(() => {
    if (!USE_DATABASE || !hasActiveFilter || loadingAllPropsRef.current) return;
    if (dbProperties.length >= totalPropertyCount) return;
    loadingAllPropsRef.current = true;
    setIsLoadingRemainingProperties(true);
    getHomePropertiesPage(dbProperties.length, Math.min(totalPropertyCount - dbProperties.length, 120))
      .then((rows) => {
        const normalized: Property[] = (rows || []).map(normalizeProperty);
        if (normalized.length > 0) {
          setDbProperties((prev) => {
            const ids = new Set(prev.map((p) => p.id));
            return [...prev, ...normalized.filter((p) => !ids.has(p.id))];
          });
        }
      })
      .catch((e) => console.error('Error expanding filtered properties:', e))
      .finally(() => {
        setIsLoadingRemainingProperties(false);
      });
  }, [hasActiveFilter, dbProperties.length, totalPropertyCount]);

  const handleRequestAllProjects = useCallback(async () => {
    if (!USE_DATABASE || hasLoadedAllProjects || loadingAllProjectsRef.current) return;
    loadingAllProjectsRef.current = true;
    try {
      const rows = await getPublicProjectsList();
      if (rows && rows.length > 0) {
        setDbProjects(rows.map(normalizeProject));
      }
      setHasLoadedAllProjects(true);
    } catch (e) {
      console.error('Error loading full projects table:', e);
    } finally {
      loadingAllProjectsRef.current = false;
    }
  }, [hasLoadedAllProjects]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    window.dispatchEvent(
      new CustomEvent('mar:scroll-to', {
        detail: { target: '#listings-section', immediate: false },
      }),
    );
  };

  const filteredProperties = useMemo(() => {
    return dbProperties.filter((property) => {
      const cityMatch =
        selectedCity === 'all' ||
        property.location.city === selectedCity ||
        (selectedCity === 'مكه' && property.location.city === 'مكة');

      let typeMatch = true;
      if (selectedType !== 'all') {
        if (selectedType === 'flat') typeMatch = property.type === 'apartment';
        else if (selectedType === 'villa') typeMatch = property.type === 'villa';
        else if (selectedType === 'roof') typeMatch = property.type === 'annex' || property.type === 'penthouse';
        else if (selectedType === 'investment') typeMatch = property.featured;
      }

      const roomsMatch = selectedRooms === 'all' || property.specs.bedrooms.toString() === selectedRooms;
      const priceMatch = maxPrice === 'all' || property.pricing.price <= Number(maxPrice);

      const queryNormalized = searchQuery.trim().toLowerCase();
      const textMatch =
        queryNormalized === '' ||
        property.title.toLowerCase().includes(queryNormalized) ||
        property.location.district.toLowerCase().includes(queryNormalized) ||
        property.location.city.toLowerCase().includes(queryNormalized) ||
        property.project.name.toLowerCase().includes(queryNormalized);

      return cityMatch && typeMatch && roomsMatch && priceMatch && textMatch;
    });
  }, [dbProperties, selectedCity, selectedType, selectedRooms, maxPrice, searchQuery]);

  return (
    <main className="relative min-h-screen bg-bg-midnight text-text-primary font-tajawal" dir="rtl">
      <HeroDiagnosticsOverlay />

      {/* 1. Hero Section */}
      <HeroSection
        searchBar={
          <SearchBarSection
            mode="docked"
            idPrefix="mobile-"
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            selectedCity={selectedCity}
            setSelectedCity={setSelectedCity}
            selectedType={selectedType}
            setSelectedType={setSelectedType}
            selectedRooms={selectedRooms}
            setSelectedRooms={setSelectedRooms}
            maxPrice={maxPrice}
            setMaxPrice={setMaxPrice}
            handleSearch={handleSearch}
          />
        }
      />

      {/* Content anchor right after the cinematic tour */}
      <div id="content-start" className="h-px scroll-mt-24" aria-hidden="true" />

      {/* 2. Cities Destinations Grid */}
      <CitiesSection
        selectedCity={selectedCity}
        setSelectedCity={setSelectedCity}
        properties={dbProperties}
        cityCounts={cityPropertyCounts}
        isLoading={false}
      />

      {/* 3. Latest Offers & Property Listings */}
      <PropertyListingsSection
        properties={filteredProperties}
        selectedCity={selectedCity}
        setSelectedCity={setSelectedCity}
        selectedType={selectedType}
        setSelectedType={setSelectedType}
        selectedRooms={selectedRooms}
        setSelectedRooms={setSelectedRooms}
        maxPrice={maxPrice}
        setMaxPrice={setMaxPrice}
        isLoading={false}
        isLoadingRemaining={isLoadingRemainingProperties}
        loadedPropertyCount={hasActiveFilter ? filteredProperties.length : totalPropertyCount || dbProperties.length}
        onLoadMore={loadMoreProperties}
        hasMore={dbProperties.length < totalPropertyCount}
      />

      {/* 4. Request Property Custom Banner */}
      <RequestPropertyBanner onOpenInquiry={openInquiry} />

      {/* 5. Major Real-Estate Projects Showcase */}
      <ProjectHighlightSection
        projects={dbProjects}
        isLoading={false}
        onRequestTableData={handleRequestAllProjects}
      />

      {/* 6. Interactive 360° Virtual Tour */}
      <VirtualTourSection onOpenInquiry={openInquiry} />

      {/* 7. Contact Form Section */}
      <LazyContactFormSection />

      {/* 8. Why Us Section */}
      <WhyUsSection />

      {/* 9. Testimonials Carousel */}
      <TestimonialsSection />

      {/* 10. Success Partners Marquee */}
      <PartnersMarquee />
    </main>
  );
}
