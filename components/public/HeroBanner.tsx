// components/public/HeroBanner.tsx
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect } from 'react';

const slidesData = {
  en: [
    {
      id: 1,
      image: '/images/hero/hero-01.jpg',
      eyebrow: 'PROFESSIONAL LUXURY AUTHENTICATION LABORATORY',
      headline: 'TRUST LAB THAILAND',
      subHeadline: 'VERIFY INSPECT ASSURE',
      description: 'Every luxury item is inspected by internationally experienced authentication specialists through a professional, transparent, and reliable authentication process.',
    },
    {
      id: 2,
      image: '/images/hero/hero-02.jpg',
      eyebrow: 'PROFESSIONAL LUXURY AUTHENTICATION LABORATORY',
      headline: 'TRUST LAB THAILAND',
      subHeadline: 'VERIFY INSPECT ASSURE',
      description: 'Every inspection follows a standardized process with over 100 authentication checkpoints to ensure consistent and reliable results.',
    },
    {
      id: 3,
      image: '/images/hero/hero-03.jpg',
      eyebrow: 'PROFESSIONAL LUXURY AUTHENTICATION LABORATORY',
      headline: 'TRUST LAB THAILAND',
      subHeadline: 'VERIFY INSPECT ASSURE',
      description: 'Receive an Authentication Certificate with a unique Certificate ID and QR Code for online verification and traceability.',
    },
    {
      id: 4,
      image: '/images/hero/hero-04.jpg',
      eyebrow: 'PROFESSIONAL LUXURY AUTHENTICATION LABORATORY',
      headline: 'TRUST LAB THAILAND',
      subHeadline: 'VERIFY INSPECT ASSURE',
      description: 'Precision Beyond the Naked Eye. Our international authentication specialists utilize high-magnification microscopes and professional inspection equipment to examine details invisible to the naked eye',
    },
  ],
  th: [
    {
      id: 1,
      image: '/images/hero/hero-01.jpg',
      eyebrow: 'ห้องปฏิบัติการตรวจสอบสินค้าแบรนด์เนมระดับมืออาชีพ',
      headline: 'TRUST LAB THAILAND',
      subHeadline: 'VERIFY INSPECT ASSURE',
      description: 'ทุกชิ้นงานได้รับการตรวจสอบโดยผู้เชี่ยวชาญระดับสากล ผ่านกระบวนการตรวจสอบที่เป็นมาตรฐาน โปร่งใส และเชื่อถือได้',
    },
    {
      id: 2,
      image: '/images/hero/hero-02.jpg',
      eyebrow: 'ห้องปฏิบัติการตรวจสอบสินค้าแบรนด์เนมระดับมืออาชีพ',
      headline: 'TRUST LAB THAILAND',
      subHeadline: 'VERIFY INSPECT ASSURE',
      description: 'ทุกชิ้นผ่านมาตรฐานการตรวจสอบกว่า 100 จุด เพื่อผลการตรวจที่แม่นยำ และน่าเชื่อถือ',
    },
    {
      id: 3,
      image: '/images/hero/hero-03.jpg',
      eyebrow: 'ห้องปฏิบัติการตรวจสอบสินค้าแบรนด์เนมระดับมืออาชีพ',
      headline: 'TRUST LAB THAILAND',
      subHeadline: 'VERIFY INSPECT ASSURE',
      description: 'รับใบรับรองการตรวจสอบ พร้อม Certificate ID และ QR Code สำหรับยืนยันและตรวจสอบผลการตรวจออนไลน์',
    },
    {
      id: 4,
      image: '/images/hero/hero-04.jpg',
      eyebrow: 'ห้องปฏิบัติการตรวจสอบสินค้าแบรนด์เนมระดับมืออาชีพ',
      headline: 'TRUST LAB THAILAND',
      subHeadline: 'VERIFY INSPECT ASSURE',
      description: 'แม่นยำในรายละเอียดที่ตามองไม่เห็น ผู้เชี่ยวชาญระดับสากลใช้อุปกรณ์ตรวจสอบเฉพาะทางและกล้องไมโครสโคปกำลังขยายสูง เพื่อวิเคราะห์รายละเอียดสำคัญของสินค้าอย่างแม่นยำ',
    },
  ]
} as const;

