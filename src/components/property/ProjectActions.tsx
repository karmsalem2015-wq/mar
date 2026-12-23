// src/components/property/ProjectActions.tsx
'use client';

import React from 'react';
import { Phone, MessageCircle } from 'lucide-react';
import { useInquiryStore } from '@/store/useInquiryStore';

interface ProjectInquiryProps {
  whatsappLink: string;
}

export function ProjectSidebarInquiry({ whatsappLink }: ProjectInquiryProps) {
  const openInquiry = useInquiryStore((state) => state.open);

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={openInquiry}
        className="w-full pf-control flex font-bold btn-mar-black rounded-full cursor-pointer font-cairo shadow-md"
      >
        <Phone className="w-4 h-4 shrink-0 text-[#DA9A4E]" aria-hidden="true" />
        <span>حجز استشارة أو موعد زيارة</span>
      </button>

      <a
        href={whatsappLink}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full pf-control flex font-bold bg-[#117A42] hover:bg-[#0D6235] text-white rounded-full transition-colors duration-200 text-center font-cairo shadow-sm"
      >
        <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>مراسلة عبر واتساب</span>
      </a>
    </div>
  );
}
