'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  LUXURY_EASE,
  RevealEyebrow,
  RevealTitle,
  RevealText,
} from '@/components/motion/LuxuryMotion';
import {
  MapPin,
  Building,
  Phone,
  Mail,
  Clock,
  CheckCircle,
  Send,
  MessageCircle,
  ArrowUpLeft,
  Navigation,
  User,
  HelpCircle,
  PhoneCall,
  Share2,
} from 'lucide-react';
import { Instagram, Facebook, Youtube } from '@/components/ui/SocialBrandIcons';
import { createSubmission } from '@/app/actions/submissions';
import { BRAND, WHATSAPP_MESSAGE, WHATSAPP_URL } from '@/config/brand';
import type { SiteSettingsData } from '@/app/actions/settings';

const WhatsAppIcon = ({ className = 'w-4 h-4' }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0012.04 2zm.01 1.67c2.2 0 4.26.86 5.82 2.42a8.225 8.225 0 012.41 5.83c0 4.54-3.7 8.24-8.24 8.24-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.196 8.196 0 01-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24zm4.52 11.66c-.25-.13-1.47-.72-1.7-.81-.23-.08-.39-.13-.56.13-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.13-1.06-.39-2.03-1.25-.75-.67-1.26-1.5-1.41-1.75-.15-.25-.02-.39.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.17.04-.31-.02-.44-.06-.13-.56-1.35-.77-1.85-.2-.49-.41-.42-.56-.43h-.48c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.1s.9 2.43 1.03 2.6c.13.17 1.77 2.7 4.28 3.79.6.26 1.07.41 1.44.53.6.19 1.15.16 1.58.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.15-1.18-.07-.12-.23-.19-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.454 5.709 1.455h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

interface ContactClientProps {
  initialSettings?: SiteSettingsData | null;
}

export default function ContactClient({ initialSettings }: ContactClientProps) {
  const shouldReduceMotion = useReducedMotion();
  const siteSettings = initialSettings ?? null;

  const activeSocial = siteSettings?.social || BRAND.social;
  const activeContact = siteSettings?.contact;

  const unifiedDisplay = activeContact?.unifiedNumber || BRAND.contact.primaryPhone.display;
  const unifiedTel = (activeContact?.unifiedNumber || BRAND.contact.primaryPhone.display).replace(
    /[^0-9+]/g,
    '',
  );

  const companyEmail = activeContact?.companyEmail || BRAND.contact.email;
  const addressText = activeContact?.address || BRAND.contact.cityAr;

  const rawWhatsapp = siteSettings?.social?.whatsapp || BRAND.contact.primaryPhone.tel;
  const dynamicWhatsappUrl = rawWhatsapp.startsWith('http')
    ? rawWhatsapp
    : `https://wa.me/${rawWhatsapp.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;

  const [residentType, setResidentType] = useState<'citizen' | 'resident'>('citizen');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('general');
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);
  const [activeBranch, setActiveBranch] = useState<'jeddah' | 'riyadh'>('jeddah');

  const fadeUpVariants = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 14 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: shouldReduceMotion ? 0.05 : 0.45, ease: [0.22, 1, 0.36, 1] as const },
    },
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);

    const type = 'contact';
    const subStr =
      subject === 'general'
        ? 'استفسار عام'
        : subject === 'sales'
          ? 'طلب مبيعات'
          : 'طلب معاينة أو حجز';

    try {
      const res = await createSubmission({
        name,
        phone,
        email,
        subject: subStr,
        message,
        type,
        resident_type: residentType,
      });

      if (res.success) {
        setFormSuccess(true);
        setResidentType('citizen');
        setName('');
        setPhone('');
        setEmail('');
        setSubject('general');
        setMessage('');

        setTimeout(() => {
          setFormSuccess(false);
        }, 4000);
      } else {
        alert(res.error || 'حدث خطأ أثناء إرسال طلبك');
      }
    } catch (err) {
      console.error(err);
      alert('حدث خطأ في الشبكة، يرجى المحاولة لاحقا');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <main className="bg-white text-brand-black min-h-screen relative font-cairo" dir="rtl">
      {/* 1. Full-screen Hero Section */}
      <section
        data-pf-full-bleed="true"
        className="mar-subpage-hero relative w-full min-h-[100svh] flex items-center justify-center overflow-hidden bg-[#0d0d0f] pt-20 pb-16 sm:pb-20"
      >
        <div className="pointer-events-none absolute inset-0 z-0 select-none" aria-hidden="true">
          <Image
            src="/hero-bg-3.webp"
            alt=""
            aria-hidden="true"
            fill
            sizes="100vw"
            className="object-cover object-center"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/74 via-black/48 to-black/82 z-10" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(8,10,14,0.56)_0%,rgba(8,10,14,0.35)_55%,rgba(8,10,14,0.68)_100%)] z-10" />
        </div>

        <div className="relative z-20 mar-container py-8 sm:py-12 text-center flex flex-col items-center">
          <RevealEyebrow immediate delay={0.02} className="mb-4">
            <span className="inline-flex items-center gap-2 py-2 px-3 sm:px-4 text-xs sm:text-sm font-bold text-white bg-black/65 border border-[#C98A42]/45 rounded-full font-cairo shadow-[0_4px_20px_rgba(0,0,0,0.3)] backdrop-blur-sm whitespace-nowrap">
              <PhoneCall className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#DA9A4E] shrink-0" aria-hidden="true" />
              <span>خدمة استثنائية • مار العقارية</span>
            </span>
          </RevealEyebrow>

          <h1 className="mar-page-title text-[length:var(--pf-type-h1)] font-bold font-heading mb-6 drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)] text-center">
            <RevealTitle immediate delay={0.08}>
              <span className="block text-white">تواصل مباشرة</span>
            </RevealTitle>{' '}
            <RevealTitle immediate delay={0.2}>
              <span className="block text-[#DA9A4E] drop-shadow-md font-bold mt-1 sm:mt-2">
                مع مستشارينا
              </span>
            </RevealTitle>
          </h1>

          <RevealText immediate delay={0.28}>
            <p className="text-[length:var(--pf-type-lead)] text-[#E2E6EE] font-medium leading-[1.7] mb-8 pf-measure mx-auto text-center font-cairo text-balance drop-shadow-sm">
              فريقنا الاستشاري جاهز لخدمتكم والإجابة عن استفساراتكم، عبر الاتصال المباشر أو المراسلة الفورية بالواتساب.
            </p>
          </RevealText>

          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.54, delay: 0.36, ease: LUXURY_EASE }}
            className="pf-actions flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-md sm:max-w-none mb-8 sm:mb-12"
          >
            <a
              href={`tel:${BRAND.contact.primaryPhone.tel}`}
              className="pf-control w-full sm:w-auto min-h-[44px] py-3 text-sm font-bold btn-premium-gold flex items-center justify-center gap-2 cursor-pointer font-cairo rounded-full"
            >
              <Phone className="w-4 h-4 shrink-0 text-[#111315]" aria-hidden="true" />
              <span>اتصل بنا الآن</span>
            </a>

            <a
              href={dynamicWhatsappUrl || WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="pf-control w-full sm:w-auto min-h-[44px] py-3 text-sm font-bold bg-[#117A42] hover:bg-[#0D6235] text-white border border-white/20 rounded-full flex items-center justify-center gap-2 transition-colors duration-200 shadow-md hover:shadow-lg font-cairo text-center cursor-pointer"
            >
              <WhatsAppIcon className="w-4 h-4 shrink-0" />
              <span>مراسلة فورية عبر واتساب</span>
            </a>
          </motion.div>

          <div
            id="contact-hero-highlights-grid"
            className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full max-w-3xl"
          >
            <div className="flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-black/55 backdrop-blur-sm border border-white/15 text-white/95 text-xs font-cairo">
              <span className="w-2 h-2 rounded-full bg-[#34D399] shrink-0" aria-hidden="true" />
              <span>فريق استشاري متاح ومستعد للرد</span>
            </div>
            <div className="flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-black/55 backdrop-blur-sm border border-white/15 text-white/95 text-xs font-cairo">
              <span className="w-2 h-2 rounded-full bg-[#DA9A4E] shrink-0" aria-hidden="true" />
              <span>استشارات تملك واستثمار معتمدة</span>
            </div>
            <div className="flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-black/55 backdrop-blur-sm border border-white/15 text-white/95 text-xs font-cairo">
              <span className="w-2 h-2 rounded-full bg-[#34D399] shrink-0" aria-hidden="true" />
              <span>متابعة فورية على مدار الساعة</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Main Content: Form & Corporate Branches Info */}
      <section className="mar-section-space relative z-10 bg-[#FAF8F5] border-b border-gray-200/70">
        <div className="mar-container">
          <div id="contact-main-grid" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Right Column: Contact Form */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 'some', margin: '0px 0px -15% 0px' }}
              variants={fadeUpVariants}
              className="lg:col-span-7"
            >
              <div className="p-6 sm:p-8 bg-white border border-gray-200 hover:border-[#C98A42]/40 transition-colors rounded-3xl shadow-sm h-full flex flex-col justify-between relative overflow-hidden">
                <div
                  className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#A66B2B] via-[#C98A42] to-[#DA9A4E]"
                  aria-hidden="true"
                />

                <AnimatePresence mode="wait">
                  {!formSuccess ? (
                    <motion.div key="contact-form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <h2 className="text-[length:var(--pf-type-h2)] font-bold text-brand-black mb-2 font-heading text-right">
                        إرسال استفسار استثماري
                      </h2>
                      <p className="text-base pf-measure text-gray-600 mb-6 leading-relaxed text-right font-cairo">
                        يرجى تعبئة الحقول وسيقوم مستشارنا العقاري المعتمد بالتواصل معكم لتقديم الاستشارة اللازمة.
                      </p>

                      <form onSubmit={handleContactSubmit} className="space-y-4">
                        <div className="text-right">
                          <span className="block text-sm font-bold text-gray-700 mb-2 font-cairo">الصفة</span>
                          <div className="grid grid-cols-2 gap-2 p-2 bg-gray-100/90 border border-gray-200 rounded-xl">
                            <button
                              type="button"
                              onClick={() => setResidentType('citizen')}
                              className={`pf-control min-h-[44px] py-2 rounded-lg text-sm font-bold transition-colors font-cairo cursor-pointer text-center ${
                                residentType === 'citizen'
                                  ? 'bg-[#111315] text-[#DA9A4E] border border-[#C98A42]/40 shadow-sm'
                                  : 'text-gray-700 hover:text-black bg-transparent border border-transparent'
                              }`}
                            >
                              مواطن
                            </button>
                            <button
                              type="button"
                              onClick={() => setResidentType('resident')}
                              className={`pf-control min-h-[44px] py-2 rounded-lg text-sm font-bold transition-colors font-cairo cursor-pointer text-center ${
                                residentType === 'resident'
                                  ? 'bg-[#111315] text-[#DA9A4E] border border-[#C98A42]/40 shadow-sm'
                                  : 'text-gray-700 hover:text-black bg-transparent border border-transparent'
                              }`}
                            >
                              مقيم
                            </button>
                          </div>
                        </div>

                        <div className="text-right">
                          <label htmlFor="contact-name" className="block text-sm font-bold text-gray-700 mb-2 font-cairo">
                            الاسم بالكامل
                          </label>
                          <div className="flex items-center bg-gray-50 border border-gray-200 focus-within:border-[#C98A42] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#C98A42]/20 rounded-xl ps-3 text-gray-600 focus-within:text-[#945E24] transition-[border-color,background-color,color]">
                            <User className="w-4 h-4 shrink-0 pointer-events-none" aria-hidden="true" />
                            <input
                              id="contact-name"
                              type="text"
                              required
                              value={name}
                              onChange={(e) => setName(e.target.value)}
                              className="block flex-1 min-w-0 min-h-[45px] bg-transparent border-0 px-4 py-3 text-sm text-brand-black placeholder:text-gray-500 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#309EED] font-cairo"
                              placeholder="الاسم الثلاثي"
                            />
                          </div>
                        </div>

                        <div id="contact-phone-email-grid" className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                          <div className="text-right">
                            <label htmlFor="contact-phone" className="block text-sm font-bold text-gray-700 mb-2 font-cairo">
                              رقم الجوال
                            </label>
                            <div className="flex items-center bg-gray-50 border border-gray-200 focus-within:border-[#C98A42] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#C98A42]/20 rounded-xl ps-3 text-gray-600 focus-within:text-[#945E24] transition-[border-color,background-color,color]">
                              <Phone className="w-4 h-4 shrink-0 pointer-events-none" aria-hidden="true" />
                              <input
                                id="contact-phone"
                                type="tel"
                                required
                                pattern="^(05|009665|\+9665)\d{8}$"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                className="block flex-1 min-w-0 min-h-[45px] bg-transparent border-0 px-4 py-3 text-sm text-brand-black placeholder:text-gray-500 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#309EED] text-left font-mono"
                                placeholder="05xxxxxxxx"
                                dir="ltr"
                              />
                            </div>
                          </div>

                          <div className="text-right">
                            <label htmlFor="contact-email" className="block text-sm font-bold text-gray-700 mb-2 font-cairo">
                              البريد الإلكتروني (اختياري)
                            </label>
                            <div className="flex items-center bg-gray-50 border border-gray-200 focus-within:border-[#C98A42] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#C98A42]/20 rounded-xl ps-3 text-gray-600 focus-within:text-[#945E24] transition-[border-color,background-color,color]">
                              <Mail className="w-4 h-4 shrink-0 pointer-events-none" aria-hidden="true" />
                              <input
                                id="contact-email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="block flex-1 min-w-0 min-h-[45px] bg-transparent border-0 px-4 py-3 text-sm text-brand-black placeholder:text-gray-500 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#309EED] text-left font-mono"
                                placeholder="username@domain.com"
                                dir="ltr"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="text-right">
                          <label htmlFor="contact-subject" className="block text-sm font-bold text-gray-700 mb-2 font-cairo">
                            موضوع الاستفسار
                          </label>
                          <div className="flex items-center bg-gray-50 border border-gray-200 focus-within:border-[#C98A42] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#C98A42]/20 rounded-xl px-3 text-gray-600 focus-within:text-[#945E24] transition-[border-color,background-color,color]">
                            <HelpCircle className="w-4 h-4 shrink-0 pointer-events-none" aria-hidden="true" />
                            <select
                              id="contact-subject"
                              value={subject}
                              onChange={(e) => setSubject(e.target.value)}
                              className="pf-control block flex-1 min-w-0 min-h-[45px] bg-transparent border-0 py-3 text-sm text-brand-black rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#309EED] appearance-none cursor-pointer font-cairo"
                            >
                              <option value="general">استفسار عام</option>
                              <option value="buy">شراء وحدة سكنية فاخرة</option>
                              <option value="invest">فرص ومشاريع استثمارية</option>
                              <option value="visit">طلب حجز موعد معاينة ميدانية</option>
                            </select>
                            <span className="pointer-events-none shrink-0 text-[#945E24]" aria-hidden="true">
                              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                                <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                              </svg>
                            </span>
                          </div>
                        </div>

                        <div className="text-right">
                          <label htmlFor="contact-message" className="block text-sm font-bold text-gray-700 mb-2 font-cairo">
                            تفاصيل الرسالة
                          </label>
                          <div className="flex items-start bg-gray-50 border border-gray-200 focus-within:border-[#C98A42] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#C98A42]/20 rounded-xl p-3 text-gray-600 focus-within:text-[#945E24] transition-[border-color,background-color,color]">
                            <MessageCircle className="w-4 h-4 mt-2 shrink-0 pointer-events-none" aria-hidden="true" />
                            <textarea
                              id="contact-message"
                              required
                              rows={2}
                              value={message}
                              onChange={(e) => setMessage(e.target.value)}
                              className="pf-control block flex-1 min-w-0 min-h-[45px] bg-transparent border-0 py-1 text-sm leading-snug text-brand-black placeholder:text-gray-500 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#309EED] resize-none font-cairo"
                              placeholder="اكتب استفسارك بالتفصيل للمشروع أو المواصفات..."
                            />
                          </div>
                        </div>

                        <div className="pt-2">
                          <button
                            type="submit"
                            disabled={isSending}
                            className="btn-premium-gold pf-control w-full min-h-[44px] py-3 rounded-full text-sm font-bold flex items-center justify-center gap-2 cursor-pointer font-cairo disabled:opacity-50"
                          >
                            {isSending ? (
                              <span>جاري إرسال طلبكم...</span>
                            ) : (
                              <>
                                <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
                                <span>إرسال الرسالة</span>
                              </>
                            )}
                          </button>
                        </div>
                      </form>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="success-screen"
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.3 }}
                      className="py-12 flex flex-col items-center justify-center text-center space-y-6 font-cairo"
                    >
                      <div className="w-16 h-16 rounded-full bg-[#C98A42]/10 border-2 border-[#C98A42] flex items-center justify-center">
                        <CheckCircle className="w-8 h-8 text-[#945E24]" aria-hidden="true" />
                      </div>
                      <div className="space-y-2 max-w-md">
                        <h3 className="text-[length:var(--pf-type-h3)] font-bold text-brand-black font-heading">
                          تم استلام رسالتكم بنجاح
                        </h3>
                        <p className="text-base text-gray-600 leading-relaxed pt-2 pf-measure">
                          نشكر اهتمامكم بشركة مار العقارية. سيتواصل معكم المستشار المختص عبر الهاتف أو الواتساب خلال وقت وجيز.
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>

            {/* Left Column: Branch Switcher & Details */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 'some', margin: '0px 0px -15% 0px' }}
              variants={fadeUpVariants}
              className="lg:col-span-5"
            >
              <div className="p-6 sm:p-8 bg-white border border-gray-200 hover:border-[#C98A42]/40 transition-colors rounded-3xl shadow-sm h-full flex flex-col justify-between gap-6 relative overflow-hidden">
                <div className="space-y-4">
                  <h2 className="text-sm font-bold text-[#945E24] font-heading text-right">
                    تواصل مع مار العقارية
                  </h2>

                  <div className="flex flex-wrap gap-2 p-2 bg-gray-100/90 border border-gray-200 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setActiveBranch('jeddah')}
                      className={`pf-control flex-1 min-w-0 min-h-[45px] py-2 rounded-lg text-sm font-bold whitespace-nowrap transition-colors font-cairo cursor-pointer text-center ${
                        activeBranch === 'jeddah'
                          ? 'bg-[#111315] text-[#DA9A4E] border border-[#C98A42]/40 shadow-sm'
                          : 'text-gray-700 hover:text-black bg-transparent border border-transparent'
                      }`}
                    >
                      الاتصال المباشر
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveBranch('riyadh')}
                      className={`pf-control flex-1 min-w-0 min-h-[45px] py-2 rounded-lg text-sm font-bold whitespace-nowrap transition-colors font-cairo cursor-pointer text-center ${
                        activeBranch === 'riyadh'
                          ? 'bg-[#111315] text-[#DA9A4E] border border-[#C98A42]/40 shadow-sm'
                          : 'text-gray-700 hover:text-black bg-transparent border border-transparent'
                      }`}
                    >
                      محادثة واتساب
                    </button>
                  </div>
                </div>

                <div className="flex-1 flex flex-col justify-center min-h-[200px]">
                  <AnimatePresence mode="wait">
                    {activeBranch === 'jeddah' ? (
                      <motion.div
                        key="call-channel"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.22 }}
                        className="space-y-4 text-right"
                      >
                        <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                          <Building className="w-5 h-5 text-[#945E24] shrink-0" aria-hidden="true" />
                          <h3 className="font-bold text-brand-black text-[length:var(--pf-type-h3)] font-heading">
                            الاتصال الهاتفي المباشر
                          </h3>
                        </div>

                        <div className="space-y-3 text-base text-gray-700 font-cairo">
                          <p className="flex items-start gap-2">
                            <MapPin className="w-4 h-4 text-[#945E24] shrink-0 mt-1" aria-hidden="true" />
                            <span>{addressText}</span>
                          </p>
                          <p className="flex items-center gap-2">
                            <Phone className="w-4 h-4 text-[#945E24] shrink-0" aria-hidden="true" />
                            <span className="font-mono text-base font-bold text-brand-black tabular-nums" dir="ltr">
                              {unifiedDisplay}
                            </span>
                          </p>
                          <p className="flex items-center gap-2">
                            <Mail className="w-4 h-4 text-[#945E24] shrink-0" aria-hidden="true" />
                            <span className="font-mono text-sm break-all" dir="ltr">
                              {companyEmail}
                            </span>
                          </p>
                          <p className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-[#945E24] shrink-0" aria-hidden="true" />
                            <span>فريق مستشاري مار العقارية متاح للإجابة على استفساراتكم.</span>
                          </p>
                        </div>

                        <div className="pt-2 flex flex-wrap gap-3">
                          <a
                            href={`tel:${unifiedTel}`}
                            className="btn-mar-black pf-control min-h-[44px] py-3 text-sm font-bold rounded-full flex items-center gap-2 shadow-sm font-cairo text-white hover:text-[#DA9A4E]"
                          >
                            <Phone className="w-4 h-4 text-[#DA9A4E]" aria-hidden="true" /> اتصل بنا الآن
                          </a>
                          <a
                            href={dynamicWhatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="pf-control min-h-[44px] py-3 bg-[#117A42] hover:bg-[#0D6235] text-white rounded-full text-sm font-bold flex items-center gap-2 transition-colors shadow-md hover:shadow-lg font-cairo cursor-pointer"
                          >
                            <WhatsAppIcon className="w-4 h-4 shrink-0" /> مراسلة عبر واتساب
                          </a>
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="whatsapp-channel"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.22 }}
                        className="space-y-4 text-right"
                      >
                        <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                          <Building className="w-5 h-5 text-[#945E24] shrink-0" aria-hidden="true" />
                          <h3 className="font-bold text-brand-black text-[length:var(--pf-type-h3)] font-heading">
                            خدمة المراسلة عبر واتساب
                          </h3>
                        </div>

                        <div className="space-y-3 text-base text-gray-700 font-cairo">
                          <p className="flex items-start gap-2">
                            <MapPin className="w-4 h-4 text-[#945E24] shrink-0 mt-1" aria-hidden="true" />
                            <span>خدمة فورية لاستلام بروشورات المشاريع والمخططات الهندسية.</span>
                          </p>
                          <p className="flex items-center gap-2">
                            <Phone className="w-4 h-4 text-[#945E24] shrink-0" aria-hidden="true" />
                            <span className="font-mono text-base font-bold text-brand-black tabular-nums" dir="ltr">
                              {unifiedDisplay}
                            </span>
                          </p>
                          <p className="flex items-center gap-2">
                            <Mail className="w-4 h-4 text-[#945E24] shrink-0" aria-hidden="true" />
                            <span className="font-mono text-sm break-all" dir="ltr">
                              {companyEmail}
                            </span>
                          </p>
                          <p className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-[#945E24] shrink-0" aria-hidden="true" />
                            <span>متابعة وتحديث فوري للوحدات المتاحة وحجز المعاينات.</span>
                          </p>
                        </div>

                        <div className="pt-2 flex flex-wrap gap-3">
                          <a
                            href={dynamicWhatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="pf-control min-h-[44px] py-3 bg-[#117A42] hover:bg-[#0D6235] text-white rounded-full text-sm font-bold flex items-center gap-2 transition-colors shadow-md hover:shadow-lg font-cairo cursor-pointer"
                          >
                            <WhatsAppIcon className="w-4 h-4 shrink-0" /> فتح محادثة واتساب فورية
                          </a>
                          <a
                            href={`tel:${unifiedTel}`}
                            className="btn-mar-black pf-control min-h-[44px] py-3 text-sm font-bold rounded-full flex items-center gap-2 shadow-sm font-cairo text-white hover:text-[#DA9A4E]"
                          >
                            <Phone className="w-4 h-4 text-[#DA9A4E]" aria-hidden="true" /> اتصال هاتفي
                          </a>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row gap-4 items-center">
                  <div className="relative w-full sm:w-20 h-20 rounded-xl overflow-hidden border border-gray-200 shrink-0 shadow-xs">
                    <Image
                      src="/projects/villa_3d_render.webp"
                      alt="مقر المركز الرئيسي"
                      fill
                      loading="lazy"
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                  <div className="text-right flex-1 space-y-1">
                    <h3 className="font-bold text-brand-black text-sm font-heading">موقع المركز الرئيسي</h3>
                    <p className="text-xs text-gray-600 leading-relaxed font-cairo">{BRAND.contact.cityAr}</p>
                    <div className="pt-1">
                      <a
                        href="https://maps.google.com/?q=MAR+Real+Estate+Jeddah"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center gap-2 text-[#945E24] hover:text-[#7A4B1B] text-sm font-bold transition-colors font-cairo underline underline-offset-4"
                      >
                        <Navigation className="w-4 h-4" aria-hidden="true" />
                        <span>عرض الاتجاهات على خرائط Google</span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 3. Social Media Grid Section */}
      <section className="mar-container mar-section-space relative z-10">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 'some', margin: '0px 0px -15% 0px' }}
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.07 } },
          }}
          className="flex flex-col items-center text-center mb-12"
        >
          <motion.span
            variants={fadeUpVariants}
            className="inline-flex items-center gap-2 py-2 px-4 text-sm font-bold text-white bg-[#111315] border border-white/20 rounded-full mb-3 font-cairo shadow-sm"
          >
            <Share2 className="w-4 h-4 text-white shrink-0" aria-hidden="true" />
            <span>منصاتنا الرقمية</span>
          </motion.span>
          <motion.h2
            variants={fadeUpVariants}
            className="mar-section-title font-bold text-brand-black leading-tight font-heading"
          >
            شبكاتنا الاجتماعية الرسمية
          </motion.h2>
          <motion.div
            variants={fadeUpVariants}
            className="mt-4 flex items-center justify-center gap-2"
            aria-hidden="true"
          >
            <div className="w-12 h-[1px] bg-gradient-to-r from-transparent to-[#C98A42]/50" />
            <div className="w-2 h-2 rotate-45 border border-[#C98A42]/60 bg-white" />
            <div className="w-12 h-[1px] bg-gradient-to-l from-transparent to-[#C98A42]/50" />
          </motion.div>
        </motion.div>

        <motion.div
          id="contact-social-grid"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 'some', margin: '0px 0px -15% 0px' }}
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.06 } },
          }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          <motion.div
            variants={fadeUpVariants}
            className="p-6 bg-[#F7F7F7] border border-gray-200 hover:border-[#C98A42] hover:-translate-y-1 rounded-3xl shadow-sm flex flex-col justify-between items-start text-right transition-[transform,border-color,box-shadow] duration-300 relative overflow-hidden group min-h-[250px] hover:shadow-[0_16px_36px_rgba(0,0,0,0.06),0_0_0_1px_rgba(201,138,66,0.3)]"
          >
            <div className="w-full">
              <div className="w-12 h-12 rounded-2xl bg-[#111315] border border-[#C98A42]/30 flex items-center justify-center text-[#DA9A4E] mb-4 transition-transform duration-300 group-hover:scale-105 shadow-sm">
                <Instagram className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-bold text-brand-black text-[length:var(--pf-type-h3)] font-heading">إنستغرام</h3>
              <span className="text-xs text-[#945E24] font-mono font-bold" dir="ltr">
                @mar.realestate
              </span>
              <p className="text-base text-gray-600 leading-relaxed mt-3 mb-6 font-cairo">
                تابع تغطياتنا الميدانية وجولاتنا الحية لمشاريعنا الفاخرة أولا بأول.
              </p>
            </div>
            <a
              href={activeSocial.instagram || BRAND.social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="pf-control w-full min-h-[45px] py-3 bg-white hover:bg-[#111315] text-brand-black hover:text-[#DA9A4E] border border-gray-200 hover:border-[#C98A42]/40 rounded-full text-sm font-bold whitespace-nowrap flex items-center justify-center gap-2 transition-colors shadow-xs font-cairo mt-auto"
            >
              <span>تابعنا</span>
              <ArrowUpLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            </a>
          </motion.div>

          <motion.div
            variants={fadeUpVariants}
            className="p-6 bg-[#F7F7F7] border border-gray-200 hover:border-[#C98A42] hover:-translate-y-1 rounded-3xl shadow-sm flex flex-col justify-between items-start text-right transition-[transform,border-color,box-shadow] duration-300 relative overflow-hidden group min-h-[250px] hover:shadow-[0_16px_36px_rgba(0,0,0,0.06),0_0_0_1px_rgba(201,138,66,0.3)]"
          >
            <div className="w-full">
              <div className="w-12 h-12 rounded-2xl bg-[#111315] border border-[#C98A42]/30 flex items-center justify-center text-[#DA9A4E] mb-4 transition-transform duration-300 group-hover:scale-105 shadow-sm">
                <Youtube className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-bold text-brand-black text-[length:var(--pf-type-h3)] font-heading">يوتيوب</h3>
              <span className="text-xs text-[#945E24] font-mono font-bold" dir="ltr">
                Mar Real Estate
              </span>
              <p className="text-base text-gray-600 leading-relaxed mt-3 mb-6 font-cairo">
                شاهد العروض السينمائية وجولات الفيديو عالية الدقة لوحداتنا ومشاريعنا.
              </p>
            </div>
            <a
              href={activeSocial.youtube || BRAND.social.youtube}
              target="_blank"
              rel="noopener noreferrer"
              className="pf-control w-full min-h-[45px] py-3 bg-white hover:bg-[#111315] text-brand-black hover:text-[#DA9A4E] border border-gray-200 hover:border-[#C98A42]/40 rounded-full text-sm font-bold whitespace-nowrap flex items-center justify-center gap-2 transition-colors shadow-xs font-cairo mt-auto"
            >
              <span>القناة</span>
              <ArrowUpLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            </a>
          </motion.div>

          <motion.div
            variants={fadeUpVariants}
            className="p-6 bg-[#F7F7F7] border border-gray-200 hover:border-[#C98A42] hover:-translate-y-1 rounded-3xl shadow-sm flex flex-col justify-between items-start text-right transition-[transform,border-color,box-shadow] duration-300 relative overflow-hidden group min-h-[250px] hover:shadow-[0_16px_36px_rgba(0,0,0,0.06),0_0_0_1px_rgba(201,138,66,0.3)]"
          >
            <div className="w-full">
              <div className="w-12 h-12 rounded-2xl bg-[#111315] border border-[#C98A42]/30 flex items-center justify-center text-[#DA9A4E] mb-4 transition-transform duration-300 group-hover:scale-105 shadow-sm">
                <Facebook className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-bold text-brand-black text-[length:var(--pf-type-h3)] font-heading">فيسبوك</h3>
              <span className="text-xs text-[#945E24] font-mono font-bold" dir="ltr">
                Mar1RealEstate
              </span>
              <p className="text-base text-gray-600 leading-relaxed mt-3 mb-6 font-cairo">
                تابع أخبار مار العقارية وأحدث المشاريع والعروض المنشورة.
              </p>
            </div>
            <a
              href={activeSocial.facebook || BRAND.social.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="pf-control w-full min-h-[45px] py-3 bg-white hover:bg-[#111315] text-brand-black hover:text-[#DA9A4E] border border-gray-200 hover:border-[#C98A42]/40 rounded-full text-sm font-bold whitespace-nowrap flex items-center justify-center gap-2 transition-colors shadow-xs font-cairo mt-auto"
            >
              <span>الصفحة</span>
              <ArrowUpLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            </a>
          </motion.div>

          <motion.div
            variants={fadeUpVariants}
            className="p-6 bg-[#F7F7F7] border border-gray-200 hover:border-[#C98A42] hover:-translate-y-1 rounded-3xl shadow-sm flex flex-col justify-between items-start text-right transition-[transform,border-color,box-shadow] duration-300 relative overflow-hidden group min-h-[250px] hover:shadow-[0_16px_36px_rgba(0,0,0,0.06),0_0_0_1px_rgba(201,138,66,0.3)]"
          >
            <div className="w-full">
              <div className="w-12 h-12 rounded-2xl bg-[#111315] border border-[#C98A42]/30 flex items-center justify-center text-[#DA9A4E] mb-4 transition-transform duration-300 group-hover:scale-105 shadow-sm">
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </div>
              <h3 className="font-bold text-brand-black text-[length:var(--pf-type-h3)] font-heading">منصة إكس</h3>
              <span className="text-xs text-[#945E24] font-mono font-bold" dir="ltr">
                @Mar_Real_Estate
              </span>
              <p className="text-base text-gray-600 leading-relaxed mt-3 mb-6 font-cairo">
                ابق على اطلاع بآخر أخبار التطوير العقاري وتحديثات مشاريعنا.
              </p>
            </div>
            <a
              href={activeSocial.x || BRAND.social.x}
              target="_blank"
              rel="noopener noreferrer"
              className="pf-control w-full min-h-[45px] py-3 bg-white hover:bg-[#111315] text-brand-black hover:text-[#DA9A4E] border border-gray-200 hover:border-[#C98A42]/40 rounded-full text-sm font-bold whitespace-nowrap flex items-center justify-center gap-2 transition-colors shadow-xs font-cairo mt-auto"
            >
              <span>التحديثات</span>
              <ArrowUpLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            </a>
          </motion.div>
        </motion.div>
      </section>
    </main>
  );
}