const buttonTranslations = {
  en: {
    bookAuth: 'Book Authentication',
    verifyCert: 'Verify Certificate',
    becomePartner: 'Become a Partner',
  },
  th: {
    bookAuth: 'จองคิวตรวจสอบ',
    verifyCert: 'ตรวจสอบใบรับรอง',
    becomePartner: 'สมัครเป็นพาร์ทเนอร์',
  },
} as const;

export default function HeroBanner() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [lang, setLang] = useState<'th' | 'en'>('en');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const savedLang = localStorage.getItem('lang');
    if (savedLang === 'th' || savedLang === 'en') {
      setLang(savedLang);
    }

    const handleLangChange = () => {
      const savedLang = localStorage.getItem('lang');
      if (savedLang === 'th' || savedLang === 'en') {
        setLang(savedLang);
      }
    };

    window.addEventListener('languageChange', handleLangChange);
    return () => {
      window.removeEventListener('languageChange', handleLangChange);
    };
  }, []);

  const currentLang = mounted ? lang : 'en';
  const slides = slidesData[currentLang];
  const bt = buttonTranslations[currentLang];

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  return (
    <section className="relative bg-black min-h-[85vh] md:min-h-[90vh] flex items-center overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0">
        <Image
          src={slides[currentSlide].image}
          alt="TRUST LAB THAILAND Hero banner"
          fill
          sizes="100vw"
          className="object-cover"
          priority
        />
        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
      </div>

      {/* Invisible preloader for smooth slide transition & Core Web Vitals optimization */}
      <div className="hidden" aria-hidden="true">
        {slides.map((s, idx) => (
          idx !== currentSlide && (
            <Image
              key={s.id}
              src={s.image}
              alt=""
              width={1800}
              height={900}
              sizes="100vw"
            />
          )
        ))}
      </div>

      {/* Slide Number Indicator */}
      <div className="absolute top-8 right-8 text-white/60 text-sm font-light tracking-widest z-10 hidden md:block">
        {String(currentSlide + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
      </div>

      {/* Content */}
      <div className="relative z-10 container-custom py-16 md:py-24 w-full">
        <div className="max-w-2xl">
          {/* Eyebrow */}
          <p className="text-xs md:text-sm tracking-[0.3em] text-gray-400 uppercase mb-4 md:mb-6 font-light">
            {slides[currentSlide].eyebrow}
          </p>

          {/* Headline */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white leading-[1.05]">
            {slides[currentSlide].headline}
            <span className="block text-gray-400 text-2xl sm:text-3xl md:text-4xl lg:text-5xl mt-2">
              {slides[currentSlide].subHeadline}
            </span>
          </h1>

          {/* Description */}
          <p className="mt-6 text-base md:text-lg text-gray-300 leading-relaxed max-w-lg">
            {slides[currentSlide].description}
          </p>

          {/* CTA Buttons */}
          <div className="mt-8 md:mt-10 flex flex-wrap gap-3 md:gap-4">
            <Link
              href="/booking"
              className="px-6 md:px-8 py-3 text-sm font-medium text-black bg-white 
                         rounded-full hover:bg-gray-100 transition-colors duration-200"
            >
              {bt.bookAuth}
            </Link>
            <Link
              href="/verify"
              className="px-6 md:px-8 py-3 text-sm font-medium text-white border border-white 
                         rounded-full hover:bg-white/10 transition-colors duration-200"
            >
              {bt.verifyCert}
            </Link>
            <Link
              href="/partner"
              className="px-6 md:px-8 py-3 text-sm font-medium text-gray-300 
                         hover:text-white transition-colors duration-200 flex items-center gap-2"
            >
              {bt.becomePartner}
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>

          {/* Slide Indicators */}
          <div className="mt-10 md:mt-12 flex gap-2">
            {slides.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentSlide(index)}
                className={`h-1.5 rounded-full transition-all duration-500 ${
                  currentSlide === index ? 'w-8 bg-white' : 'w-4 bg-white/30 hover:bg-white/50'
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Navigation Arrows */}
      <button
        onClick={prevSlide}
        className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 z-20 
                   w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/10 backdrop-blur-sm 
                   hover:bg-white/20 text-white flex items-center justify-center
                   transition-all duration-200 border border-white/20"
        aria-label="Previous slide"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      <button
        onClick={nextSlide}
        className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 z-20 
                   w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/10 backdrop-blur-sm 
                   hover:bg-white/20 text-white flex items-center justify-center
                   transition-all duration-200 border border-white/20"
        aria-label="Next slide"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </section>
  );
}