// src/components/ui/MediaGallery.tsx
'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { Camera, Video, ChevronRight, ChevronLeft, Rotate3d } from 'lucide-react';

interface MediaGalleryProps {
  images: string[];
  videos?: string[];
  virtualTour?: string;
  title: string;
  badgeNote?: string;
}

export default function MediaGallery({ images, videos = [], virtualTour, title, badgeNote }: MediaGalleryProps) {
  const [activeTab, setActiveTab] = useState<'photos' | 'video' | 'tour'>('photos');
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [animateZoom, setAnimateZoom] = useState(false);

  const hasVideo = videos && videos.length > 0;
  const activeVideoUrl = hasVideo ? videos[currentVideoIndex] : null;
  const hasTour = !!virtualTour;

  // Autoplay slideshow for photos
  useEffect(() => {
    if (activeTab !== 'photos' || images.length <= 1 || isHovered) return;

    const timer = setInterval(() => {
      setCurrentPhotoIndex((prev) => (prev + 1) % images.length);
    }, 6000); // 6 seconds interval matching hero slider

    return () => clearInterval(timer);
  }, [activeTab, images.length, isHovered]);

  // Cinematic zoom transition effect on index change
  useEffect(() => {
    setAnimateZoom(false);
    const zoomTimeout = setTimeout(() => {
      setAnimateZoom(true);
    }, 100);
    return () => clearTimeout(zoomTimeout);
  }, [currentPhotoIndex]);

  const handlePrevImage = () => {
    setCurrentPhotoIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNextImage = () => {
    setCurrentPhotoIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="h-[clamp(22rem,56svh,44rem)] md:h-[clamp(28rem,68svh,48rem)] flex flex-col bg-white border border-gray-200 rounded-3xl overflow-hidden shadow-xl">
      {/* Media Switcher Header */}
      <div className="flex flex-wrap border-b border-gray-200 bg-gray-50/80 p-2 gap-2 shrink-0">
        <button
          type="button"
          onClick={() => setActiveTab('photos')}
          className={`flex min-h-[40px] items-center gap-2 px-5 py-2 rounded-full text-xs sm:text-sm font-bold transition-[background-color,color,border-color] cursor-pointer font-cairo ${
            activeTab === 'photos'
              ? 'bg-[#111315] text-white border border-[#E6A821] shadow-md'
              : 'text-gray-700 hover:text-brand-black hover:bg-gray-100 border border-transparent'
          }`}
        >
          <Camera className={`w-4 h-4 ${activeTab === 'photos' ? 'text-[#FDE36E]' : 'text-gray-600'}`} aria-hidden="true" />
          <span>معرض الصور ({images.length})</span>
        </button>

        {hasVideo && (
          <button
            type="button"
            onClick={() => setActiveTab('video')}
            className={`flex min-h-[40px] items-center gap-2 px-5 py-2 rounded-full text-xs sm:text-sm font-bold transition-[background-color,color,border-color] cursor-pointer font-cairo ${
              activeTab === 'video'
                ? 'bg-[#111315] text-white border border-[#E6A821] shadow-md'
                : 'text-gray-700 hover:text-brand-black hover:bg-gray-100 border border-transparent'
            }`}
          >
            <Video className={`w-4 h-4 ${activeTab === 'video' ? 'text-[#FDE36E]' : 'text-gray-600'}`} aria-hidden="true" />
            <span>فيديو العرض</span>
          </button>
        )}

        {hasTour && (
          <button
            type="button"
            onClick={() => setActiveTab('tour')}
            className={`flex min-h-[40px] items-center gap-2 px-5 py-2 rounded-full text-xs sm:text-sm font-bold transition-[background-color,color,border-color] cursor-pointer font-cairo ${
              activeTab === 'tour'
                ? 'bg-[#111315] text-white border border-[#E6A821] shadow-md'
                : 'text-gray-700 hover:text-brand-black hover:bg-gray-100 border border-transparent'
            }`}
          >
            <Rotate3d className={`w-4 h-4 ${activeTab === 'tour' ? 'text-[#FDE36E]' : 'text-gray-600'}`} aria-hidden="true" />
            <span>جولة افتراضية 3D</span>
          </button>
        )}
      </div>

      {/* Media Display Container */}
      <div 
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="relative flex-1 min-h-0 bg-black/40 overflow-hidden"
      >
        {activeTab === 'photos' ? (
          <div className="relative w-full h-full">
            {images.map((img, index) => (
              <div
                key={index}
                data-pf-overlap-ok="true"
                className={`absolute inset-0 transition-opacity duration-1000 ${
                  index === currentPhotoIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'
                }`}
              >
                <Image
                  src={img}
                  alt={`${title} - صورة ${index + 1}`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  priority={index === 0}
                  data-pf-overlap-ok="true"
                  className={`object-cover transition-transform duration-[6500ms] ease-luxury ${
                    index === currentPhotoIndex && animateZoom ? 'scale-[1.08]' : 'scale-100'
                  }`}
                />
              </div>
            ))}
          </div>
        ) : activeTab === 'video' ? (
          <div className="w-full h-full bg-black flex items-center justify-center relative z-20">
            {activeVideoUrl && (
              <video
                src={activeVideoUrl}
                controls
                autoPlay
                playsInline
                className="w-full h-full object-contain"
              />
            )}
          </div>
        ) : (
          <div className="w-full h-full bg-black flex items-center justify-center relative z-20">
            {virtualTour && (
              <iframe
                src={virtualTour}
                className="w-full h-full border-0"
                allowFullScreen
                allow="xr-spatial-tracking; gyroscope; accelerometer"
                title={`الجولة الافتراضية 3D لـ ${title}`}
              />
            )}
          </div>
        )}

        {/* Left/Right Control Arrows */}
        {activeTab === 'photos' && images.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrevImage}
              aria-label="الصورة السابقة"
              className="absolute top-1/2 -translate-y-1/2 start-4 p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-white/95 hover:bg-[#111315] text-brand-black hover:text-[#FDE36E] border border-gray-200 hover:border-[#E6A821] shadow-lg transition-[background-color,color,border-color] duration-200 cursor-pointer z-20"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleNextImage}
              aria-label="الصورة التالية"
              className="absolute top-1/2 -translate-y-1/2 end-4 p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-white/95 hover:bg-[#111315] text-brand-black hover:text-[#FDE36E] border border-gray-200 hover:border-[#E6A821] shadow-lg transition-[background-color,color,border-color] duration-200 cursor-pointer z-20"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>
          </>
        )}

        {/* Image Counter & Optional Note Labels */}
        {activeTab === 'photos' && (
          <>
            <div className="absolute bottom-4 left-4 bg-[#111315] px-3 py-1.5 rounded-lg border border-[#E6A821]/45 text-xs text-white font-bold z-20 font-mono tabular-nums shadow-sm" dir="ltr">
              {currentPhotoIndex + 1} / {images.length}
            </div>
            {badgeNote && (
              <span className="absolute bottom-4 right-4 z-20 rounded-full bg-[#111315] border border-white/20 px-3 py-1.5 text-xs font-bold font-cairo text-white shadow-sm">
                {badgeNote}
              </span>
            )}
          </>
        )}
      </div>

      {/* Thumbnails list */}
      {activeTab === 'photos' && images.length > 1 && (
        <div className="p-3 bg-gray-50 border-t border-gray-200 flex items-center gap-3 overflow-x-auto custom-scrollbar shrink-0">
          {images.map((img, idx) => {
            const isSelected = idx === currentPhotoIndex;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentPhotoIndex(idx)}
                className={`relative w-20 sm:w-24 aspect-[16/10] rounded-xl overflow-hidden shrink-0 border-2 transition-[transform,border-color,opacity] duration-200 cursor-pointer ${
                  isSelected ? 'border-[#E6A821] scale-105 shadow-md shadow-black/20' : 'border-gray-200 opacity-70 hover:opacity-100'
                }`}
              >
                <Image
                  src={img}
                  alt="صورة مصغرة للمشروع"
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Video Thumbnails */}
      {activeTab === 'video' && videos.length > 1 && (
        <div className="p-3 bg-gray-50 border-t border-gray-200 flex items-center gap-3 overflow-x-auto custom-scrollbar shrink-0">
          {videos.map((vid, idx) => {
            const isSelected = idx === currentVideoIndex;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentVideoIndex(idx)}
                className={`relative w-20 sm:w-24 aspect-[16/10] rounded-xl overflow-hidden shrink-0 border-2 transition-[transform,border-color,opacity] duration-200 cursor-pointer flex items-center justify-center bg-gray-100 ${
                  isSelected ? 'border-[#E6A821] scale-105 shadow-md shadow-black/20' : 'border-gray-200 opacity-70 hover:opacity-100'
                }`}
              >
                <Video className="w-6 h-6 text-[#8A6208]" aria-hidden="true" />
                <span className="absolute bottom-1 right-1 bg-[#111315]/90 text-xs text-white px-1.5 py-0.5 rounded font-mono font-bold">
                  فيديو {idx + 1}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
