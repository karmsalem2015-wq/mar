// src/components/compare/CompareClient.tsx
'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowLeftRight,
  Plus,
  Share2,
  Check,
  Trash2,
  X,
  Building2,
  Home,
  Zap,
  Phone,
  Download,
  ExternalLink,
  SlidersHorizontal,
  CheckCircle2,
  Minus,
  MapPin,
  Bed,
  Bath,
  Ruler,
  Layers,
  ChevronLeft,
  ChevronRight,
  type LucideIcon,
} from 'lucide-react';
import type { Property, Project } from '@/lib/mockData';
import {
  useCompareStore,
  MAX_COMPARE_ITEMS,
  type CompareType,
} from '@/store/useCompareStore';
import { useInquiryStore } from '@/store/useInquiryStore';
import { SarPrice } from '@/components/ui/SaudiRiyalSymbol';
import ComparePickerModal from '@/components/compare/ComparePickerModal';
import {
  PROPERTY_TYPE_AR,
  PROPERTY_STATUS_AR,
  PROJECT_STATUS_AR,
  DIRECTION_AR,
  getPropertyDisplayImage,
  getProjectDisplayImage,
  formatNumberAr,
  formatAreaWithUnit,
  computeReconciledPricePerMeter,
  computePropertyWinners,
  computeProjectWinners,
  valuesDiffer,
  getNormalizedNonParkingAmenities,
  buildMarWhatsAppUrl,
} from '@/lib/compareUtils';

interface CompareClientProps {
  allProperties: Property[];
  allProjects: Project[];
  initialType: CompareType;
  initialPropertySlugs: string[];
  initialProjectSlugs: string[];
  hasUrlItems: boolean;
  initialClamped: boolean;
}

interface CompareRowDef {
  id: string;
  label: string;
  differs: boolean;
  hasData?: boolean;
  cells: Array<{
    slug: string;
    content: React.ReactNode;
    badge?: string | null;
  }>;
}

interface CompareSectionDef {
  id: string;
  title: string;
  rows: CompareRowDef[];
}

interface ShowcaseSpec {
  key: string;
  Icon: LucideIcon;
  text: string;
  tone?: string;
}

interface ShowcaseItem {
  type: CompareType;
  slug: string;
  title: string;
  href: string;
  image: string;
  statusLabel: string;
  statusClass: string;
  location: string;
  specs: ShowcaseSpec[];
  priceLabel: string;
  price: number;
  ctaLabel: string;
}

function buildCompareRelativeUrl(
  type: CompareType,
  propSlugs: string[],
  projSlugs: string[],
): string {
  const params = new URLSearchParams();
  params.set('type', type);
  if (propSlugs.length > 0) params.set('props', propSlugs.join(','));
  if (projSlugs.length > 0) params.set('projects', projSlugs.join(','));
  return `/compare?${params.toString()}`;
}

function propertyStatusClass(status: string): string {
  if (status === 'available') return 'bg-emerald-700';
  if (status === 'reserved') return 'bg-amber-700';
  if (status === 'sold') return 'bg-rose-700';
  return 'bg-[#2C313B]';
}

function projectStatusClass(status: string): string {
  if (status === 'completed') return 'bg-emerald-700';
  if (status === 'under_construction') return 'bg-amber-700';
  return 'bg-[#2C313B]';
}

function WhatsAppIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={`${className} fill-current shrink-0`} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.454 5.709 1.455h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

