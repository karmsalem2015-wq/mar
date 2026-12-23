import type { Metadata } from 'next';
import { BRAND } from '@/config/brand';
import type { Property } from '@/lib/mockData';
import type { SiteSettingsData } from '@/app/actions/settings';

export const SITE_URL = 'https://mar-ksa.com';
export const DEFAULT_SHARE_IMAGE = `${SITE_URL}/hero-bg-luxury.webp`;
export const FAL_LICENSE_NUMBER = '1200003346';

const ARABIC_MARKS_RE = /[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/g;
const WHITESPACE_RE = /[\s\u00a0\u200b\u200c\u200d]+/g;

export function cleanText(value?: string | null): string {
  if (!value) return '';
  return value.replace(WHITESPACE_RE, ' ').trim();
}

export function stripArabicMarks(value?: string | null): string {
  return cleanText((value ?? '').replace(ARABIC_MARKS_RE, ''));
}

export function stripTrailingBrand(value: string): string {
  return cleanText(value)
    .replace(/\s*[|•—–-]\s*(?:شركة\s+)?مار\s+العقارية\s*$/u, '')
    .trim();
}

export function toAbsoluteUrl(pathOrUrl?: string | null): string {
  const cleaned = cleanText(pathOrUrl);
  if (!cleaned) return SITE_URL;
  if (/^https?:\/\//i.test(cleaned)) {
    return cleaned;
  }
  const normalizedPath = cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
  return new URL(normalizedPath, SITE_URL).toString();
}

export function formatSeoDescription(
  raw: string | null | undefined,
  fallback: string,
  maxLength = 160,
): string {
  const candidate = stripArabicMarks(raw);
  const chosen = candidate.length >= 70 ? candidate : stripArabicMarks(fallback);
  if (chosen.length <= maxLength) {
    return chosen;
  }
  const sliced = chosen.slice(0, maxLength - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).trim()}.`;
}

export interface PageMetadataOptions {
  title: string;
  description: string;
  path: string;
  image?: string | null;
  noIndex?: boolean;
  absoluteTitle?: boolean;
  type?: 'website' | 'article';
}

export function buildPageMetadata({
  title,
  description,
  path,
  image,
  noIndex = false,
  absoluteTitle = false,
  type = 'website',
}: PageMetadataOptions): Metadata {
  const normalizedTitle = absoluteTitle
    ? cleanText(title)
    : stripTrailingBrand(title);
  const fullTitle = absoluteTitle
    ? normalizedTitle
    : `${normalizedTitle} | ${BRAND.nameAr}`;
  const cleanDescription = stripArabicMarks(description);
  const canonical = toAbsoluteUrl(path);
  const absoluteImage = image ? toAbsoluteUrl(image) : DEFAULT_SHARE_IMAGE;

  return {
    title: absoluteTitle ? { absolute: normalizedTitle } : normalizedTitle,
    description: cleanDescription,
    alternates: {
      canonical,
    },
    openGraph: {
      title: fullTitle,
      description: cleanDescription,
      url: canonical,
      siteName: BRAND.nameAr,
      locale: 'ar_SA',
      type,
      images: [
        {
          url: absoluteImage,
          alt: normalizedTitle,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description: cleanDescription,
      images: [absoluteImage],
    },
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: false,
          },
        }
      : {}),
  };
}

export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function buildOrganizationJsonLd(
  settings?: SiteSettingsData | null,
): Record<string, unknown> {
  const socialSource = settings?.social;
  const sameAsCandidates = [
    socialSource?.instagram || BRAND.social.instagram,
    socialSource?.x || BRAND.social.x,
    socialSource?.facebook || BRAND.social.facebook,
    socialSource?.youtube || BRAND.social.youtube,
    socialSource?.linkedin,
    socialSource?.tiktok,
    socialSource?.snapchat,
  ];
  const sameAs = Array.from(
    new Set(
      sameAsCandidates
        .map((url) => cleanText(url))
        .filter((url) => /^https?:\/\//i.test(url)),
    ),
  );

  const phone = cleanText(
    settings?.contact?.unifiedNumber || BRAND.contact.primaryPhone.tel,
  );
  const email = cleanText(
    settings?.contact?.companyEmail || BRAND.contact.email,
  );
  const streetAddress = stripArabicMarks(
    settings?.contact?.address || BRAND.contact.cityAr,
  );

  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: BRAND.nameAr,
    alternateName: BRAND.nameEn,
    url: SITE_URL,
    logo: toAbsoluteUrl('/heder-logo.webp'),
    description: stripArabicMarks(BRAND.storyAr),
    telephone: phone.startsWith('+') ? phone : BRAND.contact.primaryPhone.tel,
    email,
    address: {
      '@type': 'PostalAddress',
      streetAddress,
      addressLocality: 'جدة',
      addressCountry: 'SA',
    },
    contactPoint: [
      {
        '@type': 'ContactPoint',
        telephone: BRAND.contact.primaryPhone.tel,
        contactType: 'sales',
        areaServed: 'SA',
        availableLanguage: ['ar'],
      },
    ],
    identifier: {
      '@type': 'PropertyValue',
      propertyID: 'REGA_FAL_LICENSE',
      name: 'رخصة فال للوساطة والتسويق العقاري',
      value: FAL_LICENSE_NUMBER,
    },
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

export interface BreadcrumbItemInput {
  name: string;
  path: string;
}

export function buildBreadcrumbJsonLd(
  items: BreadcrumbItemInput[],
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: stripArabicMarks(item.name),
      item: toAbsoluteUrl(item.path),
    })),
  };
}

export interface ItemListEntryInput {
  name: string;
  path: string;
  image?: string | null;
}

export function buildItemListJsonLd(
  name: string,
  path: string,
  items: ItemListEntryInput[],
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: stripArabicMarks(name),
    url: toAbsoluteUrl(path),
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: stripArabicMarks(item.name),
      url: toAbsoluteUrl(item.path),
      ...(item.image ? { image: toAbsoluteUrl(item.image) } : {}),
    })),
  };
}

function mapPropertyAvailability(status: Property['status']): string {
  switch (status) {
    case 'available':
      return 'https://schema.org/InStock';
    case 'sold':
      return 'https://schema.org/SoldOut';
    case 'reserved':
      return 'https://schema.org/LimitedAvailability';
    case 'coming_soon':
      return 'https://schema.org/PreOrder';
    default:
      return 'https://schema.org/InStock';
  }
}

export function buildRealEstateListingJsonLd(
  property: Property,
  path: string,
  images?: string[],
): Record<string, unknown> {
  const url = toAbsoluteUrl(path);
  const rawImages =
    images && images.length > 0
      ? images
      : [property.media.thumbnail, ...(property.media.images || [])].filter(
          Boolean,
        );
  const absoluteImages =
    rawImages.length > 0
      ? rawImages.map((img) => toAbsoluteUrl(img))
      : [DEFAULT_SHARE_IMAGE];

  const addressLocality = cleanText(property.location.city) || 'جدة';
  const addressRegion = cleanText(property.location.district);
  const streetAddress = cleanText(property.location.address);

  const about: Record<string, unknown> = {
    '@type': property.specs.bedrooms > 0 ? 'Apartment' : 'Accommodation',
    name: stripArabicMarks(property.title),
    address: {
      '@type': 'PostalAddress',
      addressLocality,
      ...(addressRegion ? { addressRegion } : {}),
      ...(streetAddress ? { streetAddress } : {}),
      addressCountry: 'SA',
    },
  };

  if (property.specs.bedrooms > 0) {
    about.numberOfRooms = property.specs.bedrooms;
  }
  if (property.specs.bathrooms > 0) {
    about.numberOfBathroomsTotal = property.specs.bathrooms;
  }
  if (property.specs.area > 0) {
    about.floorSize = {
      '@type': 'QuantitativeValue',
      value: property.specs.area,
      unitCode: 'MTK',
    };
  }

  const offers: Record<string, unknown> = {
    '@type': 'Offer',
    priceCurrency: property.pricing.currency || 'SAR',
    availability: mapPropertyAvailability(property.status),
    url,
  };
  if (property.pricing.price > 0) {
    offers.price = property.pricing.price;
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: stripArabicMarks(property.title),
    url,
    description: stripArabicMarks(property.description || property.title),
    ...(property.publishedAt ? { datePosted: property.publishedAt } : {}),
    image: absoluteImages,
    about,
    offers,
  };
}
