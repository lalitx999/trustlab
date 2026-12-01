// components/public/CheckpointsCarousel.tsx
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';

const translations = {
  en: {
    headline: (
      <>
        100+ AUTHENTICATION<br />CHECKPOINTS
      </>
    ),
    subHeadline: 'Verified by Experts. Assured by Science.',
    description: "TRUST LAB’s authentication protocol includes over 100 authentication checkpoints, with inspection criteria tailored to each brand, model, product category, and production period to ensure accurate, transparent, and reliable authentication results.",
    button: 'VIEW ALL INSPECTION CATEGORIES',
    categories: [
      {
        key: 'material',
        title: 'MATERIAL & LEATHER',
        description: 'Examine the leather structure, texture, softness, smell, and overall weight of the material in detail.',
        image: '/images/authen/material.jpg',
      },
      {
        key: 'hardware',
        title: 'HARDWARE',
        description: 'Verify metals, zippers, engravings, weight, shine, and depth of brand engravings.',
        image: '/images/authen/hardware.jpg',
      },
      {
        key: 'interior',
        title: 'INTERIOR',
        description: 'Inspect lining fabric, inner stamp stamps, pocket layout, and stitching alignment carefully.',
        image: '/images/authen/interior.jpg',
      },
      {
        key: 'serial',
        title: 'SERIAL & AUTHENTICITY',
        description: 'Check date code stickers, serial numbers, holograms, and brand-specific font typography.',
        image: '/images/authen/serial.jpg',
      },
      {
        key: 'advanced',
        title: 'ADVANCED INSPECTION',
        description: 'Analyze fibers, needle holes, adhesive residues, and RFID/NFC chips under high microscopic magnification.',
        image: '/images/authen/advanced.jpg',
      },
    ]
  },
  th: {
    headline: (
      <>
        100+ จุดตรวจสอบมาตรฐาน
      </>
    ),
    subHeadline: 'ตรวจสอบโดยผู้เชี่ยวชาญ ด้วยมาตรฐานระดับห้องปฏิบัติการ',
    description: 'ระบบการตรวจสอบของ TRUST LAB ครอบคลุมมากกว่า 100 จุดตรวจสอบ โดยใช้เกณฑ์การตรวจสอบที่ปรับให้เหมาะสมตาม แบรนด์ รุ่น ประเภทสินค้า และช่วงการผลิต เพื่อมอบผลการตรวจสอบที่แม่นยำ และเชื่อถือได้',
    button: 'ดูมาตรฐานการตรวจสอบทั้งหมด',
    categories: [
      {
        key: 'material',
        title: 'วัสดุและหนัง',
        description: 'ตรวจสอบโครงสร้างและคุณสมบัติของหนัง ความนุ่ม กลิ่น และน้ำหนักอย่างละเอียด',
        image: '/images/authen/material.jpg',
      },
      {
        key: 'hardware',
        title: 'ฮาร์ดแวร์',
        description: 'ตรวจสอบโลหะ อะไหล่ ซิป ตราประทับ น้ำหนัก ความเงา และความลึกของสลักแบรนด์',
        image: '/images/authen/hardware.jpg',
      },
      {
        key: 'interior',
        title: 'ภายในและโครงสร้าง',
        description: 'ตรวจสอบผ้าบุ ซับใน ตราแสตมป์ การจัดแบ่งสัดส่วนกระเป๋าด้านในอย่างรอบคอบ',
        image: '/images/authen/interior.jpg',
      },
      {
        key: 'serial',
        title: 'ซีเรียลและการระบุอัตลักษณ์',
        description: 'ตรวจสอบสติกเกอร์รหัสปี เลขซีเรียล แผ่นโฮโลแกรม และแบบอักษรฟอนต์ประจำปี',
        image: '/images/authen/serial.jpg',
      },
      {
        key: 'advanced',
        title: 'การตรวจสอบทางวิทยาศาสตร์ขั้นสูง',
        description: 'สแกนระดับไมโครสโคป วิเคราะห์เส้นใยด้าย รูเข็ม คราบกาว และแผ่นชิป RFID/NFC',
        image: '/images/authen/advanced.jpg',
      },
    ]
  }
} as const;

