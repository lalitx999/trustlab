// components/public/BrandsProducts.tsx
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

const initialBrands = [
  'Chanel', 'Louis Vuitton', 'Hermès', 'Dior',
  'Gucci', 'Prada', 'Celine', 'Saint Laurent',
  'Bottega Veneta', 'Miu Miu', 'Loewe', 'Fendi',
  'Goyard', 'Balenciaga', 'Rimowa', 'Burberry',
  'Valentino', "Tod's", 'Chloé'
];

const translations = {
  en: {
    brandsTitle: 'BRANDS WE AUTHENTICATE',
    brandsSub: 'Search the luxury brands we can authenticate.',
    searchPlaceholder: 'Search brands…',
    viewAllBrands: 'VIEW ALL BRANDS',
    noBrandsFound: 'No brands found matching your search.',
    productsTitle: 'PRODUCTS WE AUTHENTICATE',
    productsSub: 'Luxury product categories we authenticate in our laboratory.',
    viewAllCategories: 'VIEW ALL CATEGORIES',
    categories: {
      handbags: 'Bag',
      wallets: 'Wallets',
      walletsSub: '& SMALL LEATHER GOODS',
      watches: 'watch',
      jewelry: 'Accessories',
      sunglasses: 'Sunglasses',
      sneakers: 'Shoes',
      apparel: 'Clothes',
      luggage: 'Luggage',
    }
  },
  th: {
    brandsTitle: 'แบรนด์ที่ให้บริการตรวจสอบ',
    brandsSub: 'เสิร์ชแบรนด์หรูที่เราสามารถให้การตรวจสอบได้อย่างเป็นสากล',
    searchPlaceholder: 'ค้นหาแบรนด์…',
    viewAllBrands: 'ดูแบรนด์ทั้งหมด',
    noBrandsFound: 'ไม่พบแบรนด์ที่คุณค้นหา',
    productsTitle: 'ประเภทสินค้าที่ให้บริการตรวจสอบ',
    productsSub: 'ประเภทสินค้าลักชัวรีที่พร้อมให้บริการ',
    viewAllCategories: 'ดูหมวดหมู่ทั้งหมด',
    categories: {
      handbags: 'กระเป๋า',
      wallets: 'กระเป๋าสตางค์',
      walletsSub: '& สินค้าเครื่องหนังขนาดเล็ก',
      watches: 'นาฬิกา',
      jewelry: 'เครื่องประดับ',
      sunglasses: 'แว่นตากันแดด',
      sneakers: 'รองเท้า',
      apparel: 'เสื้อผ้า',
      luggage: 'กระเป๋าเดินทาง',
    }
  }
} as const;


type CategoryItem = {
  key: keyof typeof translations.en.categories;
  subLabelKey?: keyof typeof translations.en.categories;
  icon: React.ReactNode;
};

const categories: CategoryItem[] = [
  {
    key: 'handbags',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
      </svg>
    ),
  },
  {
    key: 'wallets',
    subLabelKey: 'walletsSub',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
      </svg>
    ),
  },
  {
    key: 'watches',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="7" stroke="currentColor" strokeWidth={1.2} />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.2} d="M12 9v3l2 2M12 5V2m0 20v-3M5 12H2m20 0h-3" />
      </svg>
    ),
  },
  {
    key: 'jewelry',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
      </svg>
    ),
  },
  {
    key: 'sunglasses',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.2} d="M3 12a3 3 0 106 0 3 3 0 00-6 0zm12 0a3 3 0 106 0 3 3 0 00-6 0zm-6 0h6m-12 0c0-2 2-3 5-3s5 1 5 3" />
      </svg>
    ),
  },
  {
    key: 'sneakers',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.2} d="M21 16c0-1.5-1.5-3-3-3h-4c-1 0-2-1-2.5-2L9 6.5C8 5.5 7 5 6 5s-2 .5-2 1.5v9c0 1 1 2 2.5 2H18c1.5 0 3-1.5 3-3zM4 14h6" />
      </svg>
    ),
  },
  {
    key: 'apparel',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.2} d="M9 7h6M9 3v4m6-4v4M4 9a2 2 0 012-2h12a2 2 0 012 2v9a2 2 0 01-2 2H6a2 2 0 01-2-2V9z" />
      </svg>
    ),
  },
  {
    key: 'luggage',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <rect x="5" y="7" width="14" height="13" rx="2" stroke="currentColor" strokeWidth={1.2} />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.2} d="M9 7V4a1 1 0 011-1h4a1 1 0 011 1v3M9 12h6M12 12v4" />
      </svg>
    ),
  },
] as const;

