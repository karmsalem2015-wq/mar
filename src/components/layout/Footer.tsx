'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowUp,
  Clock,
  Instagram,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Youtube,
} from 'lucide-react';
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
  const scrollToTop = () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('mar:scroll-to', {
          detail: { target: 0, immediate: false },
        }),
      );
    }
  };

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
        className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[min(780px,90vw)] h-[200px] bg-gradient-to-b from-[#E6A821]/8 via-[#CB841B]/2 to-transparent blur-3xl opacity-60"
        aria-hidden="true"
      />

      <div
        className="relative w-full h-px bg-gradient-to-r from-transparent via-[#E6A821]/30 to-transparent z-10"
        aria-hidden="true"
      />

      <div className="relative z-10 mar-container pt-14 sm:pt-16 pb-12">
        <div
          id="footer-columns-grid"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,0.85fr)_minmax(0,0.8fr)_minmax(0,1.15fr)] gap-8 lg:gap-6 xl:gap-10 pb-14 border-b border-white/[0.08]"
        >
          {/* Column 1: Brand, Accreditation & Social Media */}
          <div className="w-full md:col-span-2 lg:col-span-1 flex flex-col justify-between space-y-6">
            <div>
              <div className="flex flex-row items-center gap-2.5">
                <div className="shrink-0 flex items-center">
                  <BrandMark size="lg" variant="footer" />
                </div>
                <div className="flex flex-col justify-center min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#FDE36E] shrink-0" aria-hidden="true" />
                    <p className="text-xs sm:text-[13px] font-bold text-[#FDE36E] font-almarai">
                      {BRAND.descriptorAr} • {BRAND.promiseAr}
                    </p>
                  </div>
                  <p className="mt-1 text-xs sm:text-[13px] leading-relaxed text-white/82 font-cairo line-clamp-2">
                    {BRAND.storyAr}
                  </p>
                </div>
              </div>

              <div className="mt-5 rounded-2xl border border-white/12 bg-white/[0.04] p-3.5 sm:p-4 backdrop-blur-sm">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FDE36E] font-cairo">
                    <ShieldCheck className="size-4 text-[#FDE36E]" aria-hidden="true" />
                    <span>معتمد ومرخص رسمياً</span>
                  </div>
                  <span className="text-xs font-mono text-white/75">الهيئة العامة للعقار</span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="relative h-11 rounded-xl bg-white px-3 py-1 shadow-sm flex items-center justify-center transition-transform hover:scale-[1.02]">
                    <Image
                      src="/rega_logo.webp"
                      alt="الهيئة العامة للعقار - REGA"
                      fill
                      sizes="140px"
                      data-pf-overlap-ok="true"
                      className="object-contain p-1"
                    />
                  </div>
                  <div className="relative h-11 rounded-xl bg-white px-3 py-1 shadow-sm flex items-center justify-center transition-transform hover:scale-[1.02]">
                    <Image
                      src="/fal.webp"
                      alt="رخصة فال العقارية - FAL"
                      fill
                      sizes="140px"
                      data-pf-overlap-ok="true"
                      className="object-contain p-1"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <span className="block text-xs font-semibold text-white/80 font-cairo mb-3">
                تابع مار العقارية على المنصات الرسمية
              </span>
              <div className="flex flex-wrap items-center gap-2.5">
                {dynamicSocialLinks.map(({ id, href, label, icon }) => (
                  <a
                    key={id}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    title={label}
                    className="flex size-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-white/88 transition-[transform,background-color,border-color,color] duration-200 hover:border-[#E6A821] hover:bg-[#E6A821]/15 hover:text-[#FDE36E] hover:-translate-y-0.5 shadow-sm"
                  >
                    {icon}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Column 2: Portfolio Links */}
          <div className="w-full min-w-0">
            <h4 className="text-sm sm:text-base font-bold text-white font-heading">
              المحفظة العقارية
            </h4>
            <span
              className="mt-2.5 block h-[2px] w-8 bg-gradient-to-r from-[#E6A821] to-[#CB841B] rounded-full"
              aria-hidden="true"
            />
            <nav className="mt-5 flex flex-col items-start gap-1.5" aria-label="روابط المحفظة العقارية">
              {PORTFOLIO_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="group inline-flex min-h-[28px] items-center gap-2 text-xs sm:text-[13px] text-white/82 transition-colors hover:text-[#FDE36E] font-cairo"
                >
                  <span
                    className="h-1 w-1 rounded-full bg-[#E6A821]/70 transition-[width,background-color] group-hover:w-2 group-hover:bg-[#FDE36E] shrink-0"
                    aria-hidden="true"
                  />
                  <span>{link.label}</span>
                </Link>
              ))}
            </nav>
          </div>

          {/* Column 3: Company & Ecosystem */}
          <div className="w-full min-w-0">
            <h4 className="text-sm sm:text-base font-bold text-white font-heading">
              عن مار وخدماتنا
            </h4>
            <span
              className="mt-2.5 block h-[2px] w-8 bg-gradient-to-r from-[#E6A821] to-[#CB841B] rounded-full"
              aria-hidden="true"
            />
            <nav className="mt-5 flex flex-col items-start gap-1.5" aria-label="روابط الشركة والخدمات">
              {COMPANY_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="group inline-flex min-h-[28px] items-center gap-2 text-xs sm:text-[13px] text-white/82 transition-colors hover:text-[#FDE36E] font-cairo"
                >
                  <span
                    className="h-1 w-1 rounded-full bg-[#E6A821]/70 transition-[width,background-color] group-hover:w-2 group-hover:bg-[#FDE36E] shrink-0"
                    aria-hidden="true"
                  />
                  <span>{link.label}</span>
                </Link>
              ))}
            </nav>
          </div>

          {/* Column 4: Headquarters & Contact */}
          <div className="w-full md:col-span-2 lg:col-span-1 min-w-0">
            <h4 className="text-sm sm:text-base font-bold text-white font-heading">
              المقر الرئيسي والتواصل
            </h4>
            <span
              className="mt-2.5 block h-[2px] w-8 bg-gradient-to-r from-[#E6A821] to-[#CB841B] rounded-full"
              aria-hidden="true"
            />

            <div className="mt-5 space-y-4 font-cairo">
              <div className="flex items-start gap-3">
                <div className="size-8.5 rounded-xl bg-[#E6A821]/12 border border-[#E6A821]/30 flex items-center justify-center shrink-0 mt-0.5 text-[#FDE36E]">
                  <MapPin className="size-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <span className="block text-xs font-medium text-white/70">المقر الرئيسي</span>
                  <span className="text-xs sm:text-sm font-medium text-white/92">
                    {contact?.address || BRAND.contact.cityAr}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="size-8.5 rounded-xl bg-[#E6A821]/12 border border-[#E6A821]/30 flex items-center justify-center shrink-0 mt-0.5 text-[#FDE36E]">
                  <Phone className="size-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <span className="block text-xs leading-tight font-medium text-white/70 mb-0.5">خدمة العملاء والمبيعات</span>
                  <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-mono text-white/92 tabular-nums">
                    <a
                      href={`tel:${(contact?.unifiedNumber || BRAND.contact.primaryPhone.display).replace(/[^0-9+]/g, '')}`}
                      className="transition-colors hover:text-[#FDE36E] inline-flex min-h-[28px] items-center"
                      dir="ltr"
                    >
                      {contact?.unifiedNumber || BRAND.contact.primaryPhone.display}
                    </a>
                    {contact?.mobileNumber &&
                      contact.mobileNumber !== (contact.unifiedNumber || BRAND.contact.primaryPhone.display) && (
                        <>
                          <span className="text-white/40" aria-hidden="true">|</span>
                          <a
                            href={`tel:${contact.mobileNumber.replace(/[^0-9+]/g, '')}`}
                            className="transition-colors hover:text-[#FDE36E] inline-flex min-h-[28px] items-center"
                            dir="ltr"
                          >
                            {contact.mobileNumber}
                          </a>
                        </>
                      )}
                  </div>
                </div>
              </div>

              <a
                href={`mailto:${contact?.companyEmail || BRAND.contact.email}`}
                className="flex items-start gap-3 group min-h-[36px]"
              >
                <div className="size-8.5 rounded-xl bg-[#E6A821]/12 border border-[#E6A821]/30 flex items-center justify-center shrink-0 mt-0.5 text-[#FDE36E] group-hover:border-[#E6A821] transition-colors">
                  <Mail className="size-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <span className="block text-xs font-medium text-white/70">البريد الإلكتروني الرسمي</span>
                  <span
                    className="text-xs sm:text-sm font-medium text-white/92 font-mono group-hover:text-[#FDE36E] transition-colors break-all"
                    dir="ltr"
                  >
                    {contact?.companyEmail || BRAND.contact.email}
                  </span>
                </div>
              </a>

              <div className="flex items-start gap-3">
                <div className="size-8.5 rounded-xl bg-[#E6A821]/12 border border-[#E6A821]/30 flex items-center justify-center shrink-0 mt-0.5 text-[#FDE36E]">
                  <Clock className="size-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <span className="block text-xs font-medium text-white/70">ساعات استقبال العملاء</span>
                  <span className="text-xs text-white/88">السبت - الخميس: 9:00 ص - 9:00 م</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 rounded-2xl border border-white/12 bg-white/[0.04] backdrop-blur-sm p-5 sm:p-6 shadow-lg">
          <div className="max-w-3xl mx-auto text-center space-y-2.5 font-cairo">
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs sm:text-sm text-white/92">
              <span className="inline-flex items-center gap-1.5">
                <span className="text-white/75">رخصة فال للوساطة والتسويق:</span>{' '}
                <strong className="font-mono text-[#FDE36E] font-bold text-sm sm:text-base tabular-nums" dir="ltr">
                  1200003346
                </strong>
              </span>
            </div>
            <p className="text-xs sm:text-[13px] text-white/80 leading-relaxed">
              ملتزمون بكافة اشتراطات الكود السعودي للبناء، وتصاميم هندسية معتمدة وفق أعلى معايير الجودة والاستدامة.
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Copyright & Legal Bar with generous bottom clearance for fixed FloatingContact FABs */}
      <div className="relative z-10 border-t border-white/10 bg-[#060709] pt-6 pb-[clamp(5.25rem,11dvh,6.5rem)]">
        <div className="mar-container flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-[13px] font-cairo text-white/82">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-center sm:text-start">
            <p>
              © {new Date().getFullYear()}{' '}
              <strong className="text-white font-bold">{BRAND.nameAr}</strong> ({BRAND.nameEn}).{' '}
              جميع الحقوق محفوظة.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 text-xs text-white/80">
              <Link href="/terms#privacy" className="inline-flex min-h-[28px] items-center hover:text-white transition-colors">
                سياسة الخصوصية
              </Link>
              <span className="size-1 rounded-full bg-white/35" aria-hidden="true" />
              <Link href="/terms" className="inline-flex min-h-[28px] items-center hover:text-white transition-colors">
                الشروط والأحكام
              </Link>
              <span className="size-1 rounded-full bg-white/35" aria-hidden="true" />
              <Link href="/terms#disclaimer" className="inline-flex min-h-[28px] items-center hover:text-white transition-colors">
                إخلاء المسؤولية
              </Link>
            </div>

            <button
              type="button"
              onClick={scrollToTop}
              aria-label="العودة إلى أعلى الصفحة"
              className="inline-flex min-h-9 items-center gap-2 text-xs font-medium text-white/85 hover:text-[#FDE36E] transition-colors group cursor-pointer"
            >
              <span className="hidden sm:inline">للأعلى</span>
              <div className="size-8 rounded-full bg-white/[0.08] border border-white/20 flex items-center justify-center group-hover:border-[#E6A821] group-hover:bg-[#E6A821]/18 text-[#FDE36E] transition-[background-color,border-color] shadow-sm">
                <ArrowUp className="size-4 group-hover:-translate-y-0.5 transition-transform" aria-hidden="true" />
              </div>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
