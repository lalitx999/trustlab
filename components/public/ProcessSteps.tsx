// components/public/ProcessSteps.tsx
'use client';

import React, { useState, useEffect } from 'react';

const translations = {
  en: {
    heading: 'AUTHENTICATION PROCESS',
    subHeading: 'Our transparent 5-step authentication process explained for your peace of mind.',
    steps: [
      {
        key: 'submit',
        number: '01',
        title: 'SUBMIT ITEM',
        description: 'Submit Item',
        info: 'Bring your item to our laboratory or send it by delivery.',
      },
      {
        key: 'inspection',
        number: '02',
        title: 'INSPECTION',
        description: 'Inspection',
        info: 'Detailed inspection through over 100 authentication checkpoints by our specialists.',
      },
      {
        key: 'authentication',
        number: '03',
        title: 'AUTHENTICATION',
        description: 'Authentication',
        info: 'Our specialists analyze the inspection results and confirm the final authentication outcome.',
      },
      {
        key: 'certificate',
        number: '04',
        title: 'CERTIFICATE',
        description: 'Certificate',
        info: 'Issue an Authentication Certificate with Certificate ID, QR Code, and digital inspection record.',
      },
      {
        key: 'return',
        number: '05',
        title: 'RETURN ITEM',
        description: 'Return Item',
        info: 'Return your item securely with appropriate protective packaging.',
      },
    ]
  },
  th: {
    heading: 'ขั้นตอนการตรวจสอบ',
    subHeading: 'อธิบายขั้นตอนการตรวจสอบสินค้า 5 ขั้นตอนให้คุณเข้าใจอย่างโปร่งใสก่อนส่งมอบ',
    steps: [
      {
        key: 'submit',
        number: '01',
        title: 'SUBMIT ITEM',
        description: 'ส่งสินค้าตรวจสอบ',
        info: 'ส่งทางไปรษณีย์ หรือเดินทางมาส่งด้วยตนเองที่สาขา',
      },
      {
        key: 'inspection',
        number: '02',
        title: 'INSPECTION',
        description: 'ตรวจสอบสินค้า',
        info: 'ผู้เชี่ยวชาญตรวจสอบสินค้าผ่านมาตรฐานการตรวจสอบกว่า 100 จุด อย่างละเอียดในทุกองค์ประกอบสำคัญ',
      },
      {
        key: 'authentication',
        number: '03',
        title: 'AUTHENTICATION',
        description: 'สรุปผลการตรวจสอบ',
        info: 'ผู้เชี่ยวชาญวิเคราะห์ผลการตรวจสอบ และยืนยันผลการตรวจสอบอย่างเป็นทางการ',
      },
      {
        key: 'certificate',
        number: '04',
        title: 'CERTIFICATE',
        description: 'ออกใบรับรอง',
        info: 'ออกใบรับรองการตรวจสอบ พร้อม Certificate ID, QR Code และบันทึกผลการตรวจสอบในระบบออนไลน์',
      },
      {
        key: 'return',
        number: '05',
        title: 'RETURN ITEM',
        description: 'ส่งคืนสินค้า',
        info: 'บรรจุและจัดส่งสินค้าคืนอย่างปลอดภัย ด้วยมาตรฐานการดูแลของ TRUST LAB',
      },
    ]
  }
} as const;

const icons = {
  submit: (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
    </svg>
  ),
  inspection: (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  ),
  authentication: (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  ),
  certificate: (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  ),
  return: (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
    </svg>
  ),
} as const;

export default function ProcessSteps() {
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
    <section className="py-20 md:py-24 bg-white text-black">
      <div className="container-custom">
        {/* Title */}
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-2xl md:text-3xl font-bold tracking-[0.1em] text-center uppercase">
            {t.heading}
          </h2>
          <p className="text-sm md:text-base text-gray-500 max-w-xl mx-auto font-light leading-relaxed">
            {t.subHeading}
          </p>
        </div>

        {/* Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 items-start relative">
          {t.steps.map((step, index) => (
            <div key={step.title} className="flex flex-col items-center text-center space-y-4 relative group">
              {/* Icon Circle */}
              <div className="w-16 h-16 rounded-full bg-neutral-50 border border-neutral-200/80 flex items-center justify-center text-neutral-800 
                             group-hover:bg-black group-hover:text-white group-hover:border-black transition-all duration-300 shadow-sm relative">
                {icons[step.key]}
                {/* Floating number badge */}
                <span className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-black text-white text-[10px] font-bold flex items-center justify-center border border-white group-hover:bg-amber-500 group-hover:text-black">
                  {step.number}
                </span>
              </div>

              {/* Text details */}
              <div className="space-y-1.5">
                <h4 className="text-xs font-bold tracking-wider text-neutral-400 group-hover:text-amber-600 transition-colors uppercase">
                  {step.title}
                </h4>
                <h3 className="text-sm font-semibold text-neutral-900">
                  {step.description}
                </h3>
                <p className="text-xs text-neutral-500 max-w-[180px] mx-auto font-light leading-relaxed">
                  {step.info}
                </p>
              </div>

              {/* Connecting Chevron Arrow for desktop */}
              {index < t.steps.length - 1 && (
                <div className="hidden md:block absolute top-8 left-[calc(100%-8px)] -translate-x-1/2 text-neutral-300">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
