// src/components/layout/InquiryModal.tsx
'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, CheckCircle, Loader2, CalendarCheck } from 'lucide-react';
import { useInquiryStore } from '../../store/useInquiryStore';
import { createSubmission } from '../../app/actions/submissions';

export default function InquiryModal() {
  const isOpen = useInquiryStore((state) => state.isOpen);
  const close = useInquiryStore((state) => state.close);
  const [inquirySuccess, setInquirySuccess] = useState<boolean>(false);
  const [isSending, setIsSending] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const handleInquirySubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSending(true);
    setError('');

    const form = e.currentTarget;
    const nameInput = form.querySelector('#inquiry-name') as HTMLInputElement;
    const phoneInput = form.querySelector('#inquiry-phone') as HTMLInputElement;
    const cityInput = form.querySelector('#inquiry-city') as HTMLInputElement;
    const notesInput = form.querySelector('#inquiry-notes') as HTMLTextAreaElement;

    try {
      const res = await createSubmission({
        name: nameInput.value,
        phone: phoneInput.value,
        email: '',
        subject: `طلب حجز معاينة في ${cityInput.value}`,
        message: notesInput.value || `طلب حجز معاينة خاصة. المدينة المفضلة: ${cityInput.value}`,
        type: 'property_inquiry',
        resident_type: 'citizen'
      });

      if (res.success) {
        setInquirySuccess(true);
        form.reset();
        setTimeout(() => {
          close();
          setInquirySuccess(false);
        }, 2500);
      } else {
        setError(res.error || 'فشل إرسال طلب المعاينة');
      }
    } catch (err) {
      setError('حدث خطأ في الشبكة، يرجى المحاولة لاحقا');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition-opacity duration-250 animate-fade-in"
          onClick={close}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-2xl bg-white border border-gray-200 shadow-2xl rounded-3xl p-6 sm:p-8 text-right overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="absolute top-0 end-0 w-48 h-48 bg-[#C98A42]/5 rounded-full blur-3xl pointer-events-none" aria-hidden="true" />

            <button
              type="button"
              className="absolute top-6 end-6 p-0 size-11 flex items-center justify-center text-gray-600 hover:text-[#DA9A4E] bg-gray-100 hover:bg-[#111315] rounded-xl border border-gray-200 hover:border-[#C98A42] transition-colors duration-200 cursor-pointer"
              onClick={close}
              aria-label="إغلاق"
              title="إغلاق نافذة الحجز"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>

            {/* Header */}
            <div className="mb-8 pb-4 border-b border-gray-100">
              <span className="inline-flex items-center gap-2 px-3 py-1 text-[length:var(--pf-type-micro)] font-bold text-white bg-[#111315] border border-white/20 rounded-full mb-2 font-cairo shadow-sm">
                <CalendarCheck className="w-3.5 h-3.5 text-white shrink-0" aria-hidden="true" />
                <span>حجز موعد ومعاينة خاصة</span>
              </span>
              <h2 className="text-[length:var(--pf-type-h3)] sm:text-[length:var(--pf-type-h2)] font-bold text-brand-black leading-tight font-heading">
                طلب معاينة عقارية فاخرة
              </h2>
            </div>

            {/* Form */}
            <form onSubmit={handleInquirySubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="inquiry-name" className="block text-[length:var(--pf-type-label)] font-bold text-gray-700 mb-2 font-cairo">الاسم بالكامل</label>
                  <input
                    id="inquiry-name"
                    type="text"
                    required
                    className="pf-control block w-full bg-gray-50 border border-gray-200 focus:border-[#C98A42] focus:bg-white rounded-xl text-[length:var(--pf-type-label)] font-normal text-brand-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#C98A42]/20 transition-all font-cairo"
                    placeholder="الاسم الثلاثي"
                  />
                </div>

                <div>
                  <label htmlFor="inquiry-phone" className="block text-[length:var(--pf-type-label)] font-bold text-gray-700 mb-2 font-cairo">رقم الجوال</label>
                  <input
                    id="inquiry-phone"
                    type="tel"
                    required
                    pattern="^(05|009665|\+9665)\d{8}$"
                    className="pf-control block w-full bg-gray-50 border border-gray-200 focus:border-[#C98A42] focus:bg-white rounded-xl text-[length:var(--pf-type-label)] font-normal text-brand-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#C98A42]/20 transition-all text-left font-mono font-cairo"
                    placeholder="05xxxxxxxx"
                  />
                </div>

                <div>
                  <label htmlFor="inquiry-city" className="block text-[length:var(--pf-type-label)] font-bold text-gray-700 mb-2 font-cairo">المدينة المفضلة</label>
                  <input
                    id="inquiry-city"
                    type="text"
                    required
                    className="pf-control block w-full bg-gray-50 border border-gray-200 focus:border-[#C98A42] focus:bg-white rounded-xl text-[length:var(--pf-type-label)] font-normal text-brand-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#C98A42]/20 transition-all font-cairo"
                    placeholder="جدة أو الرياض"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="inquiry-notes" className="block text-[length:var(--pf-type-label)] font-bold text-gray-700 mb-2 font-cairo">ملاحظات أو متطلبات خاصة (اختياري)</label>
                <textarea
                  id="inquiry-notes"
                  rows={3}
                  className="pf-control block w-full bg-gray-50 border border-gray-200 focus:border-[#C98A42] focus:bg-white rounded-xl text-[length:var(--pf-type-label)] font-normal text-brand-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#C98A42]/20 transition-all resize-none font-cairo"
                  placeholder="مثال: رغبة في روف من 5 غرف في شمال جدة..."
                />
              </div>

              {error && (
                <p className="text-[length:var(--pf-type-caption)] text-red-500 font-bold mb-3 font-cairo">
                  ⚠️ {error}
                </p>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSending}
                  className="pf-control w-full rounded-xl text-[length:var(--pf-type-label)] font-bold bg-[#111315] hover:bg-[#C98A42] hover:text-[#111315] text-[#E5AD68] border border-[#C98A42]/40 hover:border-[#C98A42] flex items-center justify-center gap-2 cursor-pointer transition-all duration-200 font-cairo disabled:opacity-50 shadow-md hover:shadow-lg"
                >
                  {isSending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                      <span>جاري إرسال طلبك...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 shrink-0 text-[#C98A42]" aria-hidden="true" />
                      <span>تأكيد طلب حجز المعاينة الخاصة</span>
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Success Popup inside Modal */}
            <AnimatePresence>
              {inquirySuccess && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-white/98 rounded-3xl p-8 flex flex-col items-center justify-center text-center space-y-4 font-cairo"
                >
                  <div className="w-16 h-16 rounded-full bg-[#111315] border border-[#C98A42]/40 flex items-center justify-center">
                    <CheckCircle className="w-8 h-8 text-[#C98A42]" aria-hidden="true" />
                  </div>
                  <h3 className="text-[length:var(--pf-type-h3)] font-bold text-brand-black font-heading">تم إرسال طلب المعاينة بنجاح</h3>
                  <p className="text-[length:var(--pf-type-caption)] text-gray-500 max-w-sm">سيتم الاتصال بك لتنسيق موعد الجولة الحية والخاصة مع مستشار مبيعات مار العقارية.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
