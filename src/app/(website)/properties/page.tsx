// src/app/properties/page.tsx
'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import type { Property } from '@/lib/mockData';
import { getPublicPropertiesList } from '@/app/actions/properties';
import { USE_DATABASE } from '@/config/brand';
import { normalizeProperty } from '@/lib/normalizers';
import PropertyCard from '@/components/property/PropertyCard';
import CustomSelect from '@/components/ui/CustomSelect';
import RTLContinuousCarousel from '@/components/ui/RTLContinuousCarousel';
import { SarPrice } from '@/components/ui/SaudiRiyalSymbol';
import { getPropertyFeatureMeta, normalizePropertyFeatures } from '@/lib/propertyFeatures';
import { useInquiryStore } from '@/store/useInquiryStore';
import {
  LUXURY_EASE,
  RevealEyebrow,
  RevealTitle,
  RevealText,
} from '@/components/motion/LuxuryMotion';
import {
  Search,
  MapPin,
  Building2,
  Ruler,
  Bed,
  Bath,
  LayoutGrid,
  List,
  SlidersHorizontal,
  TableProperties,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Phone,
  MessageCircle,
  X,
  Check,
  Building,
  RotateCcw,
  Sliders,
  Filter,
  Calendar,
  Compass
} from 'lucide-react';

