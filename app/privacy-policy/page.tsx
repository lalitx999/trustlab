import React from 'react';
import Link from 'next/link';
import { ShieldCheck, ArrowLeft, Lock, Eye, FileText, CheckCircle2 } from 'lucide-react';

export const metadata = {
  title: 'นโยบายความเป็นส่วนตัว (Privacy Policy) | TRUST LAB THAILAND',
  description: 'นโยบายคุ้มครองข้อมูลส่วนบุคคล (PDPA) และการใช้งานคุกกี้ของ TRUST LAB THAILAND',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 selection:bg-amber-500 selection:text-black">
      {/* Header */}
      <header className="border-b border-neutral-800 bg-neutral-900/50 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-neutral-400 hover:text-amber-400 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>กลับสู่หน้าหลัก</span>
          </Link>
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
              PDPA Compliance
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-10">
        {/* Title */}
        <div className="space-y-4 border-b border-neutral-800 pb-8">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20 mb-2">
            <ShieldCheck className="h-8 w-8" />
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-white">
            นโยบายความเป็นส่วนตัวและการคุ้มครองข้อมูลส่วนบุคคล
          </h1>
          <p className="text-sm text-neutral-400">
            (Privacy Policy & Cookie Policy) • อัปเดตล่าสุด: {new Date().toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>

        {/* Introduction */}
        <div className="space-y-4 text-neutral-300 leading-relaxed text-sm sm:text-base">
          <p>
            <strong className="text-white">บริษัท ทรัสต์ แล็บ จำกัด (TRUST LAB THAILAND)</strong> (“บริษัทฯ” หรือ “เรา”) ตระหนักและให้ความสำคัญอย่างยิ่งต่อการคุ้มครองข้อมูลส่วนบุคคลของท่าน เพื่อให้ท่านมั่นใจได้ว่าข้อมูลส่วนบุคคลของท่านจะได้รับความคุ้มครองตามพระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 (PDPA)
          </p>
        </div>

        {/* Section 1: Data Collection */}
        <section className="space-y-3 bg-neutral-900/60 p-6 rounded-2xl border border-neutral-800">
          <h2 className="text-lg sm:text-xl font-semibold text-white flex items-center gap-2">
            <Eye className="h-5 w-5 text-amber-400" />
            <span>1. ข้อมูลส่วนบุคคลที่เราเก็บรวบรวม</span>
          </h2>
          <ul className="list-disc list-inside space-y-2 text-sm sm:text-base text-neutral-300 pl-2">
            <li><strong>ข้อมูลติดต่อส่วนบุคคล:</strong> ชื่อ-นามสกุล, หมายเลขโทรศัพท์, อีเมล, LINE ID</li>
            <li><strong>ข้อมูลการจองและธุรกรรม:</strong> ประวัติการเข้ารับบริการตรวจสินค้า, รายละเอียดสินค้าแบรนด์เนม, รูปถ่ายสินค้า, ใบเสร็จการชำระเงิน, เลขประจำตัวผู้เสียภาษี (กรณีขอใบกำกับภาษี)</li>
            <li><strong>ข้อมูลการจัดส่ง:</strong> ชื่อและที่อยู่สำหรับการจัดส่งสินค้าคืน</li>
            <li><strong>ข้อมูลทางเทคนิคและคุกกี้:</strong> IP Address, ชนิดของเบราว์เซอร์, บันทึกการเข้าชมเว็บไซต์ (Log Data)</li>
          </ul>
        </section>

        {/* Section 2: Purpose */}
        <section className="space-y-3 bg-neutral-900/60 p-6 rounded-2xl border border-neutral-800">
          <h2 className="text-lg sm:text-xl font-semibold text-white flex items-center gap-2">
            <FileText className="h-5 w-5 text-amber-400" />
            <span>2. วัตถุประสงค์ในการเก็บรวบรวมและใช้ข้อมูล</span>
          </h2>
          <ul className="space-y-2 text-sm sm:text-base text-neutral-300">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-5 w-5 text-amber-400 flex-shrink-0 mt-0.5" />
              <span>เพื่อให้บริการตรวจสอบความแท้ของสินค้าแบรนด์เนม และออกใบรับรอง Certificate (E-Certificate / Physical Card)</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-5 w-5 text-amber-400 flex-shrink-0 mt-0.5" />
              <span>เพื่อยืนยันตัวตนและการติดต่อแจ้งผลการตรวจวิเคราะห์</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-5 w-5 text-amber-400 flex-shrink-0 mt-0.5" />
              <span>เพื่อบริหารจัดการสิทธิประโยชน์สมาชิก (Membership Tier: Silver, Gold, Platinum, Partner)</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-5 w-5 text-amber-400 flex-shrink-0 mt-0.5" />
              <span>เพื่อปฏิบัติตามกฎหมายที่เกี่ยวข้องและระเบียบทางบัญชีและภาษีอากร</span>
            </li>
          </ul>
        </section>

        {/* Section 3: Cookies */}
        <section className="space-y-3 bg-neutral-900/60 p-6 rounded-2xl border border-neutral-800">
          <h2 className="text-lg sm:text-xl font-semibold text-white flex items-center gap-2">
            <Lock className="h-5 w-5 text-amber-400" />
            <span>3. การใช้งานคุกกี้ (Cookies Policy)</span>
          </h2>
          <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
            เว็บไซต์นี้มีการใช้งานคุกกี้เพื่อจดจำการตั้งค่าการใช้งาน เพิ่มประสิทธิภาพในการเข้าชม และรวบรวมข้อมูลสถิติ ท่านสามารถเลือกตั้งค่าการยอมรับหรือปฏิเสธคุกกี้ที่ไม่จำเป็นได้ตลอดเวลาผ่านแถบการตั้งค่าคุกกี้บนเว็บไซต์
          </p>
        </section>

        {/* Section 4: Contact */}
        <section className="p-6 rounded-2xl bg-gradient-to-br from-neutral-900 to-neutral-950 border border-amber-500/30 space-y-3">
          <h2 className="text-lg sm:text-xl font-semibold text-amber-400">
            4. ช่องทางการติดต่อเรื่องข้อมูลส่วนบุคคล
          </h2>
          <p className="text-sm text-neutral-300 leading-relaxed">
            หากท่านมีข้อสงสัยหรือต้องการใช้สิทธิตามกฎหมาย PDPA (เช่น สิทธิในการขอเข้าถึง ขอแก้ไข หรือขอลบข้อมูลส่วนบุคคล) สามารถติดต่อได้ที่:
          </p>
          <div className="text-sm text-neutral-200 space-y-1 pt-2 font-medium">
            <p>สถาบันตรวจวิเคราะห์สินค้าแบรนด์เนม TRUST LAB THAILAND</p>
            <p className="text-neutral-400">Email: contact@trustlabthailand.com</p>
          </div>
        </section>
      </main>
    </div>
  );
}
