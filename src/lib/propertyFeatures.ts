import type { LucideIcon } from 'lucide-react';
import {
  ArrowUpDown,
  Car,
  CheckCircle2,
  Cpu,
  DoorOpen,
  Droplet,
  Eye,
  ShieldCheck,
  Sun,
  Trees,
  UserCheck,
  UserRound,
  Users,
  Warehouse,
  WashingMachine,
  Waves,
  Wind,
  Zap,
} from 'lucide-react';

export interface PropertyFeatureMeta {
  label: string;
  icon: LucideIcon;
}

const EXACT_FEATURE_MAP: Record<string, PropertyFeatureMeta> = {
  // English IDs saved by admin PropertyForm
  pool: { label: 'مسبح خاص', icon: Waves },
  swimming_pool: { label: 'مسبح خاص', icon: Waves },
  garden: { label: 'حديقة خاصة', icon: Trees },
  private_garden: { label: 'حديقة خاصة', icon: Trees },
  parking: { label: 'موقف خاص', icon: Car },
  private_parking: { label: 'موقف خاص', icon: Car },
  garage: { label: 'موقف خاص', icon: Car },
  maid_room: { label: 'غرفة خادمة', icon: UserRound },
  maids_room: { label: 'غرفة خادمة', icon: UserRound },
  driver_room: { label: 'غرفة سائق', icon: UserCheck },
  drivers_room: { label: 'غرفة سائق', icon: UserCheck },
  shared_driver_room: { label: 'غرفة سائق مشتركة', icon: Users },
  central_ac: { label: 'تكييف مركزي', icon: Wind },
  ac: { label: 'تكييف مركزي', icon: Wind },
  air_conditioning: { label: 'تكييف مركزي', icon: Wind },
  elevator: { label: 'مصعد خاص', icon: ArrowUpDown },
  lift: { label: 'مصعد خاص', icon: ArrowUpDown },
  security: { label: 'حراسة وأمن', icon: ShieldCheck },
  smart: { label: 'منزل ذكي', icon: Cpu },
  smart_home: { label: 'منزل ذكي', icon: Cpu },
  view: { label: 'إطلالة مفتوحة', icon: Eye },
  sea_view: { label: 'إطلالة بحرية', icon: Eye },
  water_tank: { label: 'خزان مستقل', icon: Droplet },
  independent_water_tank: { label: 'خزان مستقل', icon: Droplet },
  electricity_meter: { label: 'عداد كهرباء', icon: Zap },
  storage: { label: 'مستودع', icon: Warehouse },
  storage_room: { label: 'مستودع', icon: Warehouse },
  laundry: { label: 'غرفة غسيل', icon: WashingMachine },
  laundry_room: { label: 'غرفة غسيل', icon: WashingMachine },
  private_entrance: { label: 'مدخل خاص', icon: DoorOpen },
  balcony: { label: 'شرفة خاصة', icon: Sun },
  roof: { label: 'سطح خاص', icon: Sun },

  // Canonical Arabic synonyms unified to concise labels
  'موقف سيارات خاص': { label: 'موقف خاص', icon: Car },
  'موقف سيارات': { label: 'موقف خاص', icon: Car },
  'موقف خاص': { label: 'موقف خاص', icon: Car },
  'غرفة خادمة': { label: 'غرفة خادمة', icon: UserRound },
  'غرفة عاملة': { label: 'غرفة خادمة', icon: UserRound },
  'غرفة سائق': { label: 'غرفة سائق', icon: UserCheck },
  'غرفة سائق مشتركة': { label: 'غرفة سائق مشتركة', icon: Users },
  'خزان مياه مستقل': { label: 'خزان مستقل', icon: Droplet },
  'خزان مستقل': { label: 'خزان مستقل', icon: Droplet },
  'عداد كهرباء مستقل': { label: 'عداد كهرباء', icon: Zap },
  'مسبح خاص': { label: 'مسبح خاص', icon: Waves },
  'حديقة خاصة': { label: 'حديقة خاصة', icon: Trees },
  'تكييف مركزي': { label: 'تكييف مركزي', icon: Wind },
  'مصعد خاص': { label: 'مصعد خاص', icon: ArrowUpDown },
  'حراسة وأمن': { label: 'حراسة وأمن', icon: ShieldCheck },
  'منزل ذكي': { label: 'منزل ذكي', icon: Cpu },
  'منزل ذكي (smart home)': { label: 'منزل ذكي', icon: Cpu },
  'إطلالة بحرية/مفتوحة': { label: 'إطلالة مفتوحة', icon: Eye },
  'إطلالة مفتوحة': { label: 'إطلالة مفتوحة', icon: Eye },
  'مستودع': { label: 'مستودع', icon: Warehouse },
  'غرفة غسيل': { label: 'غرفة غسيل', icon: WashingMachine },
  'مدخل خاص': { label: 'مدخل خاص', icon: DoorOpen },
};

