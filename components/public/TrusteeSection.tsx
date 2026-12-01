// components/public/TrusteeSection.tsx
'use client';

import { useState } from 'react';

const partners = [
  {
    name: 'BUY / SELL STORES',
    label: 'ร้านรับซื้อ-ขายสินค้าแบรนด์เนม',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
      </svg>
    ),
  },
  {
    name: 'CONSIGNMENT STORES',
    label: 'ร้านฝากขายสินค้าแบรนด์เนม',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
      </svg>
    ),
  },
  {
    name: 'LUXURY BOUTIQUES',
    label: 'ตัวแทนจำหน่ายสินค้าหรูหรา',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 13a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
      </svg>
    ),
  },
  {
    name: 'AUCTION HOUSES',
    label: 'บริษัทประมูลสินค้าแบรนด์เนม',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
      </svg>
    ),
  },
  {
    name: 'ONLINE PLATFORMS',
    label: 'แพลตฟอร์มตลาดออนไลน์',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    ),
  },
];

export default function TrusteeSection() {
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);

  return (
    <section className="py-16 bg-white text-black border-b border-neutral-100 select-none">
      <div className="container-custom">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* Left Block: Trust Ratings & Video */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-4 items-center">
            {/* Google Rating */}
            <a
              href="https://google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-4 rounded-2xl hover:bg-neutral-50 transition-colors"
            >
              <div className="space-y-1">
                <span className="text-sm font-black text-blue-600 tracking-tight">
                  G<span className="text-red-500">o</span><span className="text-yellow-500">o</span>g<span className="text-green-500">l</span>e
                </span>
                <div className="text-[10px] text-neutral-400 font-semibold uppercase tracking-wider">
                  Google Reviews
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-yellow-500 text-sm">★★★★★</span>
                  <span className="text-xs font-bold">4.9/5</span>
                </div>
                <p className="text-[10px] text-neutral-500 font-light">จาก 1,200+ รีวิว</p>
              </div>
            </a>

            {/* Trustpilot Rating */}
            <a
              href="https://trustpilot.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-4 rounded-2xl hover:bg-neutral-50 transition-colors"
            >
              <div className="space-y-1">
                <span className="text-sm font-black text-emerald-500 tracking-tight flex items-center gap-0.5">
                  ★ Trustpilot
                </span>
                <div className="text-[10px] text-neutral-400 font-semibold uppercase tracking-wider">
                  Trust Signal
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-emerald-500 text-sm">★★★★★</span>
                  <span className="text-xs font-bold">4.8/5</span>
                </div>
                <p className="text-[10px] text-neutral-500 font-light">จาก 850+ รีวิว</p>
              </div>
            </a>

            {/* Video Review Trigger */}
            <button
              onClick={() => setIsVideoModalOpen(true)}
              className="flex items-center gap-3 p-4 rounded-2xl hover:bg-neutral-50 transition-all text-left group"
            >
              <div className="w-12 h-12 rounded-full bg-black text-white flex items-center justify-center group-hover:bg-amber-500 group-hover:text-black transition-colors shrink-0">
                <svg className="w-5 h-5 fill-current ml-0.5" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold tracking-wider uppercase text-neutral-900">
                  VIDEO REVIEWS
                </h4>
                <p className="text-[10px] text-neutral-500 font-light">รีวิวจากลูกค้าจริง</p>
                <span className="text-[9px] font-medium text-amber-600 block group-hover:underline">
                  ดูวิดีโอเพิ่มเติม
                </span>
              </div>
            </button>
          </div>

          {/* Right Block: Our Partners */}
          <div className="lg:col-span-6 space-y-6 lg:border-l lg:border-neutral-200 lg:pl-12">
            <div className="space-y-1 text-center lg:text-left">
              <h4 className="text-xs font-bold tracking-widest text-neutral-400 uppercase">
                OUR PARTNERS
              </h4>
              <p className="text-xs text-neutral-500 font-light">
                เครือข่ายร้านค้าและพันธมิตรที่เลือกใช้บริการตรวจของสถาบันเรา
              </p>
            </div>

            {/* Partners list grid */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {partners.map((partner) => (
                <div
                  key={partner.name}
                  className="flex flex-col items-center justify-center p-3 border border-neutral-100 rounded-xl bg-neutral-50/50 hover:bg-white hover:shadow-sm transition-all text-center space-y-2 group"
                >
                  <div className="text-neutral-400 group-hover:text-black transition-colors">
                    {partner.icon}
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[8px] font-bold text-neutral-800 block leading-tight">
                      {partner.name}
                    </span>
                    <span className="text-[7px] text-neutral-500 block leading-tight font-medium">
                      {partner.label}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* Video Modal Overlay */}
      {isVideoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
          <div className="relative w-full max-w-3xl bg-neutral-950 rounded-3xl overflow-hidden border border-neutral-800 shadow-2xl">
            {/* Modal Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-neutral-900 bg-neutral-950">
              <h3 className="text-sm font-bold tracking-wider text-white uppercase">
                TRUST LAB - CUSTOMER VIDEO REVIEW
              </h3>
              <button
                onClick={() => setIsVideoModalOpen(false)}
                className="text-neutral-500 hover:text-white p-1 text-sm font-semibold transition-colors"
                aria-label="Close modal"
              >
                ✕ CLOSE
              </button>
            </div>
            
            {/* Video Container (16:9 Aspect Ratio) */}
            <div className="relative w-full aspect-video bg-black flex items-center justify-center">
              {/* Embed Placeholder Video (e.g. luxury bag review placeholder) */}
              <iframe
                className="w-full h-full"
                src="https://www.youtube.com/embed/dQw4w9WgXcQ"
                title="Trust Lab Customer Review Video"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