// Sub-component for horizontal detailed card view
const DetailedPropertyCard = ({ property, openInquiry, index = 0 }: { property: Property; openInquiry: () => void; index?: number }) => {
  let typeLabel = '';
  if (property.type === 'apartment') typeLabel = 'شقة سكنية';
  else if (property.type === 'villa') typeLabel = 'فيلا مستقلة';
  else if (property.type === 'annex') typeLabel = 'ملحق روف';
  else if (property.type === 'penthouse') typeLabel = 'بنتهاوس فاخر';
  else if (property.type === 'duplex') typeLabel = 'دوبلكس';

  const fallbackImage = property.type === 'villa' ? '/properties/villa.webp' : ['penthouse', 'annex', 'duplex'].includes(property.type) ? '/properties/penthouse.webp' : '/properties/apartment.webp';
  const hasRealImage = Boolean(property.media.thumbnail || property.media.images?.[0]);
  const displayImage = property.media.thumbnail || property.media.images?.[0] || fallbackImage;

  const formatArea = (area: number) => {
    return `${new Intl.NumberFormat('en-US').format(area)} م²`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some', margin: '0px 0px -15% 0px' }}
      transition={{ duration: 0.42, delay: (index % 3) * 0.06, ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex flex-col lg:flex-row mar-card-featured rounded-[1.75rem] overflow-hidden transition-[border-color,box-shadow] duration-300 font-cairo"
    >
      <div
        className="mar-card-hairline absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#C98A42]/90 to-transparent z-20"
        aria-hidden="true"
      />

      {/* Image Block */}
      <div className="relative w-full lg:w-[35%] aspect-[16/10] lg:aspect-auto lg:min-h-[280px] overflow-hidden bg-[#14171D]">
        <div
          data-pf-overlap-ok="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0B0D10]/70 via-[#0B0D10]/14 to-transparent z-10"
          aria-hidden="true"
        />
        <Image
          src={displayImage}
          alt={property.title}
          fill
          loading="lazy"
          sizes="(max-width: 1024px) 100vw, 35vw"
          data-pf-overlap-ok="true"
          className="object-cover transition-transform duration-700 group-hover:scale-105 z-0"
        />
        {property.status && ['available', 'sold', 'reserved', 'coming_soon'].includes(property.status) ? (
          <div className="absolute top-4 start-4 z-20">
            <span className="mar-glass-badge inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-full shadow-sm font-cairo">
              <span
                className={`size-1.5 rounded-full ${
                  property.status === 'available'
                    ? 'bg-emerald-400'
                    : property.status === 'sold'
                      ? 'bg-rose-400'
                      : property.status === 'reserved'
                        ? 'bg-[#DA9A4E]'
                        : 'bg-[#DA9A4E]'
                }`}
                aria-hidden="true"
              />
              <span>
                {property.status === 'available' ? 'متاح للبيع' : property.status === 'sold' ? 'مباع' : property.status === 'reserved' ? 'محجوز' : 'قريباً'}
              </span>
            </span>
          </div>
        ) : null}
        {!hasRealImage && (
          <div className="absolute top-4 end-4 z-20">
            <span className="mar-glass-badge px-2.5 py-1 text-xs font-medium text-white/90 rounded-full font-cairo">صورة توضيحية</span>
          </div>
        )}
      </div>

      {/* Info Block */}
      <div className="flex-1 p-4 sm:p-6 md:p-8 flex flex-col text-right justify-between">
        <div>
          <div className="flex flex-wrap justify-between items-start gap-3 sm:gap-4 mb-2.5">
            <div>
              <div className="flex items-center gap-1.5 mb-1.5 min-w-0 text-[12px] font-medium text-[#646B78]">
                <Building2 className="w-3.5 h-3.5 text-[#945E24]/85 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span className="truncate">{property.project.name}</span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-[#111315] leading-tight font-almarai group-hover:text-[#945E24] transition-colors">
                {property.title}
              </h3>
            </div>
            <div className="text-right lg:text-left">
              <span className="text-xs mar-text-meta block mb-0.5 font-cairo">السعر الإجمالي</span>
              <span className="text-lg sm:text-xl font-bold text-[#111315] font-almarai">
                <SarPrice amount={property.pricing.price} symbolClassName="text-[#945E24]" />
              </span>
              {property.pricing.pricePerMeter > 0 && (
                <span className="block text-xs mar-text-meta mt-0.5 font-mono tabular-nums">
                  (<SarPrice amount={property.pricing.pricePerMeter} suffix="/ م²" symbolClassName="text-[#945E24]" />)
                </span>
              )}
            </div>
          </div>

          {/* Location */}
          <div className="flex items-center gap-1.5 text-[13px] sm:text-sm mar-text-meta mb-3">
            <MapPin className="w-3.5 h-3.5 text-[#945E24] shrink-0" aria-hidden="true" />
            <span>{property.location.address}</span>
          </div>

          {/* Description */}
          {property.description?.trim() ? (
            <p className="text-[15px] sm:text-base mar-text-body leading-[1.72] mb-4 line-clamp-2 font-cairo">
              {property.description}
            </p>
          ) : null}

          {/* Specifications Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E8E0D1] p-3.5 rounded-2xl mar-spec-tray mb-5 text-xs text-center">
            <div className="flex flex-col items-center justify-center gap-1 py-1 sm:py-0">
              <span className="text-xs mar-text-meta">المساحة</span>
              <div className="flex items-center gap-1 font-bold text-[#111315] font-mono tabular-nums">
                <Ruler className="w-3.5 h-3.5 text-[#945E24]" strokeWidth={1.75} aria-hidden="true" />
                <span>{formatArea(property.specs.area)}</span>
              </div>
            </div>
            <div className="flex flex-col items-center justify-center gap-1 py-1 sm:py-0">
              <span className="text-xs mar-text-meta">الغرف</span>
              <div className="flex items-center gap-1 font-bold text-[#111315] font-mono tabular-nums">
                <Bed className="w-3.5 h-3.5 text-[#945E24]" strokeWidth={1.75} aria-hidden="true" />
                <span>{property.specs.bedrooms}</span>
              </div>
            </div>
            <div className="flex flex-col items-center justify-center gap-1 py-1 sm:py-0">
              <span className="text-xs mar-text-meta">الحمامات</span>
              <div className="flex items-center gap-1 font-bold text-[#111315] font-mono tabular-nums">
                <Bath className="w-3.5 h-3.5 text-[#945E24]" strokeWidth={1.75} aria-hidden="true" />
                <span>{property.specs.bathrooms}</span>
              </div>
            </div>
            <div className="flex flex-col items-center justify-center gap-1 py-1 sm:py-0">
              <span className="text-xs mar-text-meta">الفئة</span>
              <span className="font-bold text-[#945E24] font-cairo">{typeLabel}</span>
            </div>
          </div>

          {/* Features */}
          {(() => {
            const normalizedFeatures = normalizePropertyFeatures(property.specs.features).slice(0, 4);
            if (normalizedFeatures.length === 0) return null;
            return (
              <div className="grid grid-cols-2 sm:grid-cols-4 auto-rows-fr gap-2 items-stretch mb-6">
                {normalizedFeatures.map((feat) => {
                  const { label, icon: FeatureIcon } = getPropertyFeatureMeta(feat);
                  return (
                    <span
                      key={feat}
                      className="flex w-full h-full min-h-[38px] items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-[#2E333B] mar-spec-tray rounded-xl font-cairo text-center"
                    >
                      <FeatureIcon className="w-3.5 h-3.5 shrink-0 text-[#945E24]" strokeWidth={1.75} aria-hidden="true" />
                      <span>{label}</span>
                    </span>
                  );
                })}
              </div>
            );
          })()}
        </div>

        {/* Footer Actions */}
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-stretch sm:items-center gap-2 sm:gap-3 pt-4 border-t border-[#EFE9DC] mt-auto">
          <button
            type="button"
            onClick={openInquiry}
            className="w-full sm:w-auto min-h-[42px] py-2.5 px-4 sm:px-6 text-xs font-bold btn-mar-black rounded-xl flex items-center justify-center gap-1.5 cursor-pointer font-almarai shadow-sm"
          >
            <span>طلب معاينة خاصة</span>
          </button>

          <a
            href={`https://wa.me/966568526666?text=${encodeURIComponent(`السلام عليكم، أريد الاستفسار عن الوحدة العقارية: ${property.title}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[42px] py-2.5 px-4 text-xs font-bold bg-[#117A42] hover:bg-[#0D6235] text-white rounded-xl transition-colors flex items-center justify-center gap-1.5 font-almarai shadow-sm"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>واتساب</span>
          </a>

          <a
            href="tel:+966568526666"
            className="min-h-[42px] py-2.5 px-4 text-xs font-bold bg-gray-100 hover:bg-[#111315] hover:text-[#DA9A4E] text-brand-black border border-gray-200 hover:border-[#C98A42] rounded-xl transition-colors flex items-center justify-center gap-1.5 font-almarai"
          >
            <Phone className="w-4 h-4 text-[#945E24]" aria-hidden="true" />
            <span>اتصال</span>
          </a>

          <Link
            href={`/property/${property.slug}`}
            prefetch={false}
            className="col-span-2 sm:col-span-1 sm:ms-auto w-full sm:w-auto min-h-[42px] py-2.5 px-3 text-xs font-bold text-gray-700 hover:text-[#945E24] transition-colors flex items-center justify-center gap-1 font-almarai"
          >
            <span>عرض التفاصيل</span>
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default function PropertiesPage() {
  const PAGE_SIZE = 24;
  const [dbProperties, setDbProperties] = useState<Property[]>([]);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [isLoadingRemaining, setIsLoadingRemaining] = useState(USE_DATABASE);
  const [loadedPropertyCount, setLoadedPropertyCount] = useState(0);

  useEffect(() => {
    if (!USE_DATABASE) return;
    async function loadData() {
      try {
        const propsData = await getPublicPropertiesList();
        if (propsData && propsData.length > 0) {
          const normalized = propsData.map(normalizeProperty);
          setDbProperties(normalized);
          setLoadedPropertyCount(normalized.length);
        }
      } catch (e) {
        console.error('Error loading properties page data:', e);
      } finally {
        setIsLoadingRemaining(false);
      }
    }
    loadData();
  }, []);

  const shouldReduceMotion = useReducedMotion();
  const openInquiry = useInquiryStore((state) => state.open);

  // Layout switcher state
  const [viewMode, setViewMode] = useState<'grid' | 'detailed' | 'carousel' | 'table'>('grid');

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('all');
  const [selectedDistrict, setSelectedDistrict] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedProject, setSelectedProject] = useState('all');
  const [selectedRooms, setSelectedRooms] = useState('all');
  const [selectedBaths, setSelectedBaths] = useState('all');
  const [minPrice, setMinPrice] = useState('all');
  const [maxPrice, setMaxPrice] = useState('all');
  const [minArea, setMinArea] = useState('all');
  const [maxArea, setMaxArea] = useState('all');
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [isAdvancedOpenComplete, setIsAdvancedOpenComplete] = useState(false);

  // Sync URL query parameters (e.g., /properties?type=villa, ?project=..., ?city=..., ?q=...)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const typeParam = params.get('type')?.trim().toLowerCase();
    const cityParam = params.get('city')?.trim();
    const projectParam = params.get('project')?.trim();
    const queryParam = params.get('q')?.trim();

    if (typeParam) {
      const normalizedType =
        typeParam === 'flat' ? 'apartment' : typeParam;
      if (['apartment', 'villa', 'annex', 'penthouse', 'duplex', 'roof'].includes(normalizedType)) {
        setSelectedType(normalizedType);
      }
    }
    if (cityParam) setSelectedCity(cityParam);
    if (projectParam) setSelectedProject(projectParam);
    if (queryParam) setSearchQuery(queryParam);
  }, []);

  // References
  const tableWrapperRef = useRef<HTMLDivElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);

  // Dynamic lists extraction
  const cityOptions = useMemo(() => {
    const citiesSet = new Set<string>();
    dbProperties.forEach(p => citiesSet.add(p.location.city));
    const citiesArray = Array.from(citiesSet);
    return [
      { value: 'all', label: 'كل المدن' },
      ...citiesArray.map(c => ({ value: c, label: c }))
    ];
  }, [dbProperties]);

  const typeOptions = useMemo(() => [
    { value: 'all', label: 'كل الأنواع' },
    { value: 'apartment', label: 'شقة' },
    { value: 'villa', label: 'فيلا' },
    { value: 'roof', label: 'ملحق روف / بنتهاوس' },
    { value: 'annex', label: 'ملحق' },
    { value: 'penthouse', label: 'بنتهاوس' },
    { value: 'duplex', label: 'دوبلكس' }
  ], []);

  const roomOptions = useMemo(() => [
    { value: 'all', label: 'الكل' },
    { value: '2', label: 'غرفتين' },
    { value: '3', label: '٣ غرف' },
    { value: '4', label: '٤ غرف' },
    { value: '5', label: '٥ غرف' },
    { value: '6', label: '٦ غرف فأكثر' }
  ], []);

  const bathOptions = useMemo(() => [
    { value: 'all', label: 'الكل' },
    { value: '2', label: 'حمامين' },
    { value: '3', label: '٣ حمامات' },
    { value: '4', label: '٤ حمامات' },
    { value: '5', label: '٥ حمامات فأكثر' }
  ], []);

  const minPriceOptions = useMemo(() => [
    { value: 'all', label: 'الحد الأدنى للسعر' },
    { value: '500000', label: '٥٠٠,٠٠٠ ر.س' },
    { value: '750000', label: '٧٥٠,٠٠٠ ر.س' },
    { value: '1000000', label: '١,٠٠٠,٠٠٠ ر.س' },
    { value: '1500000', label: '١,٥٠٠,٠٠٠ ر.س' },
    { value: '2000000', label: '٢,٠٠٠,٠٠٠ ر.س' },
    { value: '5000000', label: '٥,٠٠٠,٠٠٠ ر.س' },
    { value: '10000000', label: '١٠,٠٠٠,٠٠٠ ر.س' }
  ], []);

  const maxPriceOptions = useMemo(() => [
    { value: 'all', label: 'الحد الأقصى للسعر' },
    { value: '750000', label: '٧٥٠,٠٠٠ ر.س' },
    { value: '1000000', label: '١,٠٠٠,٠٠٠ ر.س' },
    { value: '1500000', label: '١,٥٠٠,٠٠٠ ر.س' },
    { value: '2000000', label: '٢,٠٠٠,٠٠٠ ر.س' },
    { value: '5000000', label: '٥,٠٠٠,٠٠٠ ر.س' },
    { value: '10000000', label: '١٠,٠٠٠,٠٠٠ ر.س' },
    { value: '20000000', label: '٢٠,٠٠٠,٠٠٠ ر.س' }
  ], []);

  const minAreaOptions = useMemo(() => [
    { value: 'all', label: 'الحد الأدنى للمساحة' },
    { value: '100', label: '١٠٠ م²' },
    { value: '150', label: '١٥٠ م²' },
    { value: '200', label: '٢٠٠ م²' },
    { value: '250', label: '٢٥٠ م²' },
    { value: '300', label: '٣٠٠ م²' },
    { value: '400', label: '٤٠٠ م²' }
  ], []);

  const maxAreaOptions = useMemo(() => [
    { value: 'all', label: 'الحد الأقصى للمساحة' },
    { value: '150', label: '١٥٠ م²' },
    { value: '200', label: '٢٠٠ م²' },
    { value: '250', label: '٢٥٠ م²' },
    { value: '300', label: '٣٠٠ م²' },
    { value: '400', label: '٤٠٠ م²' },
    { value: '500', label: '٥٠٠ م²' },
    { value: '1000', label: '١٠٠٠ م²' }
  ], []);

  // Extract unique districts dynamically depending on the selected city
  const districtOptions = useMemo(() => {
    const districtsSet = new Set<string>();
    dbProperties.forEach(p => {
      if (selectedCity === 'all' || p.location.city === selectedCity) {
        districtsSet.add(p.location.district);
      }
    });
    const districtsArray = Array.from(districtsSet);
    return [
      { value: 'all', label: 'كل الأحياء' },
      ...districtsArray.map(d => ({ value: d, label: d }))
    ];
  }, [dbProperties, selectedCity]);

  // Extract unique amenities list dynamically
  const availableAmenities = useMemo(() => {
    const amenitiesSet = new Set<string>();
    dbProperties.forEach(p => {
      if (p.specs.features) {
        p.specs.features.forEach(feat => amenitiesSet.add(feat));
      }
    });
    return Array.from(amenitiesSet);
  }, [dbProperties]);

  // Filter properties logic
  const filteredProperties = useMemo(() => {
    return dbProperties.filter(p => {
      // 1. Keyword search
      const query = searchQuery.trim().toLowerCase();
      if (query !== '') {
        const matchTitle = p.title.toLowerCase().includes(query);
        const matchDesc = p.description.toLowerCase().includes(query);
        const matchDistrict = p.location.district.toLowerCase().includes(query);
        const matchCity = p.location.city.toLowerCase().includes(query);
        const matchProject = p.project.name.toLowerCase().includes(query);
        if (!matchTitle && !matchDesc && !matchDistrict && !matchCity && !matchProject) return false;
      }

      // 2. City
      if (selectedCity !== 'all' && p.location.city !== selectedCity) return false;

      // 3. District
      if (selectedDistrict !== 'all' && p.location.district !== selectedDistrict) return false;

      // 4. Type
      if (selectedType === 'roof') {
        if (p.type !== 'annex' && p.type !== 'penthouse') return false;
      } else if (selectedType !== 'all' && p.type !== selectedType) {
        return false;
      }

      // 4.5 Project slug
      if (selectedProject !== 'all' && p.project.slug !== selectedProject) return false;

      // 5. Rooms
      if (selectedRooms !== 'all') {
        const roomsNum = p.specs.bedrooms;
        if (selectedRooms === '6') {
          if (roomsNum < 6) return false;
        } else {
          if (roomsNum.toString() !== selectedRooms) return false;
        }
      }

      // 6. Bathrooms
      if (selectedBaths !== 'all') {
        const bathsNum = p.specs.bathrooms;
        if (selectedBaths === '5') {
          if (bathsNum < 5) return false;
        } else {
          if (bathsNum.toString() !== selectedBaths) return false;
        }
      }

      // 7. Price
      if (minPrice !== 'all' && p.pricing.price < Number(minPrice)) return false;
      if (maxPrice !== 'all' && p.pricing.price > Number(maxPrice)) return false;

      // 8. Area
      if (minArea !== 'all' && p.specs.area < Number(minArea)) return false;
      if (maxArea !== 'all' && p.specs.area > Number(maxArea)) return false;

      // 9. Amenities (Logical AND: property must match all selected amenities)
      if (selectedAmenities.length > 0) {
        if (!p.specs.features) return false;
        const hasAll = selectedAmenities.every(feat => p.specs.features?.includes(feat));
        if (!hasAll) return false;
      }

      return true;
    });
  }, [
    dbProperties,
    searchQuery,
    selectedCity,
    selectedDistrict,
    selectedType,
    selectedProject,
    selectedRooms,
    selectedBaths,
    minPrice,
    maxPrice,
    minArea,
    maxArea,
    selectedAmenities
  ]);

  // Reset all filters helper
  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCity('all');
    setSelectedDistrict('all');
    setSelectedType('all');
    setSelectedProject('all');
    setSelectedRooms('all');
    setSelectedBaths('all');
    setMinPrice('all');
    setMaxPrice('all');
    setMinArea('all');
    setMaxArea('all');
    setSelectedAmenities([]);
    if (typeof window !== 'undefined' && window.location.search) {
      window.history.replaceState(null, '', '/properties');
    }
  };

  // Toggle amenity selection helper
  const handleToggleAmenity = (amenity: string) => {
    setSelectedAmenities(prev =>
      prev.includes(amenity) ? prev.filter(a => a !== amenity) : [...prev, amenity]
    );
  };

  // Track the number of active filters
  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (searchQuery !== '') count++;
    if (selectedCity !== 'all') count++;
    if (selectedDistrict !== 'all') count++;
    if (selectedType !== 'all') count++;
    if (selectedProject !== 'all') count++;
    if (selectedRooms !== 'all') count++;
    if (selectedBaths !== 'all') count++;
    if (minPrice !== 'all') count++;
    if (maxPrice !== 'all') count++;
    if (minArea !== 'all') count++;
    if (maxArea !== 'all') count++;
    count += selectedAmenities.length;
    return count;
  }, [
    searchQuery,
    selectedCity,
    selectedDistrict,
    selectedType,
    selectedProject,
    selectedRooms,
    selectedBaths,
    minPrice,
    maxPrice,
    minArea,
    maxArea,
    selectedAmenities
  ]);

  // Keep filter grid deterministic on first paint to prevent CLS column jumps while data hydrates
  const showCityFilter = useMemo(() => cityOptions.length > 2, [cityOptions]);
  const showDistrictFilter = true;

  const gridColsClass = useMemo(() => {
    let cols = 2;
    if (showCityFilter) cols += 1;
    if (showDistrictFilter) cols += 1;
    if (cols >= 4) return 'grid grid-cols-1 md:grid-cols-4 gap-4';
    if (cols === 3) return 'grid grid-cols-1 md:grid-cols-3 gap-4';
    return 'grid grid-cols-1 md:grid-cols-2 gap-4';
  }, [showCityFilter, showDistrictFilter]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [searchQuery, selectedCity, selectedDistrict, selectedType, selectedProject, selectedRooms, selectedBaths, minPrice, maxPrice, minArea, maxArea, selectedAmenities]);

  const visibleProperties = useMemo(() => filteredProperties.slice(0, visibleCount), [filteredProperties, visibleCount]);

  useEffect(() => {
    if (viewMode === 'table' && tableWrapperRef.current) {
      const el = tableWrapperRef.current;
      el.scrollLeft = 0;
      const timer = setTimeout(() => {
        el.scrollLeft = 0;
      }, 55);
      return () => clearTimeout(timer);
    }
    if (viewMode === 'carousel' && carouselRef.current) {
      const el = carouselRef.current;
      el.scrollLeft = 0;
      const timer = setTimeout(() => {
        el.scrollLeft = 0;
      }, 55);
      return () => clearTimeout(timer);
    }
  }, [viewMode, filteredProperties]);

  const carouselPropertiesList = useMemo(() => {
    return filteredProperties.slice(0, 18);
  }, [filteredProperties]);

  return (
    <main className="min-h-screen bg-[#FAF8F5] text-brand-black relative font-cairo" dir="rtl">
      <section
        data-pf-full-bleed="true"
        className="mar-subpage-hero relative min-h-[100svh] w-full flex items-center justify-center bg-[#0d0d0f] overflow-hidden pt-24 sm:pt-32 pb-16 sm:pb-20"
      >
        <div className="pointer-events-none absolute inset-0 z-0 select-none" aria-hidden="true">
          <Image
            src="/hero-bg-properties.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/72 via-black/48 to-black/80" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(8,10,14,0.56)_0%,rgba(8,10,14,0.35)_55%,rgba(8,10,14,0.68)_100%)]" />
        </div>

        <div className="relative z-10 mar-container text-center flex flex-col items-center justify-center">
          <RevealEyebrow immediate delay={0.02} className="mb-5">
            <span className="inline-flex items-center gap-2 py-2 px-5 text-xs sm:text-sm font-bold text-white bg-black/65 border border-[#C98A42]/45 rounded-full font-cairo shadow-[0_4px_20px_rgba(0,0,0,0.3)] backdrop-blur-sm">
              <Building2 className="w-4 h-4 text-[#DA9A4E] shrink-0" aria-hidden="true" />
              <span>محفظة مار العقارية الحصرية</span>
            </span>
          </RevealEyebrow>

          <h1 className="mar-page-title font-bold font-heading mb-6 drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)] text-center">
            <RevealTitle immediate delay={0.08}>
              <span className="block text-white">استكشف الوحدات</span>
            </RevealTitle>
            <RevealTitle immediate delay={0.2}>
              <span className="block text-[#DA9A4E] drop-shadow-md font-bold mt-1 sm:mt-2">
                العقارية الفاخرة
              </span>
            </RevealTitle>
          </h1>

          <RevealText immediate delay={0.28}>
            <p className="text-sm sm:text-base md:text-lg text-[#E2E6EE] font-medium leading-[1.8] mb-9 max-w-2xl sm:max-w-3xl mx-auto text-center font-cairo text-pretty drop-shadow-sm">
              مجموعتنا الفريدة من الوحدات السكنية الفاخرة المصممة خصيصاً لتلبي تطلعاتكم في العيش الراقي، بمواقع استراتيجية وتشطيبات عالمية الجودة.
            </p>
          </RevealText>

          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.54, delay: 0.36, ease: LUXURY_EASE }}
            className="flex flex-col sm:flex-row items-center justify-center gap-3.5 w-full max-w-md sm:max-w-none"
          >
            <button
              type="button"
              onClick={openInquiry}
              className="w-full sm:w-auto min-h-[46px] py-3.5 px-8 text-xs sm:text-sm font-bold btn-premium-gold flex items-center justify-center gap-2.5 cursor-pointer font-cairo rounded-full"
            >
              <Calendar className="w-4 h-4 shrink-0 text-[#111315]" aria-hidden="true" />
              <span>تواصل معنا للمعاينة</span>
            </button>

            <a
              href="#properties-listings-section"
              className="w-full sm:w-auto min-h-[46px] py-3.5 px-8 text-xs sm:text-sm font-bold bg-black/55 hover:bg-black/80 text-white border border-white/25 hover:border-[#C98A42] rounded-full flex items-center justify-center gap-2.5 transition-[background-color,border-color] duration-200 backdrop-blur-sm font-cairo text-center shadow-lg"
            >
              <Compass className="w-4 h-4 shrink-0 text-[#DA9A4E]" aria-hidden="true" />
              <span>تصفح كافة الوحدات</span>
            </a>
          </motion.div>

          <div className="mt-10 hidden sm:flex flex-wrap items-center justify-center gap-4 text-xs text-white/90 font-cairo">
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/50 border border-white/15 backdrop-blur-sm">
              <span className="size-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
              <span>وحدات حصرية جاهزة للتسليم</span>
            </div>
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/50 border border-white/15 backdrop-blur-sm">
              <span className="size-1.5 rounded-full bg-[#DA9A4E]" aria-hidden="true" />
              <span>مرخصة عبر منصة فال وإتمام</span>
            </div>
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/50 border border-white/15 backdrop-blur-sm">
              <span className="size-1.5 rounded-full bg-sky-400" aria-hidden="true" />
              <span>أرقى أحياء الرياض وجدة</span>
            </div>
          </div>
        </div>
      </section>

      <div id="properties-listings-section" className="mar-container mar-section-space relative z-10 scroll-mt-20">
        <motion.section
          initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some', margin: '0px 0px -15% 0px' }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="w-full bg-white border border-gray-200/90 rounded-2xl sm:rounded-3xl p-4 sm:p-7 shadow-sm mb-10"
        >
          <div className="flex flex-col gap-6">
            <div id="properties-filter-row" className={gridColsClass}>
              <div className="relative w-full text-right md:col-span-2">
                <label htmlFor="prop-search" className="sr-only">البحث عن وحدة</label>
                <div className="relative">
                  <input
                    id="prop-search"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="ابحث باسم الوحدة، الحي، أو المشروع..."
                    className="w-full min-h-[44px] bg-gray-50 border border-gray-200 hover:border-[#C98A42]/50 focus:border-[#C98A42] focus:bg-white rounded-xl ps-12 pe-4 py-3 text-sm text-brand-black placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#C98A42]/20 transition-[border-color,background-color] duration-200 font-cairo"
                  />
                  <Search className="w-5 h-5 text-gray-600 absolute top-1/2 start-4 -translate-y-1/2" aria-hidden="true" />
                </div>
              </div>

              {/* City selector */}
              {showCityFilter && (
                <CustomSelect
                  id="city-select"
                  title="المدينة"
                  options={cityOptions}
                  value={selectedCity}
                  onChange={(val) => {
                    setSelectedCity(val);
                    setSelectedDistrict('all'); // reset district on city switch
                  }}
                />
              )}

              {/* District selector */}
              {showDistrictFilter && (
                <CustomSelect
                  id="district-select"
                  title="الحي"
                  options={districtOptions}
                  value={selectedDistrict}
                  onChange={setSelectedDistrict}
                />
              )}
            </div>

            {/* Collapsible advanced filters panel */}
            <AnimatePresence>
              {showAdvanced && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  onAnimationStart={() => setIsAdvancedOpenComplete(false)}
                  onAnimationComplete={() => {
                    if (showAdvanced) setIsAdvancedOpenComplete(true);
                  }}
                  className={`w-full ${isAdvancedOpenComplete ? 'overflow-visible' : 'overflow-hidden'}`}
                >
                  <div className="border-t border-gray-100 pt-6 flex flex-col gap-6">

                    {/* Select options row */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {/* Property Type */}
                      <CustomSelect
                        id="type-select"
                        title="نوع العقار"
                        options={typeOptions}
                        value={selectedType}
                        onChange={setSelectedType}
                      />

                      {/* Rooms count */}
                      <CustomSelect
                        id="rooms-select"
                        title="عدد الغرف"
                        options={roomOptions}
                        value={selectedRooms}
                        onChange={setSelectedRooms}
                      />

                      {/* Bathrooms count */}
                      <CustomSelect
                        id="baths-select"
                        title="عدد الحمامات"
                        options={bathOptions}
                        value={selectedBaths}
                        onChange={setSelectedBaths}
                      />

                      {/* Area range */}
                      <div className="grid grid-cols-2 gap-2">
                        <CustomSelect
                          id="min-area-select"
                          title="أقل مساحة"
                          options={minAreaOptions}
                          value={minArea}
                          onChange={setMinArea}
                        />
                        <CustomSelect
                          id="max-area-select"
                          title="أقصى مساحة"
                          options={maxAreaOptions}
                          value={maxArea}
                          onChange={setMaxArea}
                        />
                      </div>
                    </div>

                    {/* Price options row */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <CustomSelect
                        id="min-price-select"
                        title="الحد الأدنى للسعر"
                        options={minPriceOptions}
                        value={minPrice}
                        onChange={setMinPrice}
                      />
                      <CustomSelect
                        id="max-price-select"
                        title="الحد الأقصى للسعر"
                        options={maxPriceOptions}
                        value={maxPrice}
                        onChange={setMaxPrice}
                      />
                    </div>

                    {/* Amenities tag selectors */}
                    <div>
                      <span className="block text-xs font-bold text-[#181A1B] mb-3 font-cairo">المميزات والخدمات الخاصة:</span>
                      <div className="flex flex-wrap gap-2">
                        {availableAmenities.map((amenity) => {
                          const isSelected = selectedAmenities.includes(amenity);
                          const { label, icon: AmenityIcon } = getPropertyFeatureMeta(amenity);
                          return (
                            <button
                              key={amenity}
                              type="button"
                              onClick={() => handleToggleAmenity(amenity)}
                              className={`px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition-colors duration-200 flex items-center gap-1.5 font-cairo ${isSelected
                                  ? 'bg-[#111315] border-[#C98A42] text-[#DA9A4E] font-bold shadow-sm ring-1 ring-[#C98A42]/30'
                                  : 'bg-white border-gray-200 text-gray-700 hover:border-[#C98A42] hover:text-[#111315]'
                                }`}
                            >
                              {isSelected ? (
                                <Check className="w-3.5 h-3.5 text-[#DA9A4E]" aria-hidden="true" />
                              ) : (
                                <AmenityIcon className="w-3.5 h-3.5 text-[#945E24]" strokeWidth={1.8} aria-hidden="true" />
                              )}
                              <span>{label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Actions and active filter state indicators */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-4 border-t border-gray-100 pt-4 mt-2">
              <div className="grid grid-cols-1 min-[390px]:grid-cols-2 sm:flex items-stretch sm:items-center gap-3">
                {/* Advanced filter toggle button */}
                <button
                  type="button"
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className={`px-4 py-2.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors duration-200 font-cairo ${showAdvanced
                    ? 'bg-[#111315] border-[#C98A42] text-[#C98A42]'
                    : 'bg-white border-gray-200 text-gray-600 hover:border-[#C98A42] hover:text-[#111315]'
                    }`}
                >
                  <Filter className="w-4 h-4" />
                  <span>{showAdvanced ? 'إخفاء الفلاتر المتقدمة' : 'المزيد من الفلاتر'}</span>
                </button>

                {activeFiltersCount > 0 && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="min-h-[42px] px-4 py-2.5 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors font-cairo"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>إعادة تعيين ({activeFiltersCount})</span>
                  </button>
                )}
              </div>

              {/* Status Results Count */}
              <div className="text-xs sm:text-sm text-gray-600 font-cairo tabular-nums">
                تم العثور على <strong className="text-[#945E24] font-mono text-sm font-bold">{filteredProperties.length}</strong> وحدة مطروحة
              </div>
            </div>
          </div>
        </motion.section>

        {/* Display modes switcher row */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <h2 className="mar-section-title font-bold text-brand-black font-heading flex items-center gap-2">
            <Building className="w-5 h-5 text-[#945E24]" aria-hidden="true" />
            <span>قائمة الوحدات المتاحة</span>
          </h2>

          {/* Buttons Group */}
          <div className="flex items-center bg-gray-100 border border-gray-200 rounded-xl p-1 shrink-0 select-none shadow-xs">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="عرض الكروت"
              title="عرض كروت العقارات"
              className={`min-w-[40px] min-h-[40px] p-2 rounded-lg transition-colors duration-200 cursor-pointer flex items-center justify-center ${
                viewMode === 'grid'
                  ? 'bg-[#111315] text-[#DA9A4E] border border-[#C98A42] shadow-xs'
                  : 'text-gray-700 hover:text-[#111315]'
              }`}
            >
              <LayoutGrid className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setViewMode('detailed')}
              aria-label="عرض التفاصيل الكاملة"
              title="عرض الكروت التفصيلية"
              className={`min-w-[40px] min-h-[40px] p-2 rounded-lg transition-colors duration-200 cursor-pointer flex items-center justify-center ${
                viewMode === 'detailed'
                  ? 'bg-[#111315] text-[#DA9A4E] border border-[#C98A42] shadow-xs'
                  : 'text-gray-700 hover:text-[#111315]'
              }`}
            >
              <List className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setViewMode('carousel')}
              aria-label="عرض المعرض التفاعلي"
              title="عرض تصفح الكاروسل"
              className={`min-w-[40px] min-h-[40px] p-2 rounded-lg transition-colors duration-200 cursor-pointer flex items-center justify-center ${
                viewMode === 'carousel'
                  ? 'bg-[#111315] text-[#DA9A4E] border border-[#C98A42] shadow-xs'
                  : 'text-gray-700 hover:text-[#111315]'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setViewMode('table')}
              aria-label="عرض الجداول"
              title="عرض جدول التفاصيل"
              className={`min-w-[40px] min-h-[40px] p-2 rounded-lg transition-colors duration-200 cursor-pointer flex items-center justify-center ${
                viewMode === 'table'
                  ? 'bg-[#111315] text-[#DA9A4E] border border-[#C98A42] shadow-xs'
                  : 'text-gray-700 hover:text-[#111315]'
              }`}
            >
              <TableProperties className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Listings content render based on viewMode */}
        <section className="min-h-[250px]">
          {filteredProperties.length > 0 ? (
            <AnimatePresence mode="wait">
              {viewMode === 'grid' && (
                <motion.div
                  key="grid-view"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-8"
                >
                  <div
                    id="properties-results-grid"
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
                  >
                    {visibleProperties.map((property, index) => (
                      <PropertyCard key={property.id} property={property} index={index} />
                    ))}
                  </div>
                  {visibleCount < filteredProperties.length && (
                    <div className="text-center pt-2">
                      <button
                        type="button"
                        onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                        className="btn-premium-gold min-h-[46px] py-3 px-10 text-xs sm:text-sm font-bold font-cairo cursor-pointer"
                      >
                        عرض المزيد من الوحدات ({filteredProperties.length - visibleCount} متبقي)
                      </button>
                    </div>
                  )}
                </motion.div>
              )}

              {viewMode === 'detailed' && (
                <motion.div
                  key="detailed-view"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="flex flex-col gap-6"
                >
                  {visibleProperties.map((property, index) => (
                    <DetailedPropertyCard
                      key={property.id}
                      property={property}
                      openInquiry={openInquiry}
                      index={index}
                    />
                  ))}
                  {visibleCount < filteredProperties.length && (
                    <div className="text-center pt-2">
                      <button
                        type="button"
                        onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                        className="btn-premium-gold min-h-[46px] py-3 px-10 text-xs sm:text-sm font-bold font-cairo cursor-pointer"
                      >
                        عرض المزيد من الوحدات ({filteredProperties.length - visibleCount} متبقي)
                      </button>
                    </div>
                  )}
                </motion.div>
              )}

              {/* Carousel Mode */}
              {viewMode === 'carousel' && (
                <motion.div
                  key="carousel-view"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  className="w-full py-2 relative"
                >
                  <RTLContinuousCarousel gap="gap-6">
                    {carouselPropertiesList.map((property) => (
                      <div
                        key={property.id}
                        className="w-[290px] sm:w-[350px] shrink-0 ps-1 h-full flex"
                      >
                        <PropertyCard property={property} />
                      </div>
                    ))}
                  </RTLContinuousCarousel>
                </motion.div>
              )}

              {/* Table Mode */}
              {viewMode === 'table' && (
                <motion.div
                  key="table-view"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                >
                  <div
                    ref={tableWrapperRef}
                    className="custom-table-wrapper w-full max-h-[60vh] overflow-auto rounded-2xl border border-gray-200 bg-white shadow-sm"
                    dir="rtl"
                  >
                    <table className="w-full min-w-[950px] text-right text-xs sm:text-[13px] table-auto border-collapse font-cairo">
                      <thead className="sticky top-0 z-20 shadow-xs">
                        <tr className="border-b border-gray-200 text-brand-black font-cairo bg-gray-50">
                          <th className="py-3.5 px-4 font-bold whitespace-nowrap border-x border-gray-200 first:border-s-0 last:border-e-0 text-right bg-gray-50">الصورة</th>
                          <th className="py-3.5 px-4 font-bold whitespace-nowrap border-x border-gray-200 first:border-s-0 last:border-e-0 text-right bg-gray-50">اسم الوحدة</th>
                          <th className="py-3.5 px-4 font-bold whitespace-nowrap border-x border-gray-200 first:border-s-0 last:border-e-0 text-right bg-gray-50">النوع</th>
                          <th className="py-3.5 px-4 font-bold whitespace-nowrap border-x border-gray-200 first:border-s-0 last:border-e-0 text-right bg-gray-50">الموقع</th>
                          <th className="py-3.5 px-4 font-bold whitespace-nowrap border-x border-gray-200 first:border-s-0 last:border-e-0 text-right bg-gray-50">المساحة</th>
                          <th className="py-3.5 px-4 font-bold whitespace-nowrap border-x border-gray-200 first:border-s-0 last:border-e-0 text-right bg-gray-50">الغرف / الحمامات</th>
                          <th className="py-3.5 px-4 font-bold whitespace-nowrap border-x border-gray-200 first:border-s-0 last:border-e-0 text-right bg-gray-50">السعر الإجمالي</th>
                          <th className="py-3.5 px-4 font-bold whitespace-nowrap text-center border-x border-gray-200 first:border-s-0 last:border-e-0 bg-gray-50">التفاصيل</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 text-gray-700 bg-white">
                        {filteredProperties.map((property) => {
                          let typeLabel = '';
                          if (property.type === 'apartment') typeLabel = 'شقة';
                          else if (property.type === 'villa') typeLabel = 'فيلا';
                          else if (property.type === 'annex') typeLabel = 'ملحق';
                          else if (property.type === 'penthouse') typeLabel = 'بنتهاوس';
                          else if (property.type === 'duplex') typeLabel = 'دوبلكس';

                          return (
                            <tr key={property.id} className="odd:bg-white even:bg-gray-50/50 hover:bg-[#C98A42]/[0.05] transition-colors border-b border-gray-100 last:border-b-0">
                              {/* Image */}
                              <td className="py-2.5 px-4 border-x border-gray-100 first:border-s-0 last:border-e-0 text-right">
                                <div className="relative w-14 h-10 rounded-lg overflow-hidden border border-gray-200 shadow-xs shrink-0">
                                  <Image
                                    src={property.media.thumbnail || '/properties/apartment.webp'}
                                    alt={property.title}
                                    fill
                                    sizes="56px"
                                    className="object-cover"
                                  />
                                </div>
                              </td>

                              {/* Title */}
                              <td className="py-2.5 px-4 font-semibold border-x border-gray-100 first:border-s-0 last:border-e-0 text-right whitespace-nowrap">
                                <span className="font-bold text-brand-black block">{property.title}</span>
                                <span className="text-xs text-gray-600 block mt-0.5">{property.project.name}</span>
                              </td>

                              {/* Type */}
                              <td className="py-2.5 px-4 border-x border-gray-100 first:border-s-0 last:border-e-0 text-right whitespace-nowrap">
                                <span className="inline-block py-0.5 px-2.5 text-xs font-bold text-[#111315] bg-white border border-[#C98A42]/50 rounded-full font-cairo">
                                  {typeLabel}
                                </span>
                              </td>

                              {/* Location */}
                              <td className="py-2.5 px-4 text-gray-600 border-x border-gray-100 first:border-s-0 last:border-e-0 text-right whitespace-nowrap font-cairo">
                                {property.location.city}، {property.location.district}
                              </td>

                              {/* Area */}
                              <td className="py-2.5 px-4 font-bold border-x border-gray-100 first:border-s-0 last:border-e-0 text-right whitespace-nowrap font-mono text-brand-black">
                                {new Intl.NumberFormat('en-US').format(property.specs.area)} م²
                              </td>

                              {/* Specs */}
                              <td className="py-2.5 px-4 text-gray-600 border-x border-gray-100 first:border-s-0 last:border-e-0 text-right whitespace-nowrap font-mono">
                                {property.specs.bedrooms} غرف / {property.specs.bathrooms} حمامات
                              </td>

                              {/* Price */}
                              <td className="py-2.5 px-4 font-bold text-[#945E24] font-cairo border-x border-gray-100 first:border-s-0 last:border-e-0 text-right whitespace-nowrap">
                                <SarPrice amount={property.pricing.price} />
                              </td>

                              {/* Details button */}
                              <td className="py-2.5 px-4 text-center border-x border-gray-100 first:border-s-0 last:border-e-0">
                                <Link
                                  href={`/property/${property.slug}`}
                                  className="py-1 px-4 text-xs font-bold bg-[#111315] hover:bg-[#C98A42] hover:text-[#111315] text-white border border-[#C98A42]/30 rounded-lg inline-block font-cairo whitespace-nowrap text-center transition-colors"
                                >
                                  التفاصيل
                                </Link>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              )}

            </AnimatePresence>
          ) : (
            /* Empty state */
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-16 bg-white border border-gray-200 rounded-3xl max-w-md mx-auto shadow-sm font-cairo"
            >
              <Building className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-base sm:text-lg font-bold text-brand-black mb-2">لا توجد نتائج مطابقة</h3>
              <p className="text-xs text-gray-500 px-6 mb-6 leading-relaxed">
                لم نجد أي وحدات عقارية تطابق خيارات التصفية المحددة. يرجى تعديل خيارات البحث أو إعادة تعيين لوحة الفلاتر.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="py-2.5 px-6 text-xs font-bold bg-[#111315] hover:bg-[#C98A42] hover:text-[#111315] text-white border border-[#C98A42]/40 rounded-xl flex items-center justify-center gap-1.5 mx-auto cursor-pointer transition-colors shadow-sm"
              >
                <RotateCcw className="w-4 h-4" />
                <span>إعادة تعيين لوحة الفلاتر</span>
              </button>
            </motion.div>
          )}
        </section>

      </div>
    </main>
  );
}
