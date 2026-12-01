// app/(public)/partner/page.tsx
'use client';

import Header from '@/components/public/Header';
import Footer from '@/components/public/Footer';
import React, { useState } from 'react';

const partnerBenefits = [
  {
    title: 'FAST TRACK AUTHENTICATION',
    label: 'บริการด่วนพิเศษสำหรับหน้าร้าน',
    description: 'ลดระยะเวลารอคอย ทราบผลการตรวจสอบระดับความถูกต้อง 100% ภายใน 3-6 ชั่วโมง ช่วยให้ปิดดีลหน้าร้านรับซื้อ-ขายสินค้าแบรนด์เนมได้ทันที',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
  },
  {
    title: 'DISCOUNTED CREDIT RATE',
    label: 'อัตราค่าส่งตรวจพิเศษแบบสะสมคะแนน',
    description: 'ประหยัดต้นทุนค่าส่งตรวจสูงสุด 30% ด้วยระบบสมาชิกหักยอดเครดิตสะสมในระบบ ยิ่งส่งตรวจบ่อยยิ่งได้เรตส่วนลดที่สูงขึ้นตามระดับ Tier',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    title: 'STORE DASHBOARD ACCESS',
    label: 'แดชบอร์ดจัดการงานตรวจของร้านค้า',
    description: 'แดชบอร์ดเฉพาะร้านค้าของคุณเพื่อตรวจสอบรหัสคิว, ค้นหาใบเซอร์ย้อนหลัง และส่งใบเซอร์ออนไลน์ให้แก่ลูกค้าผู้เช่าซื้อของคุณได้อย่างโปร่งใส',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2v-4zM14 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2v-4z" />
      </svg>
    ),
  },
];

export default function PartnerPage() {
  const [formData, setFormData] = useState({
    contactName: '',
    businessName: '',
    phone: '',
    email: '',
    website: '',
    message: '',
  });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');

    // Simulate API request - will link to local PHP backend later
    setTimeout(() => {
      setStatus('success');
      setFormData({
        contactName: '',
        businessName: '',
        phone: '',
        email: '',
        website: '',
        message: '',
      });
    }, 1500);
  };

  return (
    <main className="min-h-screen bg-white text-black flex flex-col">
      <Header />

      {/* Hero Banner Section */}
      <section className="bg-black text-white py-20 md:py-28 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-neutral-900 to-black opacity-80" />
        <div className="container-custom relative z-10 space-y-4 text-center lg:text-left">
          <p className="text-xs md:text-sm tracking-[0.3em] text-amber-500 uppercase font-semibold">
            GROW YOUR BUSINESS WITH US
          </p>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight">
            PARTNER PROGRAM
          </h1>
          <p className="text-sm md:text-base text-neutral-400 max-w-xl font-light leading-relaxed">
            เพิ่มความเชื่อถือและสร้างยอดขายให้ธุรกิจจำหน่ายสินค้าแบรนด์เนมของคุณ 
            ด้วยตราสัญลักษณ์การรับรองและเกณฑ์การตรวจระดับสากลจาก TRUST LAB
          </p>
        </div>
      </section>

      {/* Benefits & Form Grid */}
      <section className="py-20 md:py-24 bg-white">
        <div className="container-custom">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-start">
            
            {/* Left Block: Benefits Info */}
            <div className="lg:col-span-6 space-y-12">
              <div className="space-y-4">
                <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-neutral-900 uppercase">
                  WHY JOIN TRUST LAB?
                </h2>
                <p className="text-sm text-neutral-500 font-light leading-relaxed">
                  สิทธิพิเศษมากมายสำหรับร้านค้าสมาชิกแบรนด์เนมและโรงประมูลสินค้าลักชัวรีชั้นนำ
                </p>
              </div>

              <div className="space-y-8">
                {partnerBenefits.map((benefit) => (
                  <div key={benefit.title} className="flex gap-5 items-start">
                    <div className="p-3 bg-neutral-50 rounded-xl text-amber-600 border border-neutral-100 shrink-0">
                      {benefit.icon}
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9px] font-bold text-neutral-400 tracking-wider block uppercase">
                        {benefit.title}
                      </span>
                      <h3 className="text-base font-semibold text-neutral-900">
                        {benefit.label}
                      </h3>
                      <p className="text-xs md:text-sm text-neutral-500 leading-relaxed font-light">
                        {benefit.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Block: Inquiry Form */}
            <div className="lg:col-span-6 bg-neutral-50 border border-neutral-100 rounded-3xl p-8 md:p-10 space-y-6">
              <div className="space-y-1.5">
                <h3 className="text-lg font-bold text-neutral-900 uppercase">
                  BUSINESS ENQUIRY FORM
                </h3>
                <p className="text-xs text-neutral-500 font-light">
                  กรอกรายละเอียดข้อมูลติดต่อเพื่อให้เจ้าหน้าที่พาร์ทเนอร์ชิปติดต่อกลับเสนอแพ็กเกจ
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-neutral-500 uppercase">ชื่อผู้ติดต่อ</label>
                    <input
                      type="text"
                      required
                      value={formData.contactName}
                      onChange={(e) => setFormData({ ...formData, contactName: e.target.value })}
                      className="w-full bg-white border border-neutral-200 rounded-xl h-10 px-4 text-xs focus:outline-none focus:border-black"
                      placeholder="เช่น สมชาย ใจดี"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-neutral-500 uppercase">ชื่อธุรกิจ / ร้านค้า</label>
                    <input
                      type="text"
                      required
                      value={formData.businessName}
                      onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                      className="w-full bg-white border border-neutral-200 rounded-xl h-10 px-4 text-xs focus:outline-none focus:border-black"
                      placeholder="เช่น Luxury Brandname Store"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-neutral-500 uppercase">เบอร์โทรศัพท์ติดต่อ</label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full bg-white border border-neutral-200 rounded-xl h-10 px-4 text-xs focus:outline-none focus:border-black"
                      placeholder="เช่น 0891234567"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-neutral-500 uppercase">อีเมล</label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full bg-white border border-neutral-200 rounded-xl h-10 px-4 text-xs focus:outline-none focus:border-black"
                      placeholder="เช่น brand@example.com"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-neutral-500 uppercase">ลิงก์เว็บไซต์ / เพจร้านค้า</label>
                  <input
                    type="url"
                    value={formData.website}
                    onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                    className="w-full bg-white border border-neutral-200 rounded-xl h-10 px-4 text-xs focus:outline-none focus:border-black"
                    placeholder="เช่น https://facebook.com/mybrandstore"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-neutral-500 uppercase">รายละเอียดข้อซักถามเพิ่มเติม</label>
                  <textarea
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full bg-white border border-neutral-200 rounded-xl p-4 text-xs focus:outline-none focus:border-black resize-none"
                    placeholder="ระบุความประสงค์ของคุณ เช่น ต้องการสมัครแพ็กเกจเครดิตส่งตรวจ 50 ชิ้นต่อเดือน..."
                  />
                </div>

                {status === 'success' && (
                  <div className="p-3 bg-emerald-50 text-emerald-800 text-xs rounded-xl font-light">
                    ✓ ขอบคุณสำหรับความสนใจ! เจ้าหน้าที่ฝ่ายพาร์ทเนอร์จะติดต่อกลับหาคุณภายใน 24 ชั่วโมง
                  </div>
                )}

                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className="w-full bg-black text-white h-11 rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-neutral-800 transition-colors disabled:bg-neutral-300"
                >
                  {status === 'loading' ? 'กำลังส่งข้อมูล...' : 'ส่งใบสมัครติดต่อ'}
                </button>
              </form>
            </div>

          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
