// components/public/JsonLd.tsx
import React from 'react';

export default function JsonLd() {
  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': 'https://www.trustlabthailand.com/#organization',
    'name': 'TRUST LAB THAILAND',
    'legalName': 'TRUST LAB THAILAND CO., LTD.',
    'alternateName': ['TRUST LAB', 'Trust Lab Thailand', 'สถาบันตรวจสอบแบรนด์เนม ทรัสท์ แล็บ'],
    'url': 'https://www.trustlabthailand.com',
    'logo': 'https://www.trustlabthailand.com/images/hero/hero-01.jpg',
    'image': [
      'https://www.trustlabthailand.com/images/hero/hero-01.jpg',
      'https://www.trustlabthailand.com/images/authen.jpg'
    ],
    'description': 'ห้องปฏิบัติการอิสระและสถาบันตรวจสอบสินค้าแบรนด์เนมระดับมืออาชีพ ออกใบรับรองความแท้ (E-Certificate) พร้อมระบบตรวจสอบออนไลน์ ด้วยมาตรฐาน 100+ จุดตรวจสอบ',
    'telephone': '+66640678666',
    'email': 'trustlabthailand@trustlabthailand.com',
    'address': {
      '@type': 'PostalAddress',
      'streetAddress': 'อาคารสยามสแควร์ วัน ชั้น 1 ห้อง MS1107 388 ถนนพระราม 1',
      'addressLocality': 'ปทุมวัน',
      'addressRegion': 'กรุงเทพมหานคร',
      'postalCode': '10330',
      'addressCountry': 'TH'
    },
    'geo': {
      '@type': 'GeoCoordinates',
      'latitude': 13.7468757,
      'longitude': 100.5346492
    },
    'hasMap': 'https://maps.app.goo.gl/j8UoiQ7Ej9w3LbMo7',
    'openingHoursSpecification': [
      {
        '@type': 'OpeningHoursSpecification',
        'dayOfWeek': [
          'Monday',
          'Tuesday',
          'Wednesday',
          'Thursday',
          'Friday',
          'Saturday',
          'Sunday'
        ],
        'opens': '11:30',
        'closes': '20:30'
      }
    ],
    'priceRange': '฿฿฿',
    'sameAs': [
      'https://line.me/ti/p/@trustlab',
      'https://www.instagram.com/trustlabthailand'
    ]
  };

  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    'name': 'Luxury Goods Authentication & E-Certificate Verification',
    'serviceType': 'Luxury Goods Inspection & Certification',
    'provider': {
      '@type': 'LocalBusiness',
      'name': 'TRUST LAB THAILAND',
      'url': 'https://www.trustlabthailand.com'
    },
    'areaServed': {
      '@type': 'Country',
      'name': 'Thailand'
    },
    'description': 'บริการตรวจสอบความแท้ของกระเป๋า นาฬิกา และสินค้าแบรนด์เนมชั้นนำ ด้วยมาตรฐาน 100+ จุดตรวจสอบ พร้อมออกใบรับรอง Certificate ID และ QR Code ตรวจสอบออนไลน์ได้ 24 ชั่วโมง',
    'offers': {
      '@type': 'Offer',
      'priceCurrency': 'THB',
      'price': '1000.00',
      'priceValidUntil': '2027-12-31',
      'availability': 'https://schema.org/InStock'
    }
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': [
      {
        '@type': 'Question',
        'name': 'TRUST LAB THAILAND ตรวจสอบสินค้าแบรนด์เนมประเภทใดบ้าง?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'TRUST LAB ให้บริการตรวจสอบกระเป๋า นาฬิกา เสื้อผ้า รองเท้า และเครื่องประดับแบรนด์เนมหรูหรา เช่น Chanel, Hermès, Louis Vuitton, Rolex, Dior, Patek Philippe, Gucci, Cartier, Celine, Prada ฯลฯ'
        }
      },
      {
        '@type': 'Question',
        'name': 'ใบรับรองความแท้ (Certificate) สามารถตรวจสอบออนไลน์ได้อย่างไร?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'คุณสามารถสแกน QR Code บนใบรับรองหรือกรอก Certificate ID บนเว็บไซต์ www.trustlabthailand.com/verify เพื่อตรวจสอบสถานะและรายงานผลการตรวจทางออนไลน์ได้ตลอด 24 ชั่วโมง'
        }
      },
      {
        '@type': 'Question',
        'name': 'ห้องปฏิบัติการ TRUST LAB ตั้งอยู่ที่ไหน และเปิดกี่โมง?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'ห้องปฏิบัติการ TRUST LAB ตั้งอยู่ที่ อาคารสยามสแควร์ วัน (Siam Square One) ชั้น 1 กรุงเทพมหานคร เปิดให้บริการทุกวัน เวลา 11:30 – 20:30 น.'
        }
      }
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
    </>
  );
}