function normalizeLookupKey(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, ' ').replace(/-/g, '_');
}

/**
 * Resolves any raw property feature (English slug ID or Arabic label) to its
 * canonical Arabic label and dedicated SVG icon — never falling back to a star/sparkles icon.
 */
export function getPropertyFeatureMeta(rawFeature: string): PropertyFeatureMeta {
  const trimmed = String(rawFeature || '').trim();
  const key = normalizeLookupKey(trimmed);
  const underscoreKey = key.replace(/\s+/g, '_');

  if (EXACT_FEATURE_MAP[key]) return EXACT_FEATURE_MAP[key];
  if (EXACT_FEATURE_MAP[underscoreKey]) return EXACT_FEATURE_MAP[underscoreKey];

  // Substring matching for free-form Arabic or English feature labels
  if (key.includes('خادم') || key.includes('عاملة') || key.includes('maid')) {
    return { label: trimmed, icon: UserRound };
  }
  if ((key.includes('سائق') || key.includes('driver')) && (key.includes('مشترك') || key.includes('shared'))) {
    return { label: 'غرفة سائق مشتركة', icon: Users };
  }
  if (key.includes('سائق') || key.includes('driver')) {
    return { label: 'غرفة سائق', icon: UserCheck };
  }
  if (key.includes('موقف') || key.includes('سيارة') || key.includes('كراج') || key.includes('park')) {
    return { label: 'موقف خاص', icon: Car };
  }
  if (key.includes('خزان') || key.includes('مياه') || key.includes('water')) {
    return { label: 'خزان مستقل', icon: Droplet };
  }
  if (key.includes('كهرب') || key.includes('electric')) {
    return { label: 'عداد كهرباء', icon: Zap };
  }
  if (key.includes('مسبح') || key.includes('pool')) {
    return { label: 'مسبح خاص', icon: Waves };
  }
  if (key.includes('حديق') || key.includes('garden')) {
    return { label: 'حديقة خاصة', icon: Trees };
  }
  if (key.includes('تكييف') || key.includes('مكيف') || key.includes('ac')) {
    return { label: 'تكييف مركزي', icon: Wind };
  }
  if (key.includes('مصعد') || key.includes('elevator')) {
    return { label: 'مصعد خاص', icon: ArrowUpDown };
  }
  if (key.includes('أمن') || key.includes('حراس') || key.includes('كاميرا') || key.includes('secur')) {
    return { label: 'حراسة وأمن', icon: ShieldCheck };
  }
  if (key.includes('ذكي') || key.includes('smart')) {
    return { label: 'منزل ذكي', icon: Cpu };
  }
  if (key.includes('إطلال') || key.includes('اطلال') || key.includes('view')) {
    return { label: trimmed, icon: Eye };
  }
  if (key.includes('مستودع') || key.includes('مخزن') || key.includes('stor')) {
    return { label: trimmed, icon: Warehouse };
  }
  if (key.includes('غسيل') || key.includes('laund')) {
    return { label: trimmed, icon: WashingMachine };
  }
  if (key.includes('مدخل') || key.includes('باب') || key.includes('entrance')) {
    return { label: trimmed, icon: DoorOpen };
  }
  if (key.includes('سطح') || key.includes('شرف') || key.includes('بلكون') || key.includes('balcon')) {
    return { label: trimmed, icon: Sun };
  }

  return { label: trimmed, icon: CheckCircle2 };
}

/**
 * Translates raw English feature IDs to Arabic and deduplicates synonymous entries
 * while preserving original display order.
 */
export function normalizePropertyFeatures(rawFeatures?: unknown): string[] {
  if (!Array.isArray(rawFeatures)) return [];
  const seen = new Set<string>();
  const result: string[] = [];

  for (const item of rawFeatures) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim();
    if (!trimmed) continue;
    const { label } = getPropertyFeatureMeta(trimmed);
    if (!label || seen.has(label)) continue;
    seen.add(label);
    result.push(label);
  }

  return result;
}
