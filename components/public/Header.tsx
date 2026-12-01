// components/public/Header.tsx
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';

const navKeys = [
  { key: 'home', href: '/' },
  { key: 'about', href: '/about' },
  { key: 'services', href: '/services' },
  { key: 'authProcess', href: '/authentication-process' },
  { key: 'certVerify', href: '/verify' },
  { key: 'partner', href: '/partner' },
  { key: 'contact', href: '/contact' },
] as const;

const translations = {
  en: {
    home: 'Home',
    about: 'About',
    services: 'Services',
    authProcess: 'Authentication Process',
    certVerify: 'Certificate Verify',
    partner: 'Partner Program',
    contact: 'Contact',
    bookAuth: 'Book Authentication',
    memberPortal: 'Dashboard',
    login: 'Login',
    adminPortal: 'Admin System',
  },
  th: {
    home: 'หน้าแรก',
    about: 'เกี่ยวกับเรา',
    services: 'บริการ',
    authProcess: 'กระบวนการตรวจสอบ',
    certVerify: 'ตรวจสอบใบรับรอง',
    partner: 'โปรแกรมพาร์ทเนอร์',
    contact: 'ติดต่อเรา',
    bookAuth: 'จองคิวตรวจสอบ',
    memberPortal: 'แดชบอร์ดสมาชิก',
    login: 'เข้าสู่ระบบ',
    adminPortal: 'ระบบหลังบ้าน',
  },
} as const;

export default function Header() {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [lang, setLang] = useState<'th' | 'en'>('en');
  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    setMounted(true);
    const savedLang = localStorage.getItem('lang');
    if (savedLang === 'th' || savedLang === 'en') {
      setLang(savedLang);
    }
    
    // Auth Listener
    const handleAuth = () => {
      try {
        const token = localStorage.getItem('token');
        const userStr = localStorage.getItem('user');
        if (token && userStr) {
          setUser(JSON.parse(userStr));
        } else {
          setUser(null);
        }
      } catch (e) {
        setUser(null);
      }
    };
    handleAuth();
    
    // Listen for storage events or custom login triggers
    window.addEventListener('storage', handleAuth);
    window.addEventListener('authChange', handleAuth);
    return () => {
      window.removeEventListener('storage', handleAuth);
      window.removeEventListener('authChange', handleAuth);
    };
  }, []);

  const handleLangChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value as 'th' | 'en';
    setLang(value);
    localStorage.setItem('lang', value);
    window.dispatchEvent(new Event('languageChange'));
  };

  const currentLang = mounted ? lang : 'en';
  const t = translations[currentLang];

  const dynamicNavs = [...navKeys] as any[];
  if (mounted) {
    if (user && user.role === 'customer') {
      dynamicNavs.push({ key: 'memberPortal', href: '/member' });
    } else {
      dynamicNavs.push({ key: 'login', href: '/member/login' });
    }
  }

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-100/80">
      <div className="container-custom">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <Image
              src="/logo trust lab.png"
              alt="TRUST LAB THAILAND Logo"
              width={150}
              height={45}
              className="h-10 md:h-12 w-auto object-contain"
              priority
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6 lg:gap-8">
            {dynamicNavs.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`text-sm duration-200 pb-1 border-b-2 ${isActive
                      ? 'text-black border-black font-semibold'
                      : 'text-gray-600 hover:text-black border-transparent hover:border-black'
                    }`}
                >
                  {t[item.key as keyof typeof t]}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-3 sm:gap-4">
            <Link
              href="/booking"
              className="hidden sm:inline-block px-5 py-2 text-sm font-medium text-white bg-black 
                         rounded-full hover:bg-gray-800 transition-colors duration-200"
            >
              {t.bookAuth}
            </Link>

            {/* Language Selector */}
            <select 
              value={currentLang}
              onChange={handleLangChange}
              className="text-sm text-gray-600 bg-transparent border-0 focus:ring-0 cursor-pointer"
            >
              <option value="th">TH</option>
              <option value="en">EN</option>
            </select>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 text-gray-600 hover:text-black transition-colors"
              aria-label="Toggle menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d={isMobileMenuOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'}
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-100 bg-white">
            <nav className="flex flex-col gap-3 px-2">
              {dynamicNavs.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-gray-600 hover:text-black transition-colors py-1.5 text-sm"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {t[item.key as keyof typeof t]}
                </Link>
              ))}
              <Link
                href="/booking"
                className="mt-2 px-5 py-2 text-center text-sm font-medium text-white bg-black rounded-full hover:bg-gray-800 transition-colors"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {t.bookAuth}
              </Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}