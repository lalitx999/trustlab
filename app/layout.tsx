import type { Metadata, Viewport } from 'next';
import CookieConsent from '@/components/public/CookieConsent';
import JsonLd from '@/components/public/JsonLd';
import './globals.css';

// Fallback system font definition for build stability without external network dependency
const inter = {
  variable: '--font-inter',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  themeColor: '#000000',
};

export const metadata: Metadata = {
  metadataBase: new URL('https://www.trustlabthailand.com'),
  title: {
    default: 'TRUST LAB THAILAND | Professional Luxury Authentication Laboratory',
    template: '%s | TRUST LAB THAILAND',
  },
  description: 'สถาบันและห้องปฏิบัติการตรวจสอบสินค้าแบรนด์เนมชั้นนำ ตรวจสอบความแท้ด้วยมาตรฐาน 100+ จุด ออกใบรับรอง E-Certificate ตรวจสอบออนไลน์ได้ 24 ชั่วโมง',
  keywords: [
    'ตรวจสอบสินค้าแบรนด์เนม',
    'ตรวจกระเป๋าแบรนด์เนม',
    'ตรวจนาฬิกาหรู',
    'Luxury Authentication',
    'Certificate Verification',
    'TRUST LAB THAILAND',
    'Siam Square One',
    'Chanel Authentication',
    'Hermes Authentication',
    'Rolex Authentication',
    'Louis Vuitton Authentication',
    'ใบเซอร์แบรนด์เนม'
  ],
  authors: [{ name: 'TRUST LAB THAILAND' }],
  creator: 'TRUST LAB THAILAND',
  publisher: 'TRUST LAB THAILAND',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'TRUST LAB THAILAND | Professional Luxury Authentication Laboratory',
    description: 'สถาบันและห้องปฏิบัติการตรวจสอบสินค้าแบรนด์เนมชั้นนำ ตรวจสอบความแท้ด้วยมาตรฐาน 100+ จุด ออกใบรับรอง E-Certificate ตรวจสอบออนไลน์ได้ 24 ชั่วโมง',
    url: 'https://www.trustlabthailand.com',
    siteName: 'TRUST LAB THAILAND',
    locale: 'th_TH',
    type: 'website',
    images: [
      {
        url: '/images/hero/hero-01.jpg',
        width: 1200,
        height: 630,
        alt: 'TRUST LAB THAILAND Authentication Laboratory',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TRUST LAB THAILAND | Professional Luxury Authentication Laboratory',
    description: 'สถาบันและห้องปฏิบัติการตรวจสอบสินค้าแบรนด์เนมชั้นนำ ตรวจสอบความแท้ด้วยมาตรฐาน 100+ จุด',
    images: ['/images/hero/hero-01.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: '/logo-trust-lab.png',
    apple: '/logo-trust-lab.png',
  },
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'TRUST LAB',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="th" className={inter.variable}>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="TRUST LAB" />
        <link rel="apple-touch-icon" sizes="180x180" href="/logo-trust-lab.png" />
        <link rel="icon" type="image/png" sizes="192x192" href="/logo-trust-lab.png" />
        <link rel="icon" type="image/png" sizes="512x512" href="/logo-trust-lab.png" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#000000" />
        <JsonLd />
      </head>
      <body className="antialiased bg-white text-black font-sans">
        {children}
        <CookieConsent />
        <script dangerouslySetInnerHTML={{ __html: `
          if ('serviceWorker' in navigator) {
            window.addEventListener('load', function() {
              navigator.serviceWorker.register('/sw.js').then(function(reg) {
                console.log('SW registered:', reg.scope);
              }).catch(function(err) {
                console.warn('SW registration failed:', err);
              });
            });
          }
        ` }} />
      </body>
    </html>
  );
}