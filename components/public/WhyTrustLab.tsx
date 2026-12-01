// components/public/WhyTrustLab.tsx
'use client';

import React, { useState, useEffect } from 'react';

const translations = {
  en: {
    heading: 'Why TRUST LAB',
    subHeading: 'Every authentication follows internationally recognized standards, ensuring accurate, transparent, and reliable results.',
    features: [
      {
        key: 'experts',
        title: 'International Experts',
        description: 'Every item is examined by internationally experienced authentication specialists with over 10 years of expertise in luxury authentication.',
      },
      {
        key: 'checkpoints',
        title: '100+ Authentication Checkpoints',
        description: 'Every authentication follows a standardized process with over 100 inspection checkpoints for accurate and consistent results.',
      },
      {
        key: 'equipment',
        title: 'Advanced Equipment',
        description: 'High-magnification microscopes and professional inspection equipment reveal details beyond the naked eye.',
      },
      {
        key: 'service',
        title: 'Fast & Reliable Service',
        description: 'Receive authentication results within 15–30 minutes, along with an Authentication Certificate and online QR verification.',
      },
    ]
  },
  th: {
    heading: 'ทำไมต้อง TRUST LAB',
    subHeading: 'ทุกขั้นตอนของการตรวจสอบดำเนินการตามมาตรฐานระดับสากล เพื่อผลการตรวจที่แม่นยำ โปร่งใส และเชื่อถือได้',
    features: [
      {
        key: 'experts',
        title: 'ผู้เชี่ยวชาญระดับสากล',
        description: 'สินค้าทุกชิ้นได้รับการตรวจสอบโดยผู้เชี่ยวชาญด้านการตรวจสอบสินค้าแบรนด์เนม ที่มีประสบการณ์มากกว่า 10 ปี และผ่านการฝึกอบรมตามมาตรฐานระดับสากล',
      },
      {
        key: 'checkpoints',
        title: 'มาตรฐานการตรวจสอบกว่า 100 จุด',
        description: 'ทุกชิ้นผ่านกระบวนการตรวจสอบมากกว่า 100 จุด ครอบคลุมรายละเอียดสำคัญของสินค้า เพื่อผลการตรวจที่แม่นยำและเป็นมาตรฐานเดียวกัน',
      },
      {
        key: 'equipment',
        title: 'เทคโนโลยีการตรวจสอบระดับมืออาชีพ',
        description: 'ใช้อุปกรณ์ตรวจสอบเฉพาะทางและกล้องไมโครสโคปกำลังขยายสูง เพื่อวิเคราะห์รายละเอียดที่ไม่สามารถมองเห็นได้ด้วยตาเปล่า',
      },
      {
        key: 'service',
        title: 'รวดเร็ว แม่นยำ และเชื่อถือได้',
        description: 'ทราบผลการตรวจภายใน 15–30 นาที พร้อมใบรับรองการตรวจสอบ (Authentication Certificate) และระบบตรวจสอบผลออนไลน์ผ่าน Certificate ID และ QR Code',
      },
    ]
  }
} as const;

const icons = {
  experts: (
    <svg className="w-10 h-10 text-neutral-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
    </svg>
  ),
  checkpoints: (
    <svg className="w-10 h-10 text-neutral-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
    </svg>
  ),
  equipment: (
    <svg className="w-10 h-10 text-neutral-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7" />
    </svg>
  ),
  service: (
    <svg className="w-10 h-10 text-neutral-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  )
} as const;

export default function WhyTrustLab() {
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

  return (
    <section className="py-16 md:py-20 bg-white">
      <div className="container-custom">
        <h2 className="text-2xl md:text-3xl font-bold text-center text-black mb-4">
          {t.heading}
        </h2>
        <p className="text-center text-gray-500 max-w-2xl mx-auto mb-12 md:mb-14 text-sm md:text-base">
          {t.subHeading}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {t.features.map((feature) => (
            <div
              key={feature.key}
              className="text-center p-6 md:p-8 rounded-2xl border border-gray-100 
                         hover:border-gray-200 hover:shadow-sm transition-all duration-300
                         bg-white flex flex-col items-center justify-between"
            >
              <div className="flex justify-center mb-4">{icons[feature.key]}</div>
              <div className="space-y-2">
                <h3 className="text-base md:text-lg font-semibold text-black">
                  {feature.title}
                </h3>
                <p className="text-sm text-gray-500 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}