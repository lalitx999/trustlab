// components/public/Footer.tsx
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Phone, Mail, MapPin } from 'lucide-react';

const translations = {
  en: {
    tagline: 'VERIFY · INSPECT · ASSURE',
    companyTitle: 'COMPANY',
    aboutUs: 'About TRUST LAB',
    authProcess: 'Authentication Process',
    partnerProg: 'Partner Program',
    contactUs: 'Contact Us',
    servicesTitle: 'SERVICES',
    authService: 'Authentication Service',
    authCert: 'Authentication Certificate',
    certVerification: 'Certificate Verification',
    membershipProg: 'Membership Program',
    contactTitle: 'CONTACT US',
    phoneLabel: 'Phone',
    phoneVal: '0640678666',
    emailVal: 'trustlabthailand@gmail.com',
    addressVal: 'TRUST LAB THAILAND Unit MS1107, Floor 1 Siam Square One 388 Rama I Road Pathum Wan, Bangkok 10330 Thailand',
    disclaimer: 'TRUST LAB THAILAND operates as an independent third-party luxury authentication laboratory. We are not affiliated with, endorsed by, sponsored by, or officially associated with any luxury brand featured on this website. All trademarks, logos, and product names are the property of their respective owners and are used solely for identification and authentication purposes. Authentication conclusions are issued independently by TRUST LAB THAILAND according to our professional inspection standards and authentication protocols.',
    copyright: '© 2026 TRUST LAB THAILAND.',
    privacyPolicy: 'Privacy Policy',
    termsConditions: 'Terms & Conditions',
  },
  th: {
    tagline: 'VERIFY · INSPECT · ASSURE',
    companyTitle: 'บริษัท',
    aboutUs: 'เกี่ยวกับ TRUST LAB',
    authProcess: 'ขั้นตอนการตรวจสอบ',
    partnerProg: 'โปรแกรมพาร์ทเนอร์',
    contactUs: 'ติดต่อเรา',
    servicesTitle: 'บริการ',
    authService: 'บริการตรวจสอบสินค้า',
    authCert: 'ใบรับรองการตรวจสอบ',
    certVerification: 'ตรวจสอบใบรับรอง',
    membershipProg: 'สมาชิก TRUST LAB',
    contactTitle: 'ติดต่อเรา',
    phoneLabel: 'โทรศัพท์',
    phoneVal: '0640678666',
    emailVal: 'trustlabthailand@gmail.com',
    addressVal: 'TRUST LAB THAILAND ชั้น 1 ห้อง MS1107 ศูนย์การค้าสยามสแควร์วัน 388 ถนนพระราม 1 แขวงปทุมวัน เขตปทุมวัน กรุงเทพมหานคร 10330 ประเทศไทย',
    disclaimer: 'TRUST LAB THAILAND เป็นห้องปฏิบัติการตรวจสอบสินค้าแบรนด์เนมอิสระ (Independent Third-Party Authentication Laboratory) โดยไม่มีความเกี่ยวข้อง ได้รับการรับรอง สนับสนุน หรือเป็นตัวแทนอย่างเป็นทางการของแบรนด์ใดที่ปรากฏบนเว็บไซต์นี้ เครื่องหมายการค้า โลโก้ และชื่อผลิตภัณฑ์ทั้งหมดเป็นทรัพย์สินของเจ้าของเครื่องหมายการค้านั้น ๆ และใช้เพื่อวัตถุประสงค์ในการระบุและตรวจสอบสินค้าเท่านั้น ผลการตรวจสอบทั้งหมดจัดทำขึ้นโดย TRUST LAB THAILAND ตามมาตรฐานการตรวจสอบและกระบวนการวิเคราะห์ของห้องปฏิบัติการอย่างเป็นอิสระ',
    copyright: '© 2569 TRUST LAB THAILAND. สงวนลิขสิทธิ์',
    privacyPolicy: 'นโยบายความเป็นส่วนตัว',
    termsConditions: 'ข้อกำหนดและเงื่อนไข',
  }
} as const;

export default function Footer() {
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
    <footer className="bg-black text-white">
      <div className="container-custom py-12 md:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
          {/* Column 1: Logo + Social */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Image
                src="/logo trust lab.png"
                alt="TRUST LAB Logo"
                width={150}
                height={45}
                className="h-8 w-auto object-contain brightness-0 invert"
              />
            </div>
            <p className="text-xs md:text-sm text-gray-400 mb-4 tracking-wider">
              {t.tagline}
            </p>
            <div className="flex gap-4">
              <a
                href="https://www.instagram.com/trustlab.thailand"
                className="text-gray-400 hover:text-white transition-colors text-sm"
                aria-label="Instagram"
              >
                Instagram
              </a>
              <a
                href="https://lin.ee/QqbYaFE"
                className="text-gray-400 hover:text-white transition-colors text-sm"
                aria-label="LINE"
              >
                LINE
              </a>
              <a
                href="https://www.facebook.com/share/1BZGU36WJZ/?mibextid=wwXIfr"
                className="text-gray-400 hover:text-white transition-colors text-sm"
                aria-label="Facebook"
              >
                Facebook
              </a>
            </div>
          </div>

          {/* Column 2: Company */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-4">
              {t.companyTitle}
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/about" className="text-gray-300 hover:text-white transition-colors">
                  {t.aboutUs}
                </Link>
              </li>
              <li>
                <Link href="/authentication-process" className="text-gray-300 hover:text-white transition-colors">
                  {t.authProcess}
                </Link>
              </li>
              <li>
                <Link href="/partner" className="text-gray-300 hover:text-white transition-colors">
                  {t.partnerProg}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-gray-300 hover:text-white transition-colors">
                  {t.contactUs}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Services */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-4">
              {t.servicesTitle}
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/services" className="text-gray-300 hover:text-white transition-colors">
                  {t.authService}
                </Link>
              </li>
              <li>
                <Link href="/services" className="text-gray-300 hover:text-white transition-colors">
                  {t.authCert}
                </Link>
              </li>
              <li>
                <Link href="/verify" className="text-gray-300 hover:text-white transition-colors">
                  {t.certVerification}
                </Link>
              </li>
              <li>
                <Link href="/services" className="text-gray-300 hover:text-white transition-colors">
                  {t.membershipProg}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-4">
              {t.contactTitle}
            </h4>
            <ul className="space-y-2.5 text-sm text-gray-300">
              <li className="flex items-start gap-2">
                <Phone size={16} aria-hidden="true" />
                <a href="tel:0640678666">{t.phoneVal}</a>
              </li>
              <li className="flex items-start gap-2">
                <Mail size={16} aria-hidden="true" />
                <span>{t.emailVal}</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin size={16} className="shrink-0" aria-hidden="true" />
                <a href="https://maps.app.goo.gl/j8UoiQ7Ej9w3LbMo7" target="_blank" rel="noopener noreferrer" className="hover:underline hover:text-white transition-colors">
                  {t.addressVal}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Disclaimer Block */}
        <div className="mt-12 pt-8 border-t border-gray-800 text-[10px] text-gray-500 leading-relaxed space-y-4">
          <p>{t.disclaimer}</p>
        </div>

        {/* Bottom Bar */}
        <div className="mt-6 pt-6 border-t border-gray-900 
                        flex flex-col md:flex-row justify-between items-center gap-4 
                        text-xs text-gray-500">
          <p>{t.copyright}</p>
          <div className="flex gap-6">
            <Link href="/privacy-policy" className="hover:text-gray-300 transition-colors">
              {t.privacyPolicy}
            </Link>
            <Link href="/terms" className="hover:text-gray-300 transition-colors">
              {t.termsConditions}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}