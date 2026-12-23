// src/lib/compareUtils.ts
import type { Property, Project } from '@/lib/mockData';
import { normalizePropertyFeatures } from '@/lib/propertyFeatures';

export const MAX_COMPARE_ITEMS = 4;
export const PROJECT_FALLBACK_IMAGE = '/projects/mar-project-showcase.webp';

export const PROPERTY_TYPE_AR: Record<Property['type'], string> = {
  apartment: 'شقة سكنية',
  villa: 'فيلا مستقلة',
  annex: 'ملحق روف',
  penthouse: 'بنتهاوس فاخر',
  duplex: 'دوبلكس',
};

export const PROPERTY_STATUS_AR: Record<string, string> = {
  available: 'متاح للبيع',
  reserved: 'محجوز',
  sold: 'مباع',
  coming_soon: 'طرح مرتقب',
};

export const PROJECT_STATUS_AR: Record<string, string> = {
  completed: 'مكتمل وجاهز',
  under_construction: 'تحت الإنشاء',
  upcoming: 'طرح مرتقب',
};

export const DIRECTION_AR: Record<string, string> = {
  north: 'شمالية',
  south: 'جنوبية',
  east: 'شرقية',
  west: 'غربية',
  corner: 'زاوية (واجهتان)',
};

export function getPropertyFallbackImage(type: Property['type']): string {
  switch (type) {
    case 'villa':
      return '/properties/villa.webp';
    case 'penthouse':
    case 'annex':
    case 'duplex':
      return '/properties/penthouse.webp';
    default:
      return '/properties/apartment.webp';
  }
}

export function getPropertyDisplayImage(property: Property): string {
  return (
    property.media.thumbnail?.trim() ||
    property.media.images?.[0]?.trim() ||
    getPropertyFallbackImage(property.type)
  );
}

export function getProjectDisplayImage(project: Project): string {
  return (
    project.media.hero?.trim() ||
    project.media.gallery?.[0]?.trim() ||
    PROJECT_FALLBACK_IMAGE
  );
}

export function formatNumberAr(value: number): string {
  return new Intl.NumberFormat('en-US').format(Math.round(value));
}

export function formatAreaWithUnit(area: number): string {
  if (!area || area <= 0) return '—';
  return `${formatNumberAr(area)} م²`;
}

export function computeReconciledPricePerMeter(price?: number, area?: number): number {
  if (!price || price <= 0 || !area || area <= 0) return 0;
  return Math.round(price / area);
}

export function buildMarWhatsAppUrl(message: string): string {
  return `https://wa.me/966568526666?text=${encodeURIComponent(message)}`;
}

export function getNormalizedNonParkingAmenities(features?: string[]): string[] {
  return normalizePropertyFeatures(features).filter((label) => label !== 'موقف خاص');
}

export function getUniqueMinSlug<T extends { slug: string }>(
  items: T[],
  extractor: (item: T) => number | undefined | null,
): string | null {
  const valid = items
    .map((item) => ({ slug: item.slug, val: extractor(item) }))
    .filter(
      (entry): entry is { slug: string; val: number } =>
        typeof entry.val === 'number' && Number.isFinite(entry.val) && entry.val > 0,
    );

  if (valid.length < 2) return null;
  const minVal = Math.min(...valid.map((v) => v.val));
  const winners = valid.filter((v) => v.val === minVal);
  return winners.length === 1 ? winners[0].slug : null;
}

export function getUniqueMaxSlug<T extends { slug: string }>(
  items: T[],
  extractor: (item: T) => number | undefined | null,
): string | null {
  const valid = items
    .map((item) => ({ slug: item.slug, val: extractor(item) }))
    .filter(
      (entry): entry is { slug: string; val: number } =>
        typeof entry.val === 'number' && Number.isFinite(entry.val) && entry.val > 0,
    );

  if (valid.length < 2) return null;
  const maxVal = Math.max(...valid.map((v) => v.val));
  const winners = valid.filter((v) => v.val === maxVal);
  return winners.length === 1 ? winners[0].slug : null;
}

export interface PropertyWinners {
  lowestPrice: string | null;
  lowestPerMeter: string | null;
  largestArea: string | null;
  mostBedrooms: string | null;
}

export function computePropertyWinners(items: Property[]): PropertyWinners {
  return {
    lowestPrice: getUniqueMinSlug(items, (p) => p.pricing.price),
    lowestPerMeter: getUniqueMinSlug(items, (p) =>
      computeReconciledPricePerMeter(p.pricing.price, p.specs.area),
    ),
    largestArea: getUniqueMaxSlug(items, (p) => p.specs.area),
    mostBedrooms: getUniqueMaxSlug(items, (p) => p.specs.bedrooms),
  };
}

export interface ProjectWinners {
  lowestStartPrice: string | null;
  mostAvailable: string | null;
  mostTotalUnits: string | null;
}

export function computeProjectWinners(items: Project[]): ProjectWinners {
  return {
    lowestStartPrice: getUniqueMinSlug(items, (p) => p.priceRange.min),
    mostAvailable: getUniqueMaxSlug(items, (p) => p.specs.availableUnits),
    mostTotalUnits: getUniqueMaxSlug(items, (p) => p.specs.totalUnits),
  };
}

export function valuesDiffer(
  values: Array<string | number | boolean | undefined | null>,
): boolean {
  if (values.length < 2) return false;
  const normalized = values.map((v) =>
    v === undefined || v === null || v === '' ? '—' : String(v).trim(),
  );
  return new Set(normalized).size > 1;
}
