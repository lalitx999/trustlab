// app/(public)/contact/page.tsx
'use client';

import Header from '@/components/public/Header';
import Footer from '@/components/public/Footer';
import React, { useState } from 'react';

const contactInfo = [
  {
    label: 'ADDRESS',
    title: 'สำนักงานใหญ่ TRUST LAB THAILAND',
    detail: 'เลขที่ 123 อาคารลักชัวรีเพลส ชั้น 4 ถนนวิทยุ แขวงลุมพินี เขตปทุมวัน กรุงเทพมหานคร 10330',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
  {
    label: 'PHONE',
    title: 'ฝ่ายบริการลูกค้าสัมพันธ์',
    detail: '+66 (0) 2 123 4567 หรือ +66 (0) 89 123 4567',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.94.725l.548 2.2a1 1 0 01-.321.988l-1.305.98a10.582 10.582 0 004.872 4.872l.98-1.305a1 1 0 01.988-.321l2.2.548a1 1 0 01.725.94V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
      </svg>
    ),
  },
  {
    label: 'ONLINE CHAT & Hours',
    title: 'LINE & เวลาเปิดทำการ',
    detail: 'LINE: @trustlab (มี @ ข้างหน้า) | เปิดทำการทุกวัน: 09:00 น. - 18:00 น. (ไม่เว้นวันหยุดนักขัตฤกษ์)',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
      </svg>
    ),
  },
];

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');

    setTimeout(() => {
      setStatus('success');
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: '',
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
            GET IN TOUCH
          </p>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight">
            CONTACT US
          </h1>
          <p className="text-sm md:text-base text-neutral-400 max-w-xl font-light leading-relaxed">
            ติดต่อสอบถามเกี่ยวกับการส่งตรวจแบรนด์เนม การเช็คสถานะใบเซอร์ 
            หรือขอเข้าพบคณะผู้เชี่ยวชาญเพื่อขอคำปรึกษาปัญหาแบรนด์เนมของคุณ
          </p>
        </div>
      </section>

      {/* Contact Details and Form */}
      <section className="py-20 md:py-24 bg-white">
        <div className="container-custom">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-start">
            
            {/* Left Block: Info Items */}
            <div className="lg:col-span-5 space-y-10">
              <div className="space-y-4">
                <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-neutral-900 uppercase">
                  OUR OFFICES
                </h2>
                <p className="text-sm text-neutral-500 font-light leading-relaxed">
                  คุณสามารถเดินทางเข้ามาใช้บริการ ตรวจสอบ และจองสล็อตล่วงหน้า หรือจัดส่งทางพัสดุมาตามที่อยู่นี้
                </p>
              </div>

              <div className="space-y-8">
                {contactInfo.map((info) => (
                  <div key={info.label} className="flex gap-4 items-start border-l-2 border-neutral-100 pl-5">
                    <div className="text-amber-600 shrink-0 mt-1">
                      {info.icon}
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9px] font-bold text-neutral-400 tracking-wider block uppercase">
                        {info.label}
                      </span>
                      <h3 className="text-sm font-semibold text-neutral-900">
                        {info.title}
                      </h3>
                      <p className="text-xs md:text-sm text-neutral-500 leading-relaxed font-light">
                        {info.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Block: Message Form */}
            <div className="lg:col-span-7 bg-neutral-50 border border-neutral-100 rounded-3xl p-8 md:p-10 space-y-6">
              <div className="space-y-1.5">
                <h3 className="text-lg font-bold text-neutral-900 uppercase">
                  SEND US A MESSAGE
                </h3>
                <p className="text-xs text-neutral-500 font-light">
                  ส่งคำถามหรือข้อกังวลใจเกี่ยวกับบริการของคุณ เจ้าหน้าที่ยินดีให้คำปรึกษาอย่างสุภาพ
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-neutral-500 uppercase">ชื่อ-นามสกุลของคุณ</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full bg-white border border-neutral-200 rounded-xl h-10 px-4 text-xs focus:outline-none focus:border-black"
                      placeholder="เช่น สมชาย ใจดี"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-neutral-500 uppercase">อีเมลติดต่อ</label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full bg-white border border-neutral-200 rounded-xl h-10 px-4 text-xs focus:outline-none focus:border-black"
                      placeholder="เช่น email@example.com"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-neutral-500 uppercase">เบอร์โทรศัพท์</label>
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
                    <label className="text-[10px] font-bold text-neutral-500 uppercase">หัวข้อข้อความ</label>
                    <input
                      type="text"
                      required
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      className="w-full bg-white border border-neutral-200 rounded-xl h-10 px-4 text-xs focus:outline-none focus:border-black"
                      placeholder="เช่น สอบถามค่าส่งตรวจนาฬิกา"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-neutral-500 uppercase">ข้อความ / คำอธิบาย</label>
                  <textarea
                    rows={5}
                    required
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full bg-white border border-neutral-200 rounded-xl p-4 text-xs focus:outline-none focus:border-black resize-none"
                    placeholder="พิมพ์รายละเอียดข้อซักถามที่คุณต้องการส่งติดต่อทีมงานที่นี่..."
                  />
                </div>

                {status === 'success' && (
                  <div className="p-3 bg-emerald-50 text-emerald-800 text-xs rounded-xl font-light">
                    ✓ ข้อความได้รับการส่งเรียบร้อยแล้ว! เจ้าหน้าที่จะติดต่อกลับหาคุณภายใน 24 ชั่วโมง
                  </div>
                )}

                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className="w-full bg-black text-white h-11 rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-neutral-800 transition-colors disabled:bg-neutral-300"
                >
                  {status === 'loading' ? 'กำลังส่งข้อมูล...' : 'ส่งข้อความติดต่อ'}
                </button>
              </form>
            </div>

          </div>
        </div>
      </section>

      {/* Map Mockup Section */}
      <section className="h-96 w-full bg-neutral-100 relative border-t border-neutral-200">
        <iframe
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3875.760205886364!2d100.54145451525048!3d13.738982490355799!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x30e29ed87850a501%3A0xe543e49e29a3a93e!2sWireless%20Rd%2C%20Bangkok!5e0!3m2!1sen!2sth!4v1625624738590!5m2!1sen!2sth"
          className="w-full h-full border-0 grayscale opacity-80"
          loading="lazy"
          title="Trust Lab Thailand Google Map Location"
          allowFullScreen
        />
      </section>

      <Footer />
    </main>
  );
}