export default function BrandsProducts() {
  const [searchQuery, setSearchQuery] = useState('');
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

  const filteredBrands = initialBrands.filter((brand) =>
    brand.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <section className="py-20 md:py-24 bg-neutral-100 text-black">
      <div className="container-custom">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12">
          
          {/* Left Block: Brands */}
          <div className="bg-black text-white p-8 md:p-12 rounded-3xl flex flex-col justify-between space-y-8 min-h-[500px]">
            <div className="space-y-6">
              <div className="space-y-2">
                <h3 className="text-xl md:text-2xl font-bold tracking-wider uppercase">
                  {t.brandsTitle}
                </h3>
                <p className="text-xs text-neutral-400 font-light">
                  {t.brandsSub}
                </p>
              </div>

              {/* Search Box */}
              <div className="relative">
                <input
                  type="text"
                  placeholder={t.searchPlaceholder}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-full h-11 px-5 pl-12 text-sm text-white focus:outline-none focus:border-amber-600 transition-colors"
                />
                <span className="absolute left-4 top-3.5 text-neutral-500">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </span>
              </div>

              {/* Brands Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[220px] overflow-y-auto pr-1 select-none custom-scrollbar">
                {filteredBrands.length > 0 ? (
                  filteredBrands.map((brand) => (
                    <Link
                      key={brand}
                      href={`/services?brand=${encodeURIComponent(brand.toLowerCase())}`}
                      className="flex items-center justify-center border border-neutral-800 hover:border-white rounded-xl py-3 px-2 text-center text-xs tracking-wider font-semibold text-neutral-300 hover:text-white transition-all bg-neutral-950/40"
                    >
                      {brand}
                    </Link>
                  ))
                ) : (
                  <div className="col-span-full py-6 text-center text-xs text-neutral-500">
                    {t.noBrandsFound}
                  </div>
                )}
                
                {/* Visual Placeholder for & More if list is not filtered */}
                {searchQuery === '' && (
                  <div className="flex items-center justify-center border border-neutral-800 rounded-xl py-3 px-2 text-center text-xs tracking-wider font-semibold text-amber-500 bg-neutral-950/40">
                    & MORE
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Button */}
            <div className="pt-4 border-t border-neutral-900">
              <Link
                href="/services"
                className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-300 hover:text-white transition-colors"
              >
                {t.viewAllBrands}
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          </div>

          {/* Right Block: Products */}
          <div className="bg-black text-white p-8 md:p-12 rounded-3xl flex flex-col justify-between space-y-8 min-h-[500px]">
            <div className="space-y-6">
              <div className="space-y-2">
                <h3 className="text-xl md:text-2xl font-bold tracking-wider uppercase">
                  {t.productsTitle}
                </h3>
                <p className="text-xs text-neutral-400 font-light">
                  {t.productsSub}
                </p>
              </div>

              {/* Products Icon Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 select-none">
                {categories.map((cat) => (
                  <Link
                    key={cat.key}
                    href={`/services?category=${cat.key}`}
                    className="flex flex-col items-center justify-center text-center p-4 border border-neutral-800 hover:border-white rounded-2xl bg-neutral-950/40 hover:bg-neutral-900/50 transition-all duration-300 space-y-3 aspect-square group"
                  >
                    <div className="text-neutral-400 group-hover:text-amber-500 transition-colors">
                      {cat.icon}
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[9px] font-bold tracking-wider text-white block">
                        {t.categories[cat.key]}
                      </span>
                      {cat.subLabelKey && (
                        <span className="text-[8px] font-medium text-neutral-500 block leading-tight">
                          {t.categories[cat.subLabelKey]}
                        </span>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Bottom Button */}
            <div className="pt-4 border-t border-neutral-900">
              <Link
                href="/services"
                className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-300 hover:text-white transition-colors"
              >
                {t.viewAllCategories}
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