export default function CompareClient({
  allProperties,
  allProjects,
  initialType,
  initialPropertySlugs,
  initialProjectSlugs,
  hasUrlItems,
  initialClamped,
}: CompareClientProps) {
  const openInquiry = useInquiryStore((s) => s.open);

  const storePropertySlugs = useCompareStore((s) => s.propertySlugs);
  const storeProjectSlugs = useCompareStore((s) => s.projectSlugs);
  const setSlugsInStore = useCompareStore((s) => s.setSlugs);
  const toggleItemInStore = useCompareStore((s) => s.toggleItem);
  const removeItemInStore = useCompareStore((s) => s.removeItem);
  const clearTypeInStore = useCompareStore((s) => s.clearType);

  const [activeTab, setActiveTab] = useState<CompareType>(initialType);
  const [propertySlugs, setPropertySlugs] = useState<string[]>(initialPropertySlugs);
  const [projectSlugs, setProjectSlugs] = useState<string[]>(initialProjectSlugs);
  const [syncedFromClient, setSyncedFromClient] = useState(false);

  const [onlyDifferences, setOnlyDifferences] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [limitNotice, setLimitNotice] = useState<string | null>(
    initialClamped
      ? `الحد الأقصى للمقارنة هو ${MAX_COMPARE_ITEMS} عناصر — تم عرض أول ${MAX_COMPARE_ITEMS} عناصر فقط.`
      : null,
  );

  const desktopShowcaseRef = useRef<HTMLDivElement | null>(null);
  const desktopMatrixRef = useRef<HTMLDivElement | null>(null);
  const mobileShowcaseRef = useRef<HTMLDivElement | null>(null);
  const mobileMatrixRef = useRef<HTMLDivElement | null>(null);
  const [showCompactDesktopBar, setShowCompactDesktopBar] = useState(false);
  const [showMobileStickyBar, setShowMobileStickyBar] = useState(false);

  const mobileTracksRef = useRef<Map<string, HTMLDivElement>>(new Map());
  const mobileActiveSourceRef = useRef<HTMLDivElement | null>(null);
  const mobileSourceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mobileAnimRafRef = useRef<number>(0);
  const mobileScrollLeftRef = useRef<number>(0);

  const registerMobileTrack = (key: string) => (el: HTMLDivElement | null) => {
    const map = mobileTracksRef.current;
    if (el) {
      map.set(key, el);
      if (Math.abs(el.scrollLeft - mobileScrollLeftRef.current) > 1) {
        el.scrollLeft = mobileScrollLeftRef.current;
      }
    } else {
      map.delete(key);
    }
  };

  const handleMobileTrackScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (mobileAnimRafRef.current) return;
    const source = e.currentTarget;
    if (mobileActiveSourceRef.current && mobileActiveSourceRef.current !== source) return;

    mobileActiveSourceRef.current = source;
    const targetLeft = source.scrollLeft;
    mobileScrollLeftRef.current = targetLeft;

    mobileTracksRef.current.forEach((node) => {
      if (node !== source && Math.abs(node.scrollLeft - targetLeft) > 0.5) {
        node.scrollLeft = targetLeft;
      }
    });

    if (mobileSourceTimerRef.current) clearTimeout(mobileSourceTimerRef.current);
    mobileSourceTimerRef.current = setTimeout(() => {
      mobileActiveSourceRef.current = null;
    }, 120);
  };

  const nudgeMobileCompare = (direction: 'next' | 'prev') => {
    const primary =
      mobileTracksRef.current.get('showcase') ||
      Array.from(mobileTracksRef.current.values())[0];
    if (!primary) return;

    const maxScroll = Math.max(0, primary.scrollWidth - primary.clientWidth);
    if (maxScroll <= 0) return;

    const step = Math.max(150, Math.round(primary.clientWidth * 0.48));
    const startLeft = primary.scrollLeft;
    const rawTarget = direction === 'next' ? startLeft - step : startLeft + step;
    const targetLeft = Math.min(0, Math.max(-maxScroll, rawTarget));

    if (mobileAnimRafRef.current) {
      cancelAnimationFrame(mobileAnimRafRef.current);
      mobileAnimRafRef.current = 0;
    }
    mobileActiveSourceRef.current = null;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion || Math.abs(targetLeft - startLeft) < 2) {
      mobileScrollLeftRef.current = targetLeft;
      mobileTracksRef.current.forEach((node) => {
        node.scrollLeft = targetLeft;
      });
      return;
    }

    const durationMs = 260;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      const nextVal = startLeft + (targetLeft - startLeft) * eased;
      mobileScrollLeftRef.current = nextVal;
      mobileTracksRef.current.forEach((node) => {
        node.scrollLeft = nextVal;
      });
      if (elapsed < 1) {
        mobileAnimRafRef.current = requestAnimationFrame(tick);
      } else {
        mobileAnimRafRef.current = 0;
      }
    };

    mobileAnimRafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    return () => {
      if (mobileAnimRafRef.current) cancelAnimationFrame(mobileAnimRafRef.current);
      if (mobileSourceTimerRef.current) clearTimeout(mobileSourceTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (syncedFromClient) return;
    if (hasUrlItems) {
      const validUrlProps = initialPropertySlugs.filter((s) =>
        allProperties.some((p) => p.slug === s),
      );
      const validUrlProjs = initialProjectSlugs.filter((s) =>
        allProjects.some((p) => p.slug === s),
      );

      const nextProps =
        validUrlProps.length > 0
          ? validUrlProps
          : initialProjectSlugs.length > 0
            ? storePropertySlugs.filter((s) => allProperties.some((p) => p.slug === s))
            : [];
      const nextProjs =
        validUrlProjs.length > 0
          ? validUrlProjs
          : initialPropertySlugs.length > 0
            ? storeProjectSlugs.filter((s) => allProjects.some((p) => p.slug === s))
            : [];

      setPropertySlugs(nextProps);
      setProjectSlugs(nextProjs);

      if (validUrlProps.length > 0) {
        setSlugsInStore(
          'properties',
          validUrlProps,
          validUrlProps
            .map((slug) => allProperties.find((p) => p.slug === slug))
            .filter((p): p is Property => Boolean(p))
            .map((p) => ({
              slug: p.slug,
              title: p.title,
              thumbnail: getPropertyDisplayImage(p),
              subtitle: p.location.district,
            })),
        );
      }
      if (validUrlProjs.length > 0) {
        setSlugsInStore(
          'projects',
          validUrlProjs,
          validUrlProjs
            .map((slug) => allProjects.find((p) => p.slug === slug))
            .filter((p): p is Project => Boolean(p))
            .map((p) => ({
              slug: p.slug,
              title: p.name,
              thumbnail: getProjectDisplayImage(p),
              subtitle: p.location.district,
            })),
        );
      }
    } else {
      const validProps = storePropertySlugs.filter((s) => allProperties.some((p) => p.slug === s));
      const validProjs = storeProjectSlugs.filter((s) => allProjects.some((p) => p.slug === s));
      setPropertySlugs(validProps);
      setProjectSlugs(validProjs);
      if (initialType === 'properties' && validProps.length === 0 && validProjs.length > 0) {
        setActiveTab('projects');
      }
    }
    setSyncedFromClient(true);
  }, [
    syncedFromClient,
    hasUrlItems,
    initialType,
    initialPropertySlugs,
    initialProjectSlugs,
    allProperties,
    allProjects,
    storePropertySlugs,
    storeProjectSlugs,
    setSlugsInStore,
  ]);

  useEffect(() => {
    if (!syncedFromClient || typeof window === 'undefined') return;
    const nextUrl = buildCompareRelativeUrl(activeTab, propertySlugs, projectSlugs);
    window.history.replaceState(null, '', nextUrl);
  }, [syncedFromClient, activeTab, propertySlugs, projectSlugs]);

  const selectedProperties = useMemo(
    () =>
      propertySlugs
        .map((slug) => allProperties.find((p) => p.slug === slug))
        .filter((p): p is Property => Boolean(p)),
    [propertySlugs, allProperties],
  );

  const selectedProjects = useMemo(
    () =>
      projectSlugs
        .map((slug) => allProjects.find((p) => p.slug === slug))
        .filter((p): p is Project => Boolean(p)),
    [projectSlugs, allProjects],
  );

  const activeItemsCount =
    activeTab === 'properties' ? selectedProperties.length : selectedProjects.length;

  useEffect(() => {
    mobileScrollLeftRef.current = 0;
    mobileTracksRef.current.forEach((node) => {
      node.scrollLeft = 0;
    });
  }, [activeTab, activeItemsCount]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const updateRibbons = () => {
      if (activeItemsCount === 0) {
        setShowCompactDesktopBar(false);
        setShowMobileStickyBar(false);
        return;
      }
      const dShow = desktopShowcaseRef.current;
      const dMat = desktopMatrixRef.current;
      if (dShow && dMat && dShow.offsetParent !== null) {
        const showRect = dShow.getBoundingClientRect();
        const matRect = dMat.getBoundingClientRect();
        setShowCompactDesktopBar(showRect.bottom < 120 && matRect.bottom > 220);
      } else {
        setShowCompactDesktopBar(false);
      }

      const mShow = mobileShowcaseRef.current;
      const mMat = mobileMatrixRef.current;
      if (mShow && mMat && mShow.offsetParent !== null && activeItemsCount >= 2) {
        const showRect = mShow.getBoundingClientRect();
        const matRect = mMat.getBoundingClientRect();
        setShowMobileStickyBar(showRect.bottom < 110 && matRect.bottom > 200);
      } else {
        setShowMobileStickyBar(false);
      }
    };
    updateRibbons();
    window.addEventListener('scroll', updateRibbons, { passive: true });
    window.addEventListener('resize', updateRibbons, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateRibbons);
      window.removeEventListener('resize', updateRibbons);
    };
  }, [activeItemsCount, activeTab]);

  const handleToggleProperty = (prop: Property) => {
    const preview = {
      slug: prop.slug,
      title: prop.title,
      thumbnail: getPropertyDisplayImage(prop),
      subtitle: prop.location.district,
    };
    const isAlreadyIn = propertySlugs.includes(prop.slug);
    if (!isAlreadyIn && propertySlugs.length >= MAX_COMPARE_ITEMS) {
      setLimitNotice(`الحد الأقصى للمقارنة هو ${MAX_COMPARE_ITEMS} عناصر.`);
      return;
    }
    toggleItemInStore('properties', preview);
    setPropertySlugs((prev) => {
      if (prev.includes(prop.slug)) return prev.filter((s) => s !== prop.slug);
      if (prev.length >= MAX_COMPARE_ITEMS) return prev;
      return [...prev, prop.slug];
    });
  };

  const handleToggleProject = (proj: Project) => {
    const preview = {
      slug: proj.slug,
      title: proj.name,
      thumbnail: getProjectDisplayImage(proj),
      subtitle: proj.location.district,
    };
    const isAlreadyIn = projectSlugs.includes(proj.slug);
    if (!isAlreadyIn && projectSlugs.length >= MAX_COMPARE_ITEMS) {
      setLimitNotice(`الحد الأقصى للمقارنة هو ${MAX_COMPARE_ITEMS} عناصر.`);
      return;
    }
    toggleItemInStore('projects', preview);
    setProjectSlugs((prev) => {
      if (prev.includes(proj.slug)) return prev.filter((s) => s !== proj.slug);
      if (prev.length >= MAX_COMPARE_ITEMS) return prev;
      return [...prev, proj.slug];
    });
  };

  const handleRemove = (type: CompareType, slug: string) => {
    removeItemInStore(type, slug);
    if (type === 'properties') {
      setPropertySlugs((prev) => prev.filter((s) => s !== slug));
    } else {
      setProjectSlugs((prev) => prev.filter((s) => s !== slug));
    }
  };

  const handleClearActive = () => {
    clearTypeInStore(activeTab);
    if (activeTab === 'properties') {
      setPropertySlugs([]);
    } else {
      setProjectSlugs([]);
    }
    setOnlyDifferences(false);
  };

  const handleQuickCompareDefaults = () => {
    if (activeTab === 'properties') {
      const picks = allProperties.slice(0, 2);
      const slugs = picks.map((p) => p.slug);
      setPropertySlugs(slugs);
      setSlugsInStore(
        'properties',
        slugs,
        picks.map((p) => ({
          slug: p.slug,
          title: p.title,
          thumbnail: getPropertyDisplayImage(p),
          subtitle: p.location.district,
        })),
      );
    } else {
      const picks = allProjects.slice(0, 2);
      const slugs = picks.map((p) => p.slug);
      setProjectSlugs(slugs);
      setSlugsInStore(
        'projects',
        slugs,
        picks.map((p) => ({
          slug: p.slug,
          title: p.name,
          thumbnail: getProjectDisplayImage(p),
          subtitle: p.location.district,
        })),
      );
    }
  };

  const suggestedProjectsToAdd = useMemo(() => {
    if (projectSlugs.length >= MAX_COMPARE_ITEMS) return [];
    const counts = new Map<string, number>();
    for (const prop of selectedProperties) {
      if (prop.project.slug) {
        counts.set(prop.project.slug, (counts.get(prop.project.slug) || 0) + 1);
      }
    }
    const suggestions: Project[] = [];
    counts.forEach((count, projSlug) => {
      if (count >= 2 && !projectSlugs.includes(projSlug)) {
        const found = allProjects.find((pr) => pr.slug === projSlug);
        if (found) suggestions.push(found);
      }
    });
    return suggestions;
  }, [selectedProperties, projectSlugs, allProjects]);

  const handleShareCompare = async () => {
    if (typeof window === 'undefined') return;
    const relativeShareUrl = buildCompareRelativeUrl(activeTab, propertySlugs, projectSlugs);
    const url = `${window.location.origin}${relativeShareUrl}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'مقارنة عقارات شركة مار العقارية',
          url,
        });
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2400);
    } catch {
      // Ignore clipboard failure
    }
  };

  const missingInteractiveMediaNotice = useMemo(() => {
    if (activeTab !== 'properties' || selectedProperties.length === 0) return null;
    const anyTour = selectedProperties.some((p) => Boolean(p.media.virtualTour));
    const anyPlan = selectedProperties.some((p) => Boolean(p.media.floorPlan));
    if (anyTour && anyPlan) return null;
    if (!anyTour && !anyPlan) {
      return 'الجولة الافتراضية 360° والمخططات الهندسية لهذه الوحدات متوفرة عند الطلب.';
    }
    if (!anyTour) {
      return 'الجولة الافتراضية 360° لهذه الوحدات متوفرة عند الطلب.';
    }
    return 'المخططات الهندسية لهذه الوحدات متوفرة عند الطلب.';
  }, [activeTab, selectedProperties]);

  const propertySections = useMemo<CompareSectionDef[]>(() => {
    if (selectedProperties.length === 0) return [];
    const winners = computePropertyWinners(selectedProperties);

    const featureSet = new Set<string>();
    const normalizedMap = new Map<string, Set<string>>();
    for (const p of selectedProperties) {
      const norm = getNormalizedNonParkingAmenities(p.specs.features);
      normalizedMap.set(p.slug, new Set(norm));
      norm.forEach((f) => featureSet.add(f));
    }
    const allFeatures = Array.from(featureSet);

    const unitsWithInstallmentBasis = selectedProperties.filter(
      (p) =>
        Boolean(p.pricing.monthlyInstallment && p.pricing.monthlyInstallment > 0) &&
        Boolean(p.pricing.downPaymentPct && p.pricing.downPaymentPct > 0),
    );
    const uniqueDownPayments = Array.from(
      new Set(unitsWithInstallmentBasis.map((p) => p.pricing.downPaymentPct!)),
    );
    const installmentRowLabel =
      uniqueDownPayments.length === 1
        ? `القسط الشهري التقديري (دفعة أولى ${uniqueDownPayments[0]}%)`
        : 'القسط الشهري التقديري (حسب نسبة الدفعة الأولى المسجلة)';

    const pricingRows: CompareRowDef[] = [
      {
        id: 'price',
        label: 'السعر الإجمالي',
        hasData: selectedProperties.some((p) => p.pricing.price > 0),
        differs: valuesDiffer(selectedProperties.map((p) => p.pricing.price)),
        cells: selectedProperties.map((p) => ({
          slug: p.slug,
          badge: winners.lowestPrice === p.slug ? 'أقل سعر' : null,
          content:
            p.pricing.price > 0 ? (
              <span className="font-bold text-[#F7D894] tabular-nums">
                <SarPrice amount={p.pricing.price} symbolClassName="text-[#DA9A4E]" />
              </span>
            ) : (
              <span className="font-semibold text-[#C6CDD8]">عند التواصل</span>
            ),
        })),
      },
      {
        id: 'pricePerMeter',
        label: 'سعر المتر المربع',
        hasData: selectedProperties.some(
          (p) => computeReconciledPricePerMeter(p.pricing.price, p.specs.area) > 0,
        ),
        differs: valuesDiffer(
          selectedProperties.map((p) =>
            computeReconciledPricePerMeter(p.pricing.price, p.specs.area),
          ),
        ),
        cells: selectedProperties.map((p) => {
          const ppm = computeReconciledPricePerMeter(p.pricing.price, p.specs.area);
          return {
            slug: p.slug,
            badge: winners.lowestPerMeter === p.slug ? 'أفضل سعر للمتر' : null,
            content:
              ppm > 0 ? (
                <span className="font-bold text-white tabular-nums inline-flex items-center gap-1 flex-wrap justify-center">
                  <SarPrice amount={ppm} symbolClassName="text-[#DA9A4E]" />
                  <span className="text-[#C6CDD8]">/ م²</span>
                </span>
              ) : (
                <span className="text-white/50">—</span>
              ),
          };
        }),
      },
      ...(unitsWithInstallmentBasis.length > 0
        ? [
            {
              id: 'installment',
              label: installmentRowLabel,
              hasData: true,
              differs: valuesDiffer(
                selectedProperties.map((p) =>
                  p.pricing.monthlyInstallment && p.pricing.downPaymentPct
                    ? `${p.pricing.monthlyInstallment}-${p.pricing.downPaymentPct}`
                    : '',
                ),
              ),
              cells: selectedProperties.map((p) => {
                const hasBasis =
                  Boolean(p.pricing.monthlyInstallment && p.pricing.monthlyInstallment > 0) &&
                  Boolean(p.pricing.downPaymentPct && p.pricing.downPaymentPct > 0);
                return {
                  slug: p.slug,
                  content: hasBasis ? (
                    <div className="flex flex-col items-center">
                      <span className="font-semibold text-white tabular-nums">
                        <SarPrice amount={p.pricing.monthlyInstallment!} symbolClassName="text-[#DA9A4E]" />
                      </span>
                      {uniqueDownPayments.length > 1 && (
                        <span className="text-xs text-[#C6CDD8] mt-1">
                          دفعة أولى {p.pricing.downPaymentPct}%
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="text-white/50">—</span>
                  ),
                };
              }),
            },
          ]
        : []),
      {
        id: 'negotiable',
        label: 'قابلية التفاوض',
        hasData: true,
        differs: valuesDiffer(selectedProperties.map((p) => p.pricing.isNegotiable)),
        cells: selectedProperties.map((p) => ({
          slug: p.slug,
          content: (
            <span
              className={
                p.pricing.isNegotiable ? 'text-emerald-300 font-bold' : 'text-white font-semibold'
              }
            >
              {p.pricing.isNegotiable ? 'قابل للتفاوض' : 'السعر نهائي'}
            </span>
          ),
        })),
      },
      {
        id: 'status',
        label: 'حالة التوفر',
        hasData: true,
        differs: valuesDiffer(selectedProperties.map((p) => p.status)),
        cells: selectedProperties.map((p) => ({
          slug: p.slug,
          content: (
            <span
              className={`inline-block px-3 py-1 rounded-full text-xs font-bold text-white ${propertyStatusClass(p.status)}`}
            >
              {PROPERTY_STATUS_AR[p.status] || 'متاح للاستفسار'}
            </span>
          ),
        })),
      },
    ];

    const locationRows: CompareRowDef[] = [
      {
        id: 'type',
        label: 'نوع الوحدة',
        hasData: true,
        differs: valuesDiffer(selectedProperties.map((p) => p.type)),
        cells: selectedProperties.map((p) => ({
          slug: p.slug,
          content: (
            <span className="font-semibold text-white">
              {PROPERTY_TYPE_AR[p.type] || 'وحدة سكنية'}
            </span>
          ),
        })),
      },
      {
        id: 'cityDistrict',
        label: 'المدينة والحي',
        hasData: selectedProperties.some((p) => Boolean(p.location.district || p.location.city)),
        differs: valuesDiffer(
          selectedProperties.map((p) => `${p.location.city}-${p.location.district}`),
        ),
        cells: selectedProperties.map((p) => ({
          slug: p.slug,
          content: (
            <span className="text-[#E2E6EE] font-medium">
              {[p.location.district, p.location.city].filter(Boolean).join('، ') || '—'}
            </span>
          ),
        })),
      },
      {
        id: 'project',
        label: 'المشروع التابع له',
        hasData: selectedProperties.some((p) => Boolean(p.project.name)),
        differs: valuesDiffer(selectedProperties.map((p) => p.project.name)),
        cells: selectedProperties.map((p) => ({
          slug: p.slug,
          content: p.project.slug ? (
            <Link
              href={`/projects/${p.project.slug}`}
              prefetch={false}
              className="text-[#F7D894] font-semibold hover:underline"
            >
              {p.project.name}
            </Link>
          ) : (
            <span className="text-[#C6CDD8] font-medium">{p.project.name}</span>
          ),
        })),
      },
    ];

    const specRows: CompareRowDef[] = [
      {
        id: 'area',
        label: 'المساحة الإجمالية',
        hasData: selectedProperties.some((p) => p.specs.area > 0),
        differs: valuesDiffer(selectedProperties.map((p) => formatAreaWithUnit(p.specs.area))),
        cells: selectedProperties.map((p) => ({
          slug: p.slug,
          badge: winners.largestArea === p.slug ? 'أكبر مساحة' : null,
          content: (
            <span className="font-bold text-white tabular-nums">
              {formatAreaWithUnit(p.specs.area)}
            </span>
          ),
        })),
      },
      {
        id: 'bedrooms',
        label: 'غرف النوم',
        hasData: selectedProperties.some((p) => p.specs.bedrooms > 0),
        differs: valuesDiffer(selectedProperties.map((p) => p.specs.bedrooms)),
        cells: selectedProperties.map((p) => ({
          slug: p.slug,
          badge: winners.mostBedrooms === p.slug ? 'الأكثر غرفا' : null,
          content: (
            <span className="font-bold text-white tabular-nums">{p.specs.bedrooms} غرف</span>
          ),
        })),
      },
      {
        id: 'bathrooms',
        label: 'دورات المياه',
        hasData: selectedProperties.some((p) => p.specs.bathrooms > 0),
        differs: valuesDiffer(selectedProperties.map((p) => p.specs.bathrooms)),
        cells: selectedProperties.map((p) => ({
          slug: p.slug,
          content: (
            <span className="font-semibold text-white tabular-nums">
              {p.specs.bathrooms} حمامات
            </span>
          ),
        })),
      },
      {
        id: 'livingRooms',
        label: 'الصالات',
        hasData: selectedProperties.some((p) => Boolean(p.specs.livingRooms && p.specs.livingRooms > 0)),
        differs: valuesDiffer(selectedProperties.map((p) => p.specs.livingRooms || '')),
        cells: selectedProperties.map((p) => ({
          slug: p.slug,
          content: p.specs.livingRooms ? (
            <span className="font-semibold text-white tabular-nums">
              {p.specs.livingRooms} صالة
            </span>
          ) : (
            <span className="text-white/50">—</span>
          ),
        })),
      },
      {
        id: 'floor',
        label: 'الدور',
        hasData: selectedProperties.some(
          (p) => p.specs.floor !== undefined && p.specs.floor !== null,
        ),
        differs: valuesDiffer(selectedProperties.map((p) => p.specs.floor ?? '')),
        cells: selectedProperties.map((p) => ({
          slug: p.slug,
          content:
            p.specs.floor !== undefined && p.specs.floor !== null ? (
              <span className="font-semibold text-white tabular-nums">
                {p.specs.floor === 0 ? 'الأرضي' : `الدور ${p.specs.floor}`}
              </span>
            ) : (
              <span className="text-white/50">—</span>
            ),
        })),
      },
      {
        id: 'parking',
        label: 'مواقف السيارات',
        hasData: selectedProperties.some(
          (p) => typeof p.specs.parking === 'number' && p.specs.parking >= 0,
        ),
        differs: valuesDiffer(selectedProperties.map((p) => p.specs.parking ?? '')),
        cells: selectedProperties.map((p) => ({
          slug: p.slug,
          content:
            typeof p.specs.parking === 'number' && p.specs.parking > 0 ? (
              <span className="font-semibold text-emerald-300 tabular-nums">
                {p.specs.parking} موقف خاص
              </span>
            ) : p.specs.parking === 0 ? (
              <span className="text-white/60 font-medium">غير محدد</span>
            ) : (
              <span className="text-white/50">—</span>
            ),
        })),
      },
      {
        id: 'direction',
        label: 'الواجهة',
        hasData: selectedProperties.some((p) => Boolean(p.specs.direction?.trim())),
        differs: valuesDiffer(selectedProperties.map((p) => p.specs.direction || '')),
        cells: selectedProperties.map((p) => ({
          slug: p.slug,
          content: p.specs.direction?.trim() ? (
            <span className="font-semibold text-white">
              {DIRECTION_AR[p.specs.direction] || p.specs.direction}
            </span>
          ) : (
            <span className="text-white/50">—</span>
          ),
        })),
      },
    ];

    const amenityRows: CompareRowDef[] = allFeatures.map((feat) => {
      const states = selectedProperties.map((p) => normalizedMap.get(p.slug)?.has(feat) ?? false);
      return {
        id: `feat-${feat}`,
        label: feat,
        hasData: states.some(Boolean),
        differs: valuesDiffer(states),
        cells: selectedProperties.map((p, idx) => ({
          slug: p.slug,
          content: states[idx] ? (
            <span className="inline-flex items-center gap-1 text-emerald-300 font-bold">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>متوفر</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-white/50">
              <Minus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>غير محدد</span>
            </span>
          ),
        })),
      };
    });

    const mediaRows: CompareRowDef[] = [
      {
        id: 'virtualTour',
        label: 'جولة افتراضية 360°',
        hasData: selectedProperties.some((p) => Boolean(p.media.virtualTour)),
        differs: valuesDiffer(selectedProperties.map((p) => Boolean(p.media.virtualTour))),
        cells: selectedProperties.map((p) => ({
          slug: p.slug,
          content: p.media.virtualTour ? (
            <a
              href={p.media.virtualTour}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-emerald-300 hover:text-white font-bold transition-colors"
            >
              <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>استعراض الجولة</span>
            </a>
          ) : (
            <span className="text-white/50">—</span>
          ),
        })),
      },
      {
        id: 'floorPlan',
        label: 'مخطط هندسي للوحدة',
        hasData: selectedProperties.some((p) => Boolean(p.media.floorPlan)),
        differs: valuesDiffer(selectedProperties.map((p) => Boolean(p.media.floorPlan))),
        cells: selectedProperties.map((p) => ({
          slug: p.slug,
          content: p.media.floorPlan ? (
            <a
              href={p.media.floorPlan}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-emerald-300 hover:text-white font-bold transition-colors"
            >
              <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>عرض المخطط</span>
            </a>
          ) : (
            <span className="text-white/50">—</span>
          ),
        })),
      },
    ];

    const sections: CompareSectionDef[] = [
      { id: 'pricing', title: 'الأسعار والتمويل', rows: pricingRows.filter((r) => r.hasData !== false) },
      { id: 'location', title: 'الموقع والتصنيف', rows: locationRows.filter((r) => r.hasData !== false) },
      { id: 'specs', title: 'المساحة والتوزيع الداخلي', rows: specRows.filter((r) => r.hasData !== false) },
      {
        id: 'features',
        title: 'المرافق والوسائط التفاعلية',
        rows: [...amenityRows, ...mediaRows].filter((r) => r.hasData !== false),
      },
    ];

    return sections.filter((s) => s.rows.length > 0);
  }, [selectedProperties]);

  const projectSections = useMemo<CompareSectionDef[]>(() => {
    if (selectedProjects.length === 0) return [];
    const winners = computeProjectWinners(selectedProjects);

    const sections: CompareSectionDef[] = [
      {
        id: 'proj-pricing',
        title: 'الأسعار وحالة المشروع',
        rows: [
          {
            id: 'minPrice',
            label: 'الأسعار تبدأ من',
            hasData: selectedProjects.some((p) => p.priceRange.min > 0),
            differs: valuesDiffer(selectedProjects.map((p) => p.priceRange.min)),
            cells: selectedProjects.map((p) => ({
              slug: p.slug,
              badge: winners.lowestStartPrice === p.slug ? 'أفضل بداية سعر' : null,
              content:
                p.priceRange.min > 0 ? (
                  <span className="font-bold text-[#F7D894] tabular-nums">
                    <SarPrice amount={p.priceRange.min} symbolClassName="text-[#DA9A4E]" />
                  </span>
                ) : (
                  <span className="font-semibold text-[#C6CDD8]">عند التواصل</span>
                ),
            })),
          },
          {
            id: 'maxPrice',
            label: 'أعلى سعر للوحدات',
            hasData: selectedProjects.some((p) => p.priceRange.max > 0),
            differs: valuesDiffer(selectedProjects.map((p) => p.priceRange.max)),
            cells: selectedProjects.map((p) => ({
              slug: p.slug,
              content:
                p.priceRange.max > 0 ? (
                  <span className="font-semibold text-white tabular-nums">
                    <SarPrice amount={p.priceRange.max} symbolClassName="text-[#DA9A4E]" />
                  </span>
                ) : (
                  <span className="text-white/50">—</span>
                ),
            })),
          },
          {
            id: 'projStatus',
            label: 'حالة المشروع',
            hasData: selectedProjects.some((p) => Boolean(PROJECT_STATUS_AR[p.status])),
            differs: valuesDiffer(selectedProjects.map((p) => p.status)),
            cells: selectedProjects.map((p) => ({
              slug: p.slug,
              content: PROJECT_STATUS_AR[p.status] ? (
                <span
                  className={`inline-block px-3 py-1 rounded-full text-xs font-bold text-white ${projectStatusClass(p.status)}`}
                >
                  {PROJECT_STATUS_AR[p.status]}
                </span>
              ) : (
                <span className="text-white/60">حسب الجدول</span>
              ),
            })),
          },
          {
            id: 'completion',
            label: 'تاريخ التسليم',
            hasData: selectedProjects.some((p) => Boolean(p.specs.completionDate?.trim())),
            differs: valuesDiffer(selectedProjects.map((p) => p.specs.completionDate)),
            cells: selectedProjects.map((p) => ({
              slug: p.slug,
              content: (
                <span className="font-semibold text-white tabular-nums">
                  {p.specs.completionDate?.trim() || 'حسب الجدول'}
                </span>
              ),
            })),
          },
        ].filter((r) => r.hasData !== false),
      },
      {
        id: 'proj-location',
        title: 'الموقع وحجم المشروع',
        rows: [
          {
            id: 'projCity',
            label: 'المدينة والحي',
            hasData: true,
            differs: valuesDiffer(
              selectedProjects.map((p) => `${p.location.city}-${p.location.district}`),
            ),
            cells: selectedProjects.map((p) => ({
              slug: p.slug,
              content: (
                <span className="text-[#E2E6EE] font-medium">
                  {[p.location.district, p.location.city].filter(Boolean).join('، ') || '—'}
                </span>
              ),
            })),
          },
          {
            id: 'totalUnits',
            label: 'إجمالي الوحدات',
            hasData: true,
            differs: valuesDiffer(selectedProjects.map((p) => p.specs.totalUnits)),
            cells: selectedProjects.map((p) => ({
              slug: p.slug,
              badge: winners.mostTotalUnits === p.slug ? 'الأكبر عددا' : null,
              content: (
                <span className="font-bold text-white tabular-nums">
                  {p.specs.totalUnits} وحدة
                </span>
              ),
            })),
          },
          {
            id: 'availableUnits',
            label: 'الوحدات المتاحة الآن',
            hasData: true,
            differs: valuesDiffer(selectedProjects.map((p) => p.specs.availableUnits)),
            cells: selectedProjects.map((p) => ({
              slug: p.slug,
              badge: winners.mostAvailable === p.slug ? 'الأكثر توفرا' : null,
              content: (
                <span
                  className={`font-bold tabular-nums ${
                    p.specs.availableUnits > 0 ? 'text-emerald-300' : 'text-[#C6CDD8]'
                  }`}
                >
                  {p.specs.availableUnits} وحدة
                </span>
              ),
            })),
          },
        ],
      },
      {
        id: 'proj-files',
        title: 'الملف التعريفي والاستفسار',
        rows: [
          {
            id: 'brochure',
            label: 'بروشور المشروع (PDF)',
            hasData: true,
            differs: valuesDiffer(selectedProjects.map((p) => Boolean(p.brochureUrl?.trim()))),
            cells: selectedProjects.map((p) => {
              const brochure = p.brochureUrl?.trim();
              const waUrl = buildMarWhatsAppUrl(
                `السلام عليكم، أرغب في الحصول على الملف التعريفي (PDF) لمشروع: ${p.name}`,
              );
              return {
                slug: p.slug,
                content: brochure ? (
                  <a
                    href={brochure}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-bold text-[#F7D894] hover:text-white transition-colors"
                  >
                    <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>تحميل البروشور</span>
                  </a>
                ) : (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-bold text-emerald-300 hover:text-white transition-colors"
                  >
                    <WhatsAppIcon className="w-4 h-4" />
                    <span>طلب عبر واتساب</span>
                  </a>
                ),
              };
            }),
          },
        ],
      },
    ];

    return sections.filter((s) => s.rows.length > 0);
  }, [selectedProjects]);

  const activeSections = activeTab === 'properties' ? propertySections : projectSections;

  const filteredSections = useMemo(() => {
    if (!onlyDifferences) return activeSections;
    return activeSections
      .map((sec) => ({
        ...sec,
        rows: sec.rows.filter((r) => r.differs),
      }))
      .filter((sec) => sec.rows.length > 0);
  }, [activeSections, onlyDifferences]);

  const diffCount = useMemo(
    () => activeSections.reduce((acc, s) => acc + s.rows.filter((r) => r.differs).length, 0),
    [activeSections],
  );

  const desktopGridClass =
    activeItemsCount <= 1
      ? 'grid-cols-[12rem_minmax(0,1fr)]'
      : activeItemsCount === 2
        ? 'grid-cols-[12rem_repeat(2,minmax(0,1fr))]'
        : activeItemsCount === 3
          ? 'grid-cols-[11rem_repeat(3,minmax(0,1fr))]'
          : 'grid-cols-[10rem_repeat(4,minmax(0,1fr))]';

  const desktopShowcaseGridClass =
    activeItemsCount <= 2
      ? 'grid-cols-2 gap-6'
      : activeItemsCount === 3
        ? 'grid-cols-3 gap-6'
        : 'grid-cols-4 gap-4';

  const mobileColWidthClass =
    activeItemsCount <= 2
      ? 'w-[calc(50%-0.25rem)]'
      : 'w-[46%] sm:w-[46%] md:w-[31%]';

  const showcaseItems: ShowcaseItem[] =
    activeTab === 'properties'
      ? selectedProperties.map((p) => ({
          type: 'properties' as const,
          slug: p.slug,
          title: p.title,
          href: `/property/${p.slug}`,
          image: getPropertyDisplayImage(p),
          statusLabel: PROPERTY_STATUS_AR[p.status] || 'متاح للاستفسار',
          statusClass: propertyStatusClass(p.status),
          location: [p.location.district, p.location.city].filter(Boolean).join('، '),
          specs: [
            { key: 'area', Icon: Ruler, text: formatAreaWithUnit(p.specs.area) },
            { key: 'beds', Icon: Bed, text: `${p.specs.bedrooms} غرف` },
            { key: 'baths', Icon: Bath, text: `${p.specs.bathrooms} حمامات` },
          ],
          priceLabel: 'السعر الإجمالي',
          price: p.pricing.price,
          ctaLabel: 'التفاصيل',
        }))
      : selectedProjects.map((p) => ({
          type: 'projects' as const,
          slug: p.slug,
          title: p.name,
          href: `/projects/${p.slug}`,
          image: getProjectDisplayImage(p),
          statusLabel: PROJECT_STATUS_AR[p.status] || 'مشروع سكني',
          statusClass: projectStatusClass(p.status),
          location: [p.location.district, p.location.city].filter(Boolean).join('، '),
          specs: [
            { key: 'total', Icon: Layers, text: `${p.specs.totalUnits} وحدة` },
            {
              key: 'avail',
              Icon: CheckCircle2,
              text: `${p.specs.availableUnits} متاحة`,
              tone: p.specs.availableUnits > 0 ? 'text-emerald-300' : undefined,
            },
          ],
          priceLabel: 'الأسعار تبدأ من',
          price: p.priceRange.min,
          ctaLabel: 'المشروع',
        }));

  return (
    <main className="min-h-screen bg-[#0D0F12] text-white relative overflow-x-clip font-cairo" dir="rtl">
      {/* 1. Architectural Hero */}
      <section
        data-pf-full-bleed="true"
        className="relative w-full bg-[#0D0F12] pt-20 pb-16 sm:pb-20 overflow-hidden"
      >
        <div className="absolute inset-0 pointer-events-none select-none" aria-hidden="true">
          <Image
            src="/projects/mar-project-showcase.webp"
            alt=""
            aria-hidden="true"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0D0F12]/85 via-[#0D0F12]/65 to-[#0D0F12]" />
        </div>

        <div className="relative z-10 mar-container pt-8 sm:pt-12 pb-6 text-center flex flex-col items-center">
          <span className="inline-flex items-center gap-2 py-2 px-3 sm:px-4 text-xs sm:text-sm font-bold text-[#F7D894] bg-black/60 border border-[#C98A42]/45 rounded-full mb-4 backdrop-blur-sm whitespace-nowrap">
            <ArrowLeftRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#DA9A4E] shrink-0" aria-hidden="true" />
            <span>أداة القرار • مار العقارية</span>
          </span>
          <h1 className="mar-page-title text-[length:var(--pf-type-h1)] font-bold text-white font-heading drop-shadow-[0_4px_20px_rgba(0,0,0,0.65)]">
            المقارنة <span className="text-[#DA9A4E]">الذكية</span>
          </h1>
          <p className="text-[length:var(--pf-type-lead)] text-[#E2E6EE] mt-3 pf-measure mx-auto leading-[1.7] text-balance">
            قارن بين الوحدات والمشاريع في السعر والمساحة والمواصفات، لتتخذ قرار التملك أو الاستثمار بثقة تامة.
          </p>
        </div>

        <div
          className="absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#C98A42]/45 to-transparent pointer-events-none"
          aria-hidden="true"
        />
      </section>

      <div className="relative z-10 mar-container -mt-8 pb-20">
        {/* 2. Unified Dark-Glass Toolbar */}
        <section className="relative z-30 bg-[#15181E]/95 border border-white/15 backdrop-blur-xl shadow-2xl rounded-2xl p-4 sm:p-6 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="grid grid-cols-2 sm:inline-grid sm:grid-cols-2 gap-2 p-1 bg-[#0B0D10] border border-white/10 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('properties');
                  setOnlyDifferences(false);
                }}
                className={`pf-control min-h-[45px] rounded-lg text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors whitespace-nowrap ${
                  activeTab === 'properties'
                    ? 'btn-premium-gold shadow-md'
                    : 'text-[#C6CDD8] hover:text-white bg-transparent'
                }`}
              >
                <Home className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>الوحدات ({selectedProperties.length})</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('projects');
                  setOnlyDifferences(false);
                }}
                className={`pf-control min-h-[45px] rounded-lg text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors whitespace-nowrap ${
                  activeTab === 'projects'
                    ? 'btn-premium-gold shadow-md'
                    : 'text-[#C6CDD8] hover:text-white bg-transparent'
                }`}
              >
                <Building2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>المشاريع ({selectedProjects.length})</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-center lg:justify-end gap-2 sm:gap-3">
              {activeItemsCount >= 2 && (
                <button
                  type="button"
                  onClick={() => setOnlyDifferences((v) => !v)}
                  aria-pressed={onlyDifferences}
                  className={`pf-control min-h-[45px] rounded-xl text-sm font-bold border flex items-center gap-2 cursor-pointer transition-colors ${
                    onlyDifferences
                      ? 'bg-[#C98A42]/20 border-[#C98A42] text-[#F7D894]'
                      : 'bg-white/[0.06] border-white/15 text-[#E2E6EE] hover:border-[#C98A42]/50'
                  }`}
                >
                  <SlidersHorizontal className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>الاختلافات فقط ({diffCount})</span>
                </button>
              )}

              {activeItemsCount < MAX_COMPARE_ITEMS && (
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className="pf-control min-h-[45px] rounded-xl text-sm font-bold bg-white/[0.08] hover:bg-white/[0.14] border border-white/20 text-white flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <Plus className="w-4 h-4 text-[#DA9A4E] shrink-0" aria-hidden="true" />
                  <span>{activeTab === 'properties' ? 'إضافة وحدة' : 'إضافة مشروع'}</span>
                </button>
              )}

              {activeItemsCount > 0 && (
                <>
                  <button
                    type="button"
                    onClick={handleShareCompare}
                    className={`pf-control min-h-[45px] rounded-xl text-sm font-bold border flex items-center gap-2 cursor-pointer transition-colors ${
                      copiedShare
                        ? 'bg-emerald-700 border-emerald-400/50 text-white'
                        : 'bg-white/[0.06] border-white/15 text-[#E2E6EE] hover:border-[#C98A42]/50'
                    }`}
                  >
                    {copiedShare ? (
                      <>
                        <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>تم النسخ</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-4 h-4 text-[#DA9A4E] shrink-0" aria-hidden="true" />
                        <span>مشاركة</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleClearActive}
                    className="pf-control min-h-[45px] rounded-xl text-sm font-bold bg-[#0B0D10] border border-rose-400/35 text-rose-300 hover:bg-rose-500/15 flex items-center gap-2 cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>مسح</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {limitNotice && (
            <div
              role="status"
              className="mt-4 flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-amber-500/10 border border-amber-400/40 text-amber-200 text-sm font-semibold"
            >
              <span>{limitNotice}</span>
              <button
                type="button"
                onClick={() => setLimitNotice(null)}
                aria-label="إغلاق التنبيه"
                className="p-0 w-11 h-11 min-w-[44px] min-h-[44px] rounded-lg hover:bg-white/10 flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {activeTab === 'properties' && suggestedProjectsToAdd.length > 0 && (
            <div className="mt-4 pt-4 border-t border-white/12 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#C6CDD8]">
                مقارنة المشروع أيضا:
              </span>
              {suggestedProjectsToAdd.map((proj) => (
                <button
                  key={proj.slug}
                  type="button"
                  onClick={() => handleToggleProject(proj)}
                  className="pf-control min-h-[44px] rounded-xl bg-[#C98A42]/15 hover:bg-[#C98A42]/25 border border-[#C98A42]/45 text-[#F7D894] text-sm font-bold inline-flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>أضف «{proj.name}» إلى مقارنة المشاريع</span>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* 3. Empty State */}
        {activeItemsCount === 0 ? (
          <section className="bg-[#15181E] border border-white/15 rounded-3xl p-8 sm:p-12 text-center flex flex-col items-center justify-center space-y-6 shadow-xl">
            <div className="w-16 h-16 rounded-2xl bg-[#C98A42]/15 border border-[#C98A42]/45 flex items-center justify-center text-[#DA9A4E]">
              <ArrowLeftRight className="w-8 h-8" aria-hidden="true" />
            </div>
            <div className="space-y-2 max-w-[28rem]">
              <h2 className="text-[length:var(--pf-type-h3)] font-bold text-white font-heading">
                {activeTab === 'properties'
                  ? 'لم تختر وحدات للمقارنة بعد'
                  : 'لم تختر مشاريع للمقارنة بعد'}
              </h2>
              <p className="text-base text-[#C6CDD8] leading-relaxed text-balance">
                اختر حتى 4 {activeTab === 'properties' ? 'وحدات سكنية' : 'مشاريع عقارية'} لمقارنة الأسعار والمساحات والمواصفات جنبا إلى جنب.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 w-full max-w-[34rem] mx-auto">
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="w-full pf-control min-h-[45px] text-sm font-bold btn-premium-gold rounded-full flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{activeTab === 'properties' ? 'اختر وحدات للمقارنة' : 'اختر مشاريع للمقارنة'}</span>
              </button>
              <button
                type="button"
                onClick={handleQuickCompareDefaults}
                className="w-full pf-control min-h-[45px] text-sm font-bold bg-white/[0.08] hover:bg-white/[0.14] border border-white/20 text-white rounded-full flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap transition-colors"
              >
                <Zap className="w-4 h-4 text-[#DA9A4E] shrink-0" aria-hidden="true" />
                <span>مقارنة سريعة لأبرز الخيارات</span>
              </button>
            </div>
          </section>
        ) : (
          <>
            {/* 4A. DESKTOP PANORAMIC SHOWCASE + COMPARISON MATRIX (>= 1024px) */}
            <div className="hidden lg:block space-y-6">
              <div ref={desktopShowcaseRef} className={`grid ${desktopShowcaseGridClass} items-stretch`}>
                {showcaseItems.map((item, index) => (
                  <article
                    key={item.slug}
                    className="group relative bg-[#15181E] border border-white/15 hover:border-[#C98A42]/50 rounded-2xl overflow-hidden transition-colors duration-300 flex flex-col min-w-0 shadow-lg"
                  >
                    <div className="relative w-full h-36 xl:h-40 bg-[#0B0D10] overflow-hidden shrink-0">
                      <Image
                        src={item.image}
                        alt={item.title}
                        fill
                        sizes="(max-width: 1280px) 45vw, 35vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#15181E] via-[#15181E]/55 to-black/35 pointer-events-none" />

                      <div className="absolute top-3 start-3 z-10 flex flex-wrap items-center gap-2 max-w-[calc(100%-4.5rem)]">
                        <span className="px-3 py-1 rounded-full bg-black/85 border border-[#C98A42]/50 text-xs font-bold text-[#F7D894] tabular-nums">
                          #{index + 1}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold text-white ${item.statusClass}`}>
                          {item.statusLabel}
                        </span>
                        {item.location ? (
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-black/85 border border-white/20 text-xs font-semibold text-white/90 truncate max-w-full">
                            <MapPin className="w-3.5 h-3.5 text-[#DA9A4E] shrink-0" aria-hidden="true" />
                            <span className="truncate">{item.location}</span>
                          </span>
                        ) : null}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemove(item.type, item.slug)}
                        aria-label={`إزالة ${item.title}`}
                        className="absolute top-2 end-2 z-10 p-0 w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl bg-black/85 hover:bg-rose-600 border border-white/25 text-white flex items-center justify-center cursor-pointer transition-colors shadow-lg"
                      >
                        <X className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="relative z-10 -mt-8 px-4 pt-3 pb-4 flex-1 flex flex-col justify-between gap-3 text-start">
                      <div className="space-y-1">
                        <Link
                          href={item.href}
                          className="block text-[length:var(--pf-type-lead)] font-bold text-white hover:text-[#F7D894] transition-colors line-clamp-1 leading-snug font-heading"
                        >
                          {item.title}
                        </Link>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-[#C6CDD8]">
                          {item.specs.map(({ key, Icon, text, tone }) => (
                            <span key={key} className={`inline-flex items-center gap-1 tabular-nums ${tone || ''}`}>
                              <Icon className="w-3.5 h-3.5 text-[#DA9A4E] shrink-0" aria-hidden="true" />
                              <span>{text}</span>
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <span className="block text-xs text-[#C6CDD8] leading-tight">{item.priceLabel}</span>
                          <span className="block text-base font-bold text-[#F7D894] tabular-nums whitespace-nowrap mt-1 leading-tight">
                            {item.price > 0 ? (
                              <SarPrice amount={item.price} symbolClassName="text-[#DA9A4E]" />
                            ) : (
                              'عند التواصل'
                            )}
                          </span>
                        </div>
                        <Link
                          href={item.href}
                          className="pf-control min-h-[45px] rounded-xl bg-white/[0.08] hover:bg-white/[0.15] border border-white/20 text-white text-sm font-bold inline-flex items-center justify-center gap-2 shrink-0 whitespace-nowrap transition-colors"
                        >
                          <span>{item.ctaLabel}</span>
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}

                {activeItemsCount === 1 && (
                  <div className="bg-[#15181E]/70 border-2 border-dashed border-[#C98A42]/45 rounded-2xl p-6 flex flex-col items-center justify-center text-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-[#C98A42]/15 border border-[#C98A42]/40 flex items-center justify-center text-[#DA9A4E]">
                      <Plus className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <div className="space-y-1">
                      <span className="block text-[length:var(--pf-type-lead)] font-bold text-white font-heading">
                        {activeTab === 'properties' ? 'أضف وحدة ثانية للمقارنة' : 'أضف مشروعا ثانيا للمقارنة'}
                      </span>
                      <span className="block text-sm text-[#C6CDD8]">
                        قارن حتى {MAX_COMPARE_ITEMS} خيارات جنبا إلى جنب
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPickerOpen(true)}
                      className="pf-control min-h-[45px] rounded-full btn-premium-gold text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{activeTab === 'properties' ? 'اختيار وحدة' : 'اختيار مشروع'}</span>
                    </button>
                  </div>
                )}
              </div>

              {showCompactDesktopBar && (
                <div className="fixed top-20 left-1/2 -translate-x-1/2 w-[min(76vw,1680px)] z-40 bg-[#0D0F12]/95 backdrop-blur-xl py-2 border-b border-[#C98A42]/35 shadow-2xl">
                  <div className={`grid ${desktopGridClass} gap-3 items-stretch`}>
                    <div className="h-16 bg-[#15181E] border border-[#C98A42]/35 rounded-2xl px-4 flex flex-col justify-center text-start">
                      <span className="text-xs font-bold text-[#F7D894] leading-tight">
                        المقارنة الجارية
                      </span>
                      <span className="text-base font-bold text-white leading-tight mt-1 tabular-nums">
                        {activeItemsCount} من {MAX_COMPARE_ITEMS}
                      </span>
                    </div>

                    {showcaseItems.map((item) => (
                      <div
                        key={`ribbon-${item.slug}`}
                        className="h-16 bg-[#15181E] border border-[#C98A42]/40 rounded-2xl px-2 flex items-center justify-between gap-2 min-w-0"
                      >
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-[#0B0D10] shrink-0 border border-white/10">
                            <Image src={item.image} alt={item.title} fill sizes="48px" className="object-cover" />
                          </div>
                          <div className="min-w-0 flex-1 text-start">
                            <Link
                              href={item.href}
                              className="block text-sm font-bold text-white hover:text-[#F7D894] transition-colors truncate leading-snug"
                            >
                              {item.title}
                            </Link>
                            <span className="block text-sm font-bold text-[#F7D894] tabular-nums whitespace-nowrap leading-snug">
                              {item.price > 0 ? (
                                <SarPrice amount={item.price} symbolClassName="text-[#DA9A4E]" />
                              ) : (
                                'عند التواصل'
                              )}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemove(item.type, item.slug)}
                          aria-label={`إزالة ${item.title}`}
                          className="p-0 w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl bg-[#0B0D10] hover:bg-rose-600 border border-white/20 text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                        >
                          <X className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div ref={desktopMatrixRef} className="space-y-6">
                {onlyDifferences && filteredSections.length === 0 && (
                  <div className="bg-[#15181E] border border-white/15 rounded-2xl p-8 text-center">
                    <p className="text-base font-bold text-white">
                      جميع المواصفات المقارنة متطابقة بين العناصر المختارة.
                    </p>
                  </div>
                )}

                {filteredSections.map((section) => (
                  <section
                    key={section.id}
                    className="bg-[#15181E] border border-white/15 rounded-2xl overflow-hidden shadow-lg"
                  >
                    <div className="px-6 py-4 bg-[#1C2029] border-b border-[#C98A42]/25 flex items-center gap-2">
                      <span className="w-1.5 h-4 rounded-full bg-[#C98A42] shrink-0" aria-hidden="true" />
                      <h2 className="text-[length:var(--pf-type-h3)] font-bold text-white font-heading">
                        {section.title}
                      </h2>
                    </div>

                    <div className="divide-y divide-white/10">
                      {section.rows.map((row) => (
                        <div
                          key={row.id}
                          className={`grid ${desktopGridClass} gap-4 items-center px-4 py-4 transition-colors ${
                            row.differs ? 'bg-[#C98A42]/[0.05]' : ''
                          }`}
                        >
                          <div className="text-start pe-2 flex items-center gap-2 min-w-0">
                            {row.differs && (
                              <span className="w-1.5 h-1.5 rounded-full bg-[#DA9A4E] shrink-0" aria-hidden="true" />
                            )}
                            <span className="text-sm font-bold text-[#E2E6EE]">{row.label}</span>
                          </div>

                          {row.cells.map((cell) => (
                            <div
                              key={cell.slug}
                              className="flex flex-col items-center justify-center text-center gap-1 text-base min-w-0 px-2"
                            >
                              {cell.badge && (
                                <span className="inline-block px-3 py-1 rounded-full bg-emerald-700 text-white text-xs font-bold leading-none">
                                  {cell.badge}
                                </span>
                              )}
                              <div className="min-w-0 break-words">{cell.content}</div>
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  </section>
                ))}

                {missingInteractiveMediaNotice && (
                  <div className="bg-[#15181E] border border-white/15 rounded-2xl px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <p className="text-sm font-semibold text-[#E2E6EE] text-center sm:text-start">
                      {missingInteractiveMediaNotice}
                    </p>
                    <a
                      href={buildMarWhatsAppUrl(
                        `السلام عليكم، أرغب في طلب الجولة الافتراضية أو المخططات الهندسية للوحدات المقارنة: ${selectedProperties.map((p) => p.title).join(' ، ')}.`,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pf-control min-h-[45px] text-sm font-bold bg-[#117A42] hover:bg-[#0D6235] text-white rounded-xl inline-flex items-center justify-center gap-2 shrink-0 whitespace-nowrap transition-colors"
                    >
                      <WhatsAppIcon className="w-4 h-4" />
                      <span>اطلبها عبر واتساب</span>
                    </a>
                  </div>
                )}

                <section className="bg-[#15181E] border border-[#C98A42]/35 rounded-2xl p-6 shadow-xl">
                  <div className={`grid ${desktopGridClass} gap-4 items-center`}>
                    <div className="text-start">
                      <span className="text-xs font-bold text-[#F7D894] block">الخطوة التالية</span>
                      <h2 className="text-[length:var(--pf-type-h3)] font-bold text-white font-heading mt-1">
                        اتخاذ القرار
                      </h2>
                    </div>

                    {showcaseItems.map((item) => {
                      const waText =
                        item.type === 'properties'
                          ? `السلام عليكم، قارنت عبر موقع مار العقارية وأرغب في الاستفسار عن: ${item.title} (${formatNumberAr(item.price)} ر.س).`
                          : `السلام عليكم، قارنت عبر موقع مار العقارية وأرغب في الاستفسار عن مشروع: ${item.title}.`;
                      return (
                        <div key={`cta-desktop-${item.slug}`} className="flex flex-col gap-2 min-w-0">
                          <Link
                            href={item.href}
                            className="w-full pf-control min-h-[45px] text-sm font-bold btn-premium-gold rounded-full flex items-center justify-center gap-2"
                          >
                            <span>{item.type === 'properties' ? 'عرض التفاصيل' : 'استعرض المشروع'}</span>
                            <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          </Link>
                          <button
                            type="button"
                            onClick={openInquiry}
                            className="w-full pf-control min-h-[45px] text-sm font-bold bg-white/[0.08] hover:bg-white/[0.15] border border-white/20 text-white rounded-full flex items-center justify-center gap-2 cursor-pointer transition-colors"
                          >
                            <Phone className="w-3.5 h-3.5 text-[#DA9A4E] shrink-0" aria-hidden="true" />
                            <span>حجز معاينة</span>
                          </button>
                          <a
                            href={buildMarWhatsAppUrl(waText)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full pf-control min-h-[45px] text-sm font-bold bg-[#117A42] hover:bg-[#0D6235] text-white rounded-full flex items-center justify-center gap-2 transition-colors"
                          >
                            <WhatsAppIcon className="w-4 h-4" />
                            <span>استفسر واتساب</span>
                          </a>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>
            </div>

            {/* 4B. MOBILE SYNCHRONIZED HORIZONTAL COMPARISON (< 1024px) */}
            <div className="lg:hidden space-y-4">
              {activeItemsCount > 2 && (
                <div className="relative z-10 flex items-center justify-between gap-2 bg-[#15181E] border border-white/15 rounded-2xl px-3 py-2">
                  <span className="text-xs font-bold text-[#F7D894]">
                    اسحب أفقيا للمقارنة بين {activeItemsCount} عناصر
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => nudgeMobileCompare('prev')}
                      aria-label="التمرير للعنصر السابق"
                      className="p-0 w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl bg-[#0B0D10] border border-[#C98A42]/35 hover:border-[#C98A42] text-[#F7D894] flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => nudgeMobileCompare('next')}
                      aria-label="التمرير للعنصر التالي"
                      className="p-0 w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl bg-[#0B0D10] border border-[#C98A42]/35 hover:border-[#C98A42] text-[#F7D894] flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              <div ref={mobileShowcaseRef}>
                <div
                  ref={registerMobileTrack('showcase')}
                  onScroll={handleMobileTrackScroll}
                  className="relative z-10 flex items-stretch gap-2 overflow-x-auto scrollbar-none pb-1"
                >
                  {showcaseItems.map((item, index) => (
                    <article
                      key={`mobile-showcase-${item.slug}`}
                      className={`${mobileColWidthClass} shrink-0 relative bg-[#15181E] border border-white/15 rounded-2xl overflow-hidden flex flex-col min-w-0`}
                    >
                      <div className="relative w-full h-24 sm:h-28 bg-[#0B0D10] overflow-hidden shrink-0">
                        <Image
                          src={item.image}
                          alt={item.title}
                          fill
                          sizes="(max-width: 640px) 48vw, 33vw"
                          className="object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#15181E] via-[#15181E]/45 to-black/30 pointer-events-none" />

                        <span className="absolute top-2 start-2 z-10 px-2 py-1 rounded-full bg-black/85 border border-[#C98A42]/50 text-xs font-bold text-[#F7D894] tabular-nums leading-none">
                          #{index + 1}
                        </span>

                        <button
                          type="button"
                          onClick={() => handleRemove(item.type, item.slug)}
                          aria-label={`إزالة ${item.title}`}
                          className="absolute top-1 end-1 z-10 p-0 w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl bg-black/85 border border-white/25 text-white flex items-center justify-center cursor-pointer"
                        >
                          <X className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="p-3 flex-1 flex flex-col justify-between gap-2 text-start">
                        <div className="space-y-1 min-w-0">
                          <span className="block text-xs text-[#C6CDD8] truncate">
                            {item.location}
                          </span>
                          <Link
                            href={item.href}
                            className="block text-sm font-bold text-white hover:text-[#F7D894] transition-colors line-clamp-2 leading-snug font-heading"
                          >
                            {item.title}
                          </Link>
                        </div>

                        <div className="pt-2 border-t border-white/10 space-y-2">
                          <span className="block text-sm font-bold text-[#F7D894] tabular-nums whitespace-nowrap">
                            {item.price > 0 ? (
                              <SarPrice amount={item.price} symbolClassName="text-[#DA9A4E]" />
                            ) : (
                              'عند التواصل'
                            )}
                          </span>
                          <Link
                            href={item.href}
                            className="w-full pf-control min-h-[45px] rounded-xl bg-white/[0.08] border border-white/20 text-white text-sm font-bold inline-flex items-center justify-center gap-1 whitespace-nowrap"
                          >
                            <span>{item.ctaLabel}</span>
                            <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  ))}

                  {activeItemsCount === 1 && (
                    <div className="w-[calc(50%-0.25rem)] shrink-0 bg-[#15181E]/70 border-2 border-dashed border-[#C98A42]/45 rounded-2xl p-3 flex flex-col items-center justify-center gap-3 text-center">
                      <span className="text-xs font-bold text-[#E2E6EE]">
                        {activeTab === 'properties' ? 'أضف وحدة ثانية للمقارنة' : 'أضف مشروعا ثانيا'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setPickerOpen(true)}
                        className="pf-control min-h-[45px] rounded-full btn-premium-gold text-sm font-bold inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                      >
                        <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>إضافة</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {showMobileStickyBar && activeItemsCount >= 2 && (
                <div className="fixed top-16 inset-x-0 z-40 px-4 sm:px-6 bg-[#0D0F12]/95 backdrop-blur-xl py-2 border-b border-[#C98A42]/30 shadow-xl">
                  <div
                    ref={registerMobileTrack('sticky-pin')}
                    onScroll={handleMobileTrackScroll}
                    className="flex items-stretch gap-2 overflow-x-auto scrollbar-none"
                  >
                    {showcaseItems.map((item, pos) => (
                      <div
                        key={`pin-${item.slug}`}
                        className={`${mobileColWidthClass} shrink-0 h-12 bg-[#15181E] border border-[#C98A42]/40 rounded-xl px-2 flex items-center gap-2 min-w-0`}
                      >
                        <div className="relative w-8 h-8 rounded-lg overflow-hidden bg-[#0B0D10] shrink-0 border border-white/10">
                          <Image src={item.image} alt={item.title} fill sizes="32px" className="object-cover" />
                        </div>
                        <div className="min-w-0 flex-1 text-start">
                          <span className="block text-xs font-bold text-white truncate leading-tight">
                            #{pos + 1} {item.title}
                          </span>
                          <span className="block text-xs font-bold text-[#F7D894] tabular-nums whitespace-nowrap leading-tight mt-1">
                            {item.price > 0 ? (
                              <SarPrice amount={item.price} symbolClassName="text-[#DA9A4E]" />
                            ) : (
                              'عند التواصل'
                            )}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div ref={mobileMatrixRef} className="space-y-4">
                {onlyDifferences && filteredSections.length === 0 && (
                  <div className="bg-[#15181E] border border-white/15 rounded-2xl p-6 text-center">
                    <p className="text-base font-bold text-white">
                      جميع المواصفات المقارنة متطابقة بين العناصر المختارة.
                    </p>
                  </div>
                )}

                {filteredSections.map((section) => (
                  <section key={section.id} className="space-y-3">
                    <div className="flex items-center gap-2 px-1">
                      <span className="w-1.5 h-4 rounded-full bg-[#C98A42] shrink-0" aria-hidden="true" />
                      <h2 className="text-[length:var(--pf-type-h3)] font-bold text-white font-heading">
                        {section.title}
                      </h2>
                    </div>

                    <div className="space-y-3">
                      {section.rows.map((row) => (
                        <div
                          key={row.id}
                          className={`bg-[#15181E] rounded-2xl overflow-hidden border ${
                            row.differs ? 'border-[#C98A42]/45' : 'border-white/15'
                          }`}
                        >
                          <div className="flex items-center justify-center gap-2 py-2 px-3 bg-[#1C2029] border-b border-white/10">
                            {row.differs && (
                              <span className="w-1.5 h-1.5 rounded-full bg-[#DA9A4E] shrink-0" aria-hidden="true" />
                            )}
                            <span className="text-xs font-bold text-[#F7D894]">
                              {row.label}
                            </span>
                          </div>

                          <div
                            ref={registerMobileTrack(`row-${section.id}-${row.id}`)}
                            onScroll={handleMobileTrackScroll}
                            className="flex items-stretch gap-2 overflow-x-auto scrollbar-none p-2"
                          >
                            {row.cells.map((cell) => (
                              <div
                                key={cell.slug}
                                className={`${mobileColWidthClass} shrink-0 flex flex-col items-center justify-center text-center gap-1 text-sm sm:text-base min-w-0 px-2 py-2 rounded-xl bg-[#0B0D10]/70 border border-white/10`}
                              >
                                {cell.badge && (
                                  <span className="inline-block px-2 py-1 rounded-full bg-emerald-700 text-white text-xs font-bold leading-none">
                                    {cell.badge}
                                  </span>
                                )}
                                <div className="min-w-0 break-words">{cell.content}</div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                ))}

                {missingInteractiveMediaNotice && (
                  <div className="bg-[#15181E] border border-white/15 rounded-2xl p-4 flex flex-col items-center gap-3 text-center">
                    <p className="text-sm font-semibold text-[#E2E6EE]">
                      {missingInteractiveMediaNotice}
                    </p>
                    <a
                      href={buildMarWhatsAppUrl(
                        `السلام عليكم، أرغب في طلب الجولة الافتراضية أو المخططات الهندسية للوحدات المقارنة: ${selectedProperties.map((p) => p.title).join(' ، ')}.`,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full pf-control min-h-[45px] text-sm font-bold bg-[#117A42] hover:bg-[#0D6235] text-white rounded-xl inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <WhatsAppIcon className="w-4 h-4" />
                      <span>اطلبها عبر واتساب</span>
                    </a>
                  </div>
                )}

                <section className="space-y-3 pt-2">
                  <div className="flex items-center gap-2 px-1">
                    <span className="w-1.5 h-4 rounded-full bg-[#C98A42] shrink-0" aria-hidden="true" />
                    <h2 className="text-[length:var(--pf-type-h3)] font-bold text-white font-heading">
                      اتخاذ القرار
                    </h2>
                  </div>

                  <div
                    ref={registerMobileTrack('ctas')}
                    onScroll={handleMobileTrackScroll}
                    className="flex items-stretch gap-2 overflow-x-auto scrollbar-none"
                  >
                    {showcaseItems.map((item, idx) => {
                      const waText =
                        item.type === 'properties'
                          ? `السلام عليكم، قارنت عبر موقع مار العقارية وأرغب في الاستفسار عن: ${item.title} (${formatNumberAr(item.price)} ر.س).`
                          : `السلام عليكم، قارنت عبر موقع مار العقارية وأرغب في الاستفسار عن مشروع: ${item.title}.`;
                      return (
                        <div
                          key={`cta-${item.slug}`}
                          className={`${mobileColWidthClass} shrink-0 bg-[#15181E] border border-white/15 rounded-2xl p-3 flex flex-col gap-2 min-w-0`}
                        >
                          <span className="block text-xs font-bold text-[#F7D894] text-center line-clamp-1 mb-1">
                            #{idx + 1} {item.title}
                          </span>
                          <Link
                            href={item.href}
                            className="w-full pf-control min-h-[45px] text-sm font-bold btn-premium-gold rounded-xl flex items-center justify-center gap-1 whitespace-nowrap"
                          >
                            <span>{item.ctaLabel}</span>
                            <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          </Link>
                          <button
                            type="button"
                            onClick={openInquiry}
                            className="w-full pf-control min-h-[45px] text-sm font-bold bg-white/[0.08] border border-white/20 text-white rounded-xl flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                          >
                            <Phone className="w-3.5 h-3.5 text-[#DA9A4E] shrink-0" aria-hidden="true" />
                            <span>معاينة</span>
                          </button>
                          <a
                            href={buildMarWhatsAppUrl(waText)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full pf-control min-h-[45px] text-sm font-bold bg-[#117A42] hover:bg-[#0D6235] text-white rounded-xl flex items-center justify-center gap-1 transition-colors whitespace-nowrap"
                          >
                            <WhatsAppIcon className="w-3.5 h-3.5" />
                            <span>واتساب</span>
                          </a>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>
            </div>
          </>
        )}
      </div>

      <ComparePickerModal
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        type={activeTab}
        allProperties={allProperties}
        allProjects={allProjects}
        selectedSlugs={activeTab === 'properties' ? propertySlugs : projectSlugs}
        onToggleProperty={handleToggleProperty}
        onToggleProject={handleToggleProject}
      />
    </main>
  );
}