const icons = {
  material: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
    </svg>
  ),
  hardware: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
    </svg>
  ),
  interior: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
    </svg>
  ),
  serial: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  ),
  advanced: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7" />
    </svg>
  ),
} as const;

export default function CheckpointsCarousel() {
  const [startIndex, setStartIndex] = useState(0);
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
  const t = translations[currentLang];
  const categories = t.categories;

  const nextSlide = () => {
    setStartIndex((prev) => (prev + 1) % categories.length);
  };

  const prevSlide = () => {
    setStartIndex((prev) => (prev - 1 + categories.length) % categories.length);
  };

  return (
    <section className="py-20 md:py-24 bg-black text-white overflow-hidden select-none">
      <div className="container-custom">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Description Block */}
          <div className="lg:col-span-4 space-y-6">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight leading-tight uppercase">
              {t.headline}
            </h2>
            <p className="text-xs tracking-wider text-amber-500 font-semibold uppercase">
              {t.subHeadline}
            </p>
            <p className="text-sm md:text-base text-gray-400 font-light leading-relaxed">
              {t.description}
            </p>
            <div className="pt-2">
              <Link
                href="/services"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-white border border-white/20 
                           rounded-full hover:bg-white/10 hover:border-white transition-all duration-200"
              >
                {t.button}
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
            {/* Carousel navigation buttons */}
            <div className="hidden lg:flex items-center gap-3 pt-6">
              <button
                onClick={prevSlide}
                className="w-10 h-10 rounded-full border border-white/20 hover:border-white hover:bg-white/10 flex items-center justify-center transition-all duration-200"
                aria-label="Previous slide"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <button
                onClick={nextSlide}
                className="w-10 h-10 rounded-full border border-white/20 hover:border-white hover:bg-white/10 flex items-center justify-center transition-all duration-200"
                aria-label="Next slide"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>

          {/* Right Slides Block */}
          <div className="lg:col-span-8 relative">
            <div className="flex gap-4 md:gap-6 transition-transform duration-500 ease-out">
              {/* Desktop view (shows multiple cards starting from startIndex) */}
              {categories.map((cat, i) => {
                // Calculate display order relative to start index
                const position = (i - startIndex + categories.length) % categories.length;
                
                // Hide cards that shouldn't be visible in the viewport loop
                // Shows up to 3 cards on desktop
                const isVisible = position < 3;

                return (
                  <div
                    key={cat.key}
                    className={`w-full sm:w-[280px] shrink-0 rounded-2xl bg-neutral-900 overflow-hidden border border-neutral-800/80 
                                transition-all duration-300 transform hover:scale-[1.03] group ${
                                  isVisible ? 'opacity-100 flex flex-col' : 'hidden lg:hidden'
                                }`}
                  >
                    {/* Card Cover Image */}
                    <div className="relative h-48 w-full bg-neutral-950 overflow-hidden">
                      <Image
                        src={cat.image}
                        alt={cat.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500 opacity-80 group-hover:opacity-90"
                        sizes="(max-w-768px) 100vw, 280px"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-neutral-900 via-neutral-900/20 to-transparent" />
                      
                      {/* Category Floating Icon */}
                      <div className="absolute bottom-4 left-4 p-2 bg-black/60 backdrop-blur-md rounded-lg text-white border border-white/15">
                        {icons[cat.key]}
                      </div>
                    </div>

                    {/* Card Content */}
                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-1">
                        <h3 className="text-sm font-semibold tracking-wider text-white">
                          {cat.title}
                        </h3>
                      </div>
                      <p className="text-xs text-neutral-400 leading-relaxed font-light">
                        {cat.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Mobile slide dots */}
            <div className="flex justify-center gap-2 pt-8 lg:hidden">
              {categories.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setStartIndex(index)}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    startIndex === index ? 'w-6 bg-white' : 'w-2 bg-neutral-700'
                  }`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
