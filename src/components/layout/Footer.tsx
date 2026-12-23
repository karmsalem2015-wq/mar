'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  Clock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { Instagram, Youtube } from '@/components/ui/SocialBrandIcons';
import BrandMark from '@/components/brand/BrandMark';
import { BRAND } from '@/config/brand';
import type { SiteSettingsData } from '@/app/actions/settings';

const PORTFOLIO_LINKS = [
  { href: '/properties?type=villa', label: 'فلل سكنية فاخرة' },
  { href: '/properties?type=apartment', label: 'شقق وأجنحة عصرية' },
  { href: '/properties?type=roof', label: 'أدوار وأروف روف بنتهاوس' },
  { href: '/projects', label: 'مشاريع التطوير الكبرى' },
  { href: '/properties', label: 'كافة الفرص العقارية' },
] as const;

const COMPANY_LINKS = [
  { href: '/about', label: 'عن مار ومسيرة الريادة' },
  { href: '/contact', label: 'تواصل مع مستشارينا' },
] as const;

interface FooterProps {
  settings?: SiteSettingsData;
}

export default function Footer({ settings }: FooterProps) {
  const social = settings?.social;
  const contact = settings?.contact;

  const dynamicSocialLinks: { id: string; href: string; label: string; icon: React.ReactNode }[] = [];

  const rawX = social?.x ?? BRAND.social.x;
  if (rawX && rawX.trim()) {
    dynamicSocialLinks.push({
      id: 'x',
      href: rawX,
      label: 'منصة إكس (تويتر)',
      icon: (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 fill-current">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      ),
    });
  }

  const rawInstagram = social?.instagram ?? BRAND.social.instagram;
  if (rawInstagram && rawInstagram.trim()) {
    dynamicSocialLinks.push({
      id: 'instagram',
      href: rawInstagram,
      label: 'إنستغرام',
      icon: <Instagram className="size-4" aria-hidden="true" />,
    });
  }

  const rawSnapchat = social?.snapchat || 'https://www.snapchat.com/add/mar_realestate';
  if (rawSnapchat && rawSnapchat.trim()) {
    dynamicSocialLinks.push({
      id: 'snapchat',
      href: rawSnapchat,
      label: 'سناب شات',
      icon: (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 fill-current">
          <path d="M12.003 2c-3.74 0-6.02 2.72-6.02 5.56 0 1.25.43 2.5 1.09 3.42.13.18.17.41.1.62-.12.35-.61 1.05-1.57 1.34-.35.11-.53.47-.41.81.18.52.79.88 1.47.88.22 0 .44-.04.64-.11.29-.11.62.01.76.28.27.52.8 1.09 1.58 1.38-.61.35-1.53.72-2.58.91-.42.08-.7.46-.64.88.06.45.45.79.91.79.16 0 .32-.04.47-.11 1.21-.58 2.58-.87 3.69-.87 1.11 0 2.48.29 3.69.87.15.07.31.11.47.11.46 0 .85-.34.91-.79.06-.42-.22-.8-.64-.88-1.05-.19-1.97-.56-2.58-.91.78-.29 1.31-.86 1.58-1.38.14-.27.47-.39.76-.28.2.07.42.11.64.11.68 0 1.29-.36 1.47-.88.12-.34-.06-.7-.41-.81-.96-.29-1.45-.99-1.57-1.34-.07-.21-.03-.44.1-.62.66-.92 1.09-2.17 1.09-3.42 0-2.84-2.28-5.56-6.02-5.56z" />
        </svg>
      ),
    });
  }

  const rawTiktok = social?.tiktok || 'https://www.tiktok.com/@mar.realestate';
  if (rawTiktok && rawTiktok.trim()) {
    dynamicSocialLinks.push({
      id: 'tiktok',
      href: rawTiktok,
      label: 'تيك توك',
      icon: (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 fill-current">
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.298-.002.595.042.88.13V9.4a6.33 6.33 0 0 0-1-.08A6.34 6.34 0 0 0 3 15.66a6.34 6.34 0 0 0 10.82 4.49 6.27 6.27 0 0 0 1.95-4.49V8.58a8.3 8.3 0 0 0 4.82 1.54v-3.43h-.59z" />
        </svg>
      ),
    });
  }

  const rawYoutube = social?.youtube ?? BRAND.social.youtube;
  if (rawYoutube && rawYoutube.trim()) {
    dynamicSocialLinks.push({
      id: 'youtube',
      href: rawYoutube,
      label: 'يوتيوب',
      icon: <Youtube className="size-4" aria-hidden="true" />,
    });
  }

  return (
    <footer
      className="relative overflow-hidden bg-[#0D0F12] text-white border-t border-white/10"
      dir="rtl"
    >
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#14161A] via-[#0E1013] to-[#07080A]"
        aria-hidden="true"
      />

      <div
        className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[min(780px,90vw)] h-[200px] bg-gradient-to-b from-[#C98A42]/8 via-[#B87B36]/2 to-transparent blur-3xl opacity-60"
        aria-hidden="true"
      />

      <div
        className="relative w-full h-px bg-gradient-to-r from-transparent via-[#C98A42]/30 to-transparent z-10"
        aria-hidden="true"
      />

      <div className="relative z-10 mar-container pt-8 pb-6">
        <div
          id="footer-columns-grid"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,0.85fr)_minmax(0,0.8fr)_minmax(0,1.15fr)] gap-6 lg:gap-6 xl:gap-8 pb-6 border-b border-white/[0.08]"
        >
          {/* Column 1: Brand, Accreditation & Social Media */}
          <div className="w-full md:col-span-2 lg:col-span-1 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex flex-row items-center gap-3">
                <div className="shrink-0 flex items-center">
                  <BrandMark size="md" variant="footer" />
                </div>
                <div className="flex flex-col justify-center min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#DA9A4E] shrink-0" aria-hidden="true" />
                    <p className="text-[length:var(--pf-type-micro)] sm:text-[length:var(--pf-type-caption)] font-bold text-[#DA9A4E] font-almarai">
                      {BRAND.descriptorAr} • {BRAND.promiseAr}
                    </p>
                  </div>
                </div>
              </div>
              <p className="mt-2 pf-measure [--pf-measure:48ch] text-[length:var(--pf-type-micro)] leading-relaxed text-[#D0D6E0] font-cairo">
                {BRAND.storyAr}
              </p>

              <div className="mt-3 rounded-2xl border border-white/12 bg-white/[0.04] p-3 backdrop-blur-sm">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="inline-flex items-center gap-2 text-[length:var(--pf-type-micro)] font-bold text-[#DA9A4E] font-cairo">
                    <ShieldCheck className="size-4 text-[#DA9A4E]" aria-hidden="true" />
                    <span>معتمد ومرخص رسميا</span>
                  </div>
                  <span className="text-[length:var(--pf-type-micro)] font-cairo text-[#B9C1CE]">الهيئة العامة للعقار</span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="relative h-10 rounded-xl bg-white px-3 py-1 shadow-sm flex items-center justify-center transition-transform hover:scale-[1.02]">
                    <Image
                      src="/rega_logo.webp"
                      alt="الهيئة العامة للعقار - REGA"
                      width={114}
                      height={36}
                      sizes="140px"
                      data-pf-overlap-ok="true"
                      className="h-8 w-auto max-w-full object-contain"
                    />
                  </div>
                  <div className="relative h-10 rounded-xl bg-white px-3 py-1 shadow-sm flex items-center justify-center transition-transform hover:scale-[1.02]">
                    <Image
                      src="/fal.webp"
                      alt="رخصة فال العقارية - FAL"
                      width={82}
                      height={36}
                      sizes="140px"
                      data-pf-overlap-ok="true"
                      className="h-8 w-auto max-w-full object-contain"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div>
              <span className="block text-[length:var(--pf-type-micro)] font-semibold text-white/80 font-cairo mb-2">
                تابع مار العقارية على المنصات الرسمية
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {dynamicSocialLinks.map(({ id, href, label, icon }) => (
                  <a
                    key={id}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    title={label}
                    className="flex size-11 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-white/88 transition-[transform,background-color,border-color,color] duration-200 hover:border-[#C98A42] hover:bg-[#C98A42]/15 hover:text-[#DA9A4E] hover:-translate-y-0.5 shadow-sm"
                  >
                    {icon}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Column 2: Portfolio Links */}
          <div className="w-full min-w-0">
            <h2 className="text-[length:var(--pf-type-caption)] sm:text-[length:var(--pf-type-body)] font-bold text-white font-heading">
              المحفظة العقارية
            </h2>
            <span
              className="mt-2 block h-[2px] w-8 bg-gradient-to-r from-[#C98A42] to-[#B87B36] rounded-full"
              aria-hidden="true"
            />
            <nav className="mt-3 flex flex-col items-start gap-0" aria-label="روابط المحفظة العقارية">
              {PORTFOLIO_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="group mar-link-glide inline-flex min-h-11 items-center gap-2 text-[length:var(--pf-type-label)] text-white/82 transition-[color,transform] duration-250 hover:text-[#DA9A4E] hover:-translate-x-0.5 font-cairo"
                >
                  <span
                    className="h-1 w-1 rounded-full bg-[#C98A42]/70 transition-[width,background-color] duration-250 group-hover:w-2 group-hover:bg-[#DA9A4E] shrink-0"
                    aria-hidden="true"
                  />
                  <span>{link.label}</span>
                </Link>
              ))}
            </nav>
          </div>

          {/* Column 3: Company & Ecosystem */}
          <div className="w-full min-w-0">
            <h2 className="text-[length:var(--pf-type-caption)] sm:text-[length:var(--pf-type-body)] font-bold text-white font-heading">
              عن مار وخدماتنا
            </h2>
            <span
              className="mt-2 block h-[2px] w-8 bg-gradient-to-r from-[#C98A42] to-[#B87B36] rounded-full"
              aria-hidden="true"
            />
            <nav className="mt-3 flex flex-col items-start gap-0" aria-label="روابط الشركة والخدمات">
              {COMPANY_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="group mar-link-glide inline-flex min-h-11 items-center gap-2 text-[length:var(--pf-type-label)] text-white/82 transition-[color,transform] duration-250 hover:text-[#DA9A4E] hover:-translate-x-0.5 font-cairo"
                >
                  <span
                    className="h-1 w-1 rounded-full bg-[#C98A42]/70 transition-[width,background-color] duration-250 group-hover:w-2 group-hover:bg-[#DA9A4E] shrink-0"
                    aria-hidden="true"
                  />
                  <span>{link.label}</span>
                </Link>
              ))}
            </nav>
          </div>

          {/* Column 4: Headquarters & Contact */}
          <div className="w-full md:col-span-2 lg:col-span-1 min-w-0">
            <h2 className="text-[length:var(--pf-type-caption)] sm:text-[length:var(--pf-type-body)] font-bold text-white font-heading">
              المقر الرئيسي والتواصل
            </h2>
            <span
              className="mt-2 block h-[2px] w-8 bg-gradient-to-r from-[#C98A42] to-[#B87B36] rounded-full"
              aria-hidden="true"
            />

            <div className="mt-3 space-y-2 font-cairo">
              <div className="flex min-h-11 items-center gap-3">
                <div className="size-8 rounded-xl bg-[#C98A42]/12 border border-[#C98A42]/30 flex items-center justify-center shrink-0 text-[#DA9A4E]">
                  <MapPin className="size-4" aria-hidden="true" />
                </div>
                <div className="min-w-0 leading-tight">
                  <span className="block text-[length:var(--pf-type-micro)] font-medium text-white/70">المقر الرئيسي</span>
                  <span className="block text-[length:var(--pf-type-caption)] font-medium text-white/92">
                    {contact?.address || BRAND.contact.cityAr}
                  </span>
                </div>
              </div>

              {contact?.mobileNumber &&
              contact.mobileNumber !== (contact.unifiedNumber || BRAND.contact.primaryPhone.display) ? (
                <div className="flex min-h-11 items-center gap-3">
                  <div className="size-8 rounded-xl bg-[#C98A42]/12 border border-[#C98A42]/30 flex items-center justify-center shrink-0 text-[#DA9A4E]">
                    <Phone className="size-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 leading-tight">
                    <span className="block text-[length:var(--pf-type-micro)] font-medium text-white/70">
                      خدمة العملاء والمبيعات
                    </span>
                    <div className="flex flex-wrap items-center gap-2 text-[length:var(--pf-type-label)] font-mono text-white/92 tabular-nums">
                      <a
                        href={`tel:${(contact?.unifiedNumber || BRAND.contact.primaryPhone.display).replace(/[^0-9+]/g, '')}`}
                        className="transition-colors hover:text-[#DA9A4E] inline-flex min-h-11 items-center text-[length:var(--pf-type-label)]"
                        dir="ltr"
                      >
                        {contact?.unifiedNumber || BRAND.contact.primaryPhone.display}
                      </a>
                      <span className="text-white/40" aria-hidden="true">|</span>
                      <a
                        href={`tel:${contact.mobileNumber.replace(/[^0-9+]/g, '')}`}
                        className="transition-colors hover:text-[#DA9A4E] inline-flex min-h-11 items-center text-[length:var(--pf-type-label)]"
                        dir="ltr"
                      >
                        {contact.mobileNumber}
                      </a>
                    </div>
                  </div>
                </div>
              ) : (
                <a
                  href={`tel:${(contact?.unifiedNumber || BRAND.contact.primaryPhone.display).replace(/[^0-9+]/g, '')}`}
                  className="group flex min-h-11 items-center gap-3 text-[length:var(--pf-type-label)] text-white/92 transition-colors hover:text-[#DA9A4E]"
                >
                  <div className="size-8 rounded-xl bg-[#C98A42]/12 border border-[#C98A42]/30 flex items-center justify-center shrink-0 text-[#DA9A4E] group-hover:border-[#C98A42] transition-colors">
                    <Phone className="size-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 leading-tight">
                    <span className="block text-[length:var(--pf-type-micro)] font-medium text-white/70">
                      خدمة العملاء والمبيعات
                    </span>
                    <span className="block text-[length:var(--pf-type-label)] font-mono tabular-nums" dir="ltr">
                      {contact?.unifiedNumber || BRAND.contact.primaryPhone.display}
                    </span>
                  </div>
                </a>
              )}

              <a
                href={`mailto:${contact?.companyEmail || BRAND.contact.email}`}
                className="group flex min-h-11 items-center gap-3 text-[length:var(--pf-type-label)] text-white/92 transition-colors hover:text-[#DA9A4E]"
              >
                <div className="size-8 rounded-xl bg-[#C98A42]/12 border border-[#C98A42]/30 flex items-center justify-center shrink-0 text-[#DA9A4E] group-hover:border-[#C98A42] transition-colors">
                  <Mail className="size-4" aria-hidden="true" />
                </div>
                <div className="min-w-0 leading-tight">
                  <span className="block text-[length:var(--pf-type-micro)] font-medium text-white/70">
                    البريد الإلكتروني الرسمي
                  </span>
                  <span className="block text-[length:var(--pf-type-label)] font-medium font-mono break-all" dir="ltr">
                    {contact?.companyEmail || BRAND.contact.email}
                  </span>
                </div>
              </a>

              <div className="flex min-h-11 items-center gap-3">
                <div className="size-8 rounded-xl bg-[#C98A42]/12 border border-[#C98A42]/30 flex items-center justify-center shrink-0 text-[#DA9A4E]">
                  <Clock className="size-4" aria-hidden="true" />
                </div>
                <div className="min-w-0 leading-tight">
                  <span className="block text-[length:var(--pf-type-micro)] font-medium text-white/70">ساعات استقبال العملاء</span>
                  <span className="block text-[length:var(--pf-type-micro)] text-white/88">السبت - الخميس: 9:00 ص - 9:00 م</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-white/12 bg-white/[0.04] backdrop-blur-sm px-4 py-3 sm:px-6 shadow-lg">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-2 lg:gap-6 text-center lg:text-start font-cairo">
            <div className="inline-flex flex-wrap items-center justify-center lg:justify-start gap-2 text-[length:var(--pf-type-micro)] sm:text-[length:var(--pf-type-caption)] text-white/92 shrink-0">
              <ShieldCheck className="size-4 text-[#DA9A4E] shrink-0" aria-hidden="true" />
              <span className="text-white/75">رخصة فال للوساطة والتسويق:</span>
              <strong
                className="font-mono text-[#DA9A4E] font-bold text-[length:var(--pf-type-caption)] sm:text-[length:var(--pf-type-body)] tabular-nums"
                dir="ltr"
              >
                1200003346
              </strong>
            </div>
            <p className="pf-measure [--pf-measure:65ch] text-[length:var(--pf-type-micro)] sm:text-[length:var(--pf-type-caption)] text-white/80 leading-normal">
              ملتزمون بكافة اشتراطات الكود السعودي للبناء، وتصاميم هندسية معتمدة وفق أعلى معايير الجودة والاستدامة.
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Copyright & Legal Bar with FAB clearance on mobile/tablet; desktop FABs sit in 12vw side gutters */}
      <div className="relative z-10 border-t border-white/10 bg-[#060709] pt-3 pb-20 lg:py-3">
        <div className="mar-container flex flex-col sm:flex-row items-center justify-between gap-3 text-[length:var(--pf-type-micro)] sm:text-[length:var(--pf-type-caption)] font-cairo text-white/82">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-center sm:text-start">
            <p>
              © {new Date().getFullYear()}{' '}
              <strong className="text-white font-bold">{BRAND.nameAr}</strong> ({BRAND.nameEn}).{' '}
              جميع الحقوق محفوظة.
            </p>
          </div>

          <nav
            aria-label="الروابط القانونية"
            className="flex flex-wrap items-center justify-center sm:justify-end gap-3 sm:gap-4 text-[length:var(--pf-type-label)] text-white/80"
          >
            <Link
              href="/privacy"
              className="mar-link-glide inline-flex min-h-11 items-center text-[length:var(--pf-type-label)] hover:text-[#DA9A4E] transition-colors"
            >
              سياسة الخصوصية
            </Link>
            <span className="size-1 rounded-full bg-white/35" aria-hidden="true" />
            <Link
              href="/terms"
              className="mar-link-glide inline-flex min-h-11 items-center text-[length:var(--pf-type-label)] hover:text-[#DA9A4E] transition-colors"
            >
              الشروط والأحكام
            </Link>
            <span className="size-1 rounded-full bg-white/35" aria-hidden="true" />
            <Link
              href="/disclaimer"
              className="mar-link-glide inline-flex min-h-11 items-center text-[length:var(--pf-type-label)] hover:text-[#DA9A4E] transition-colors"
            >
              إخلاء المسؤولية
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
