// app/(public)/verify/page.tsx
'use client';

import Header from '@/components/public/Header';
import Footer from '@/components/public/Footer';
import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { API_BASE_URL } from '@/lib/api';


// Mock Certificates Database
const mockCertificates: Record<string, any> = {
  'TL2500001': {
    id: 'TL2500001',
    brand: 'CHANEL',
    model: 'CLASSIC DOUBLE FLAP BAG',
    category: 'LUXURY HANDBAG',
    result: 'AUTHENTIC',
    issueDate: '25 MAY 2026',
    validUntil: '25 NOVEMBER 2026',
    inspectedBy: 'คณะผู้เชี่ยวชาญ TRUST LAB THAILAND',
    checkpoints: '100+ POINTS CHECKED',
    mainImage: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&auto=format&fit=crop&q=80',
    details: [
      'https://images.unsplash.com/photo-1547949003-9792a18a2601?w=400&auto=format&fit=crop&q=80', // leather
      'https://images.unsplash.com/photo-1594534475808-b18fc33b045e?w=400&auto=format&fit=crop&q=80', // stamp
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=400&auto=format&fit=crop&q=80', // lock
      'https://images.unsplash.com/photo-1600857062241-98e5dba7f214?w=400&auto=format&fit=crop&q=80', // label
      'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=400&auto=format&fit=crop&q=80', // macro
    ]
  },
  'TL2500002': {
    id: 'TL2500002',
    brand: 'ROLEX',
    model: 'SUBMARINER DATE 126610LN',
    category: 'LUXURY WATCH',
    result: 'AUTHENTIC',
    issueDate: '01 JUN 2026',
    validUntil: '01 DECEMBER 2026',
    inspectedBy: 'ผู้ชำนาญการตรวจสอบกลไกนาฬิกา TRUST LAB',
    checkpoints: '120+ POINTS CHECKED',
    mainImage: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&auto=format&fit=crop&q=80',
    details: [
      'https://images.unsplash.com/photo-1600857062241-98e5dba7f214?w=400&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=400&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=400&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=400&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1547949003-9792a18a2601?w=400&auto=format&fit=crop&q=80',
    ]
  }
};

function VerifyContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const [certId, setCertId] = useState('');
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [result, setResult] = useState<any | null>(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  useEffect(() => {
    const idParam = searchParams.get('id');
    if (idParam) {
      setCertId(idParam);
      handleSearch(idParam);
    }
  }, [searchParams]);

  const handleSearch = async (id: string) => {
    const cleanId = id.trim();
    if (!cleanId) return;
    setLoading(true);
    setHasSearched(false);

    try {
      // 1. Fetch real certificate from backend
      const res = await fetch(`${API_BASE_URL}/public/verify/${encodeURIComponent(cleanId)}`);
      if (res.ok) {
        const json = await res.json();
        const data = json.data || {};

        const rawPhotos: string[] = Array.isArray(data.photos) && data.photos.length > 0
          ? data.photos
          : (Array.isArray(data.all_photos) ? data.all_photos.map((p: any) => (typeof p === 'string' ? p : (p?.url || ''))).filter(Boolean) : []);

        const resolveImgUrl = (u: any) => {
          if (!u || typeof u !== 'string') return '/logo-trust-lab.png';
          if (u.startsWith('http://') || u.startsWith('https://')) return u;
          const origin = API_BASE_URL.replace(/\/api$/, '');
          return `${origin}${u.startsWith('/') ? '' : '/'}${u}`;
        };

        const photosList = rawPhotos.map(resolveImgUrl);
        const mainImg = photosList[0] || '/logo-trust-lab.png';

        const issueFormatted = data.issue_date
          ? new Date(data.issue_date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase()
          : '-';
        const expireFormatted = data.expire_date
          ? new Date(data.expire_date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase()
          : '-';

        const rawRes = (data.result || data.cert_status || '').toLowerCase();
        const isFake = rawRes === 'fake' || rawRes === 'unauthentic' || rawRes === 'not_authenticated';
        const isInconclusive = rawRes === 'inconclusive' || rawRes === 'unable_to_authenticate' || rawRes === 'unable';
        const isAuth = !isFake && !isInconclusive && rawRes === 'authentic';

        let resultLabel = 'AUTHENTIC';
        let resultTitle = 'AUTHENTIC — ประเมินจากภาพว่าเป็นของแท้';
        let resultDesc = 'สินค้ารายการนี้ได้รับการตรวจสอบความแท้โดยผู้เชี่ยวชาญ TRUST LAB THAILAND และมีผลเป็นของแท้ตามมาตรฐาน 100+ Checkpoints';
        let resultStatusType: 'authentic' | 'fake' | 'inconclusive' = 'authentic';

        if (isFake) {
          resultLabel = 'NOT AUTHENTICATED';
          resultTitle = 'NOT AUTHENTICATED — ไม่ผ่านเกณฑ์การรับรองว่าเป็นของแท้';
          resultDesc = 'สินค้ารายการนี้ไม่ผ่านเกณฑ์การรับรองความแท้ตามมาตรฐานของแบรนด์และผลการวิเคราะห์ของ TRUST LAB THAILAND';
          resultStatusType = 'fake';
        } else if (isInconclusive) {
          resultLabel = 'UNABLE TO AUTHENTICATE';
          resultTitle = 'UNABLE TO AUTHENTICATE — ยังสรุปผลจากภาพที่ส่งมาไม่ได้';
          resultDesc = 'รายละเอียดหรือภาพถ่ายที่ได้รับยังไม่เพียงพอต่อการยืนยันผลความแท้ได้อย่างชัดเจนตามเกณฑ์มาตรฐาน';
          resultStatusType = 'inconclusive';
        }

        setResult({
          id: data.certificate_id || cleanId,
          brand: data.brand_name || 'N/A',
          model: data.model || 'N/A',
          category: data.category_name || 'LUXURY ITEM',
          result: resultLabel,
          resultTitle,
          resultDesc,
          resultStatusType,
          status: data.cert_status || (isFake ? 'unauthentic' : 'issued'),
          isAuthentic: isAuth,
          issueDate: issueFormatted,
          validUntil: expireFormatted,
          inspectedBy: data.expert_name || 'สถาบันตรวจวิเคราะห์ TRUST LAB (Senior Specialist)',
          checkpoints: '100+ POINTS CHECKED',
          mainImage: mainImg,
          details: photosList.length > 0 ? photosList : [mainImg],
          downloadUrl: `${API_BASE_URL}/certificates/${encodeURIComponent(data.certificate_id || cleanId)}/pdf`,
          serialNumber: data.serial_number || '-',
          color: data.color || '-',
          material: data.material || '-',
          accessories: data.accessories || '-'
        });
        setLoading(false);
        setHasSearched(true);
        setActivePhotoIndex(0);
        return;
      }
    } catch (err) {
      console.warn('Backend verify check error:', err);
    }

    // 2. Fallback to mockCertificates for demo / legacy mock testing
    const match = mockCertificates[cleanId.toUpperCase()];
    if (match) {
      setResult({
        ...match,
        resultTitle: match.result === 'AUTHENTIC' ? 'AUTHENTIC — ประเมินจากภาพว่าเป็นของแท้' : 'NOT AUTHENTICATED — ไม่ผ่านเกณฑ์การรับรองว่าเป็นของแท้',
        resultDesc: match.result === 'AUTHENTIC'
          ? 'สินค้ารายการนี้ได้รับการตรวจสอบความแท้โดยผู้เชี่ยวชาญ TRUST LAB THAILAND และมีผลเป็นของแท้ตามมาตรฐาน 100+ Checkpoints'
          : 'สินค้ารายการนี้ไม่ผ่านเกณฑ์การรับรองความแท้ตามมาตรฐานของแบรนด์',
        resultStatusType: match.result === 'AUTHENTIC' ? 'authentic' : 'fake',
        isAuthentic: match.result === 'AUTHENTIC',
        downloadUrl: `${API_BASE_URL}/certificates/${encodeURIComponent(match.id)}/pdf`
      });
    } else {
      setResult(null);
    }
    setLoading(false);
    setHasSearched(true);
    setActivePhotoIndex(0);
  };


  const onFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.replace(`/verify?id=${certId}`);
    handleSearch(certId);
  };

  return (
    <div className="w-full space-y-16">
      {/* Search Input Box */}
      <section className="max-w-xl mx-auto space-y-6 px-4">
        <div className="text-center space-y-2">
          <h2 className="text-xl md:text-2xl font-bold uppercase tracking-wider">
            ENTER CERTIFICATE ID
          </h2>
          <p className="text-xs text-neutral-500 font-light">
            กรอกหมายเลขรหัสใบรับรอง (เช่น TL2500001 หรือ TL2500002) หรือสแกน QR Code เพื่อเช็คสถานะผลตรวจความแท้
          </p>
        </div>

        <form onSubmit={onFormSubmit} className="flex gap-2">
          <input
            type="text"
            required
            value={certId}
            onChange={(e) => setCertId(e.target.value)}
            placeholder="เช่น TL2500001"
            className="flex-1 bg-neutral-50 border border-neutral-200 rounded-full h-12 px-6 text-sm text-black focus:outline-none focus:border-amber-600 transition-colors tracking-widest uppercase font-semibold"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-black hover:bg-neutral-800 disabled:bg-neutral-400 text-white px-8 rounded-full text-xs font-bold uppercase tracking-wider transition-colors h-12"
          >
            {loading ? 'กำลังตรวจ...' : 'ตรวจสอบ'}
          </button>
        </form>
      </section>

      {/* Loading Skeleton */}
      {loading && (
        <section className="max-w-4xl mx-auto bg-neutral-50 rounded-3xl p-8 border border-neutral-100 flex flex-col items-center justify-center min-h-[300px] animate-pulse">
          <div className="w-12 h-12 rounded-full border-4 border-neutral-300 border-t-black animate-spin mb-4" />
          <p className="text-xs text-neutral-500 font-medium uppercase tracking-widest">
            AUTHENTICATING WITH DATABASE...
          </p>
        </section>
      )}

      {/* Result Display: Found & Authentic */}
      {hasSearched && result && (
        <section className="max-w-4xl mx-auto space-y-10 px-4 animate-fade-in">
          {/* Status Alert Banner */}
          {result.resultStatusType === 'fake' ? (
            <div className="bg-red-50 border border-red-200/80 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-center gap-5 md:gap-6 text-center md:text-left shadow-sm">
              <div className="w-14 h-14 rounded-full bg-red-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <div className="space-y-1">
                <h2 className="text-xl md:text-2xl font-black tracking-wider text-red-800 uppercase">
                  {result.resultTitle}
                </h2>
                <p className="text-xs md:text-sm text-red-700/90 font-light leading-relaxed">
                  {result.resultDesc}
                </p>
              </div>
            </div>
          ) : result.resultStatusType === 'inconclusive' ? (
            <div className="bg-amber-50 border border-amber-200/80 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-center gap-5 md:gap-6 text-center md:text-left shadow-sm">
              <div className="w-14 h-14 rounded-full bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <div className="space-y-1">
                <h2 className="text-xl md:text-2xl font-black tracking-wider text-amber-800 uppercase">
                  {result.resultTitle}
                </h2>
                <p className="text-xs md:text-sm text-amber-700/90 font-light leading-relaxed">
                  {result.resultDesc}
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-emerald-50 border border-emerald-200/60 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-center gap-5 md:gap-6 text-center md:text-left shadow-sm">
              <div className="w-14 h-14 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div className="space-y-1">
                <h2 className="text-xl md:text-2xl font-black tracking-wider text-emerald-800 uppercase">
                  {result.resultTitle}
                </h2>
                <p className="text-xs md:text-sm text-emerald-600/90 font-light leading-relaxed">
                  {result.resultDesc}
                </p>
              </div>
            </div>
          )}

          {/* Core Info Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Card: Main Image & Download Button */}
            <div className="lg:col-span-5 bg-neutral-50 border border-neutral-100 p-6 rounded-3xl flex flex-col items-center gap-6 shadow-sm">
              <div className="relative w-full aspect-square bg-neutral-900 rounded-2xl overflow-hidden">
                <Image
                  src={result.mainImage}
                  alt={result.model}
                  fill
                  className="object-cover"
                  sizes="(max-w-768px) 100vw, 350px"
                />
              </div>
              <a
                href={result.downloadUrl || `${API_BASE_URL}/certificates/${encodeURIComponent(result.id)}/pdf`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full text-center block bg-black text-white py-3.5 rounded-full text-xs font-bold uppercase tracking-wider hover:bg-neutral-800 transition-colors"
              >
                DOWNLOAD CERTIFICATE PDF
              </a>

            </div>

            {/* Right Card: Metadata Table */}
            <div className="lg:col-span-7 bg-white border border-neutral-100 rounded-3xl p-6 md:p-8 shadow-sm">
              <h3 className="text-xs font-bold text-neutral-400 tracking-widest uppercase mb-6">
                CERTIFICATE DETAILS
              </h3>
              
              <div className="divide-y divide-neutral-100 text-xs md:text-sm">
                <div className="py-3 flex justify-between items-center">
                  <span className="text-neutral-500 font-light">Certificate ID</span>
                  <span className="font-bold tracking-widest text-neutral-900">{result.id}</span>
                </div>
                <div className="py-3 flex justify-between items-center">
                  <span className="text-neutral-500 font-light">Brand (แบรนด์)</span>
                  <span className="font-semibold text-neutral-900 uppercase">{result.brand}</span>
                </div>
                <div className="py-3 flex justify-between items-center">
                  <span className="text-neutral-500 font-light">Model (รุ่น)</span>
                  <span className="font-semibold text-neutral-900 uppercase">{result.model}</span>
                </div>
                <div className="py-3 flex justify-between items-center">
                  <span className="text-neutral-500 font-light">Category (ประเภท)</span>
                  <span className="font-semibold text-neutral-900 uppercase">{result.category}</span>
                </div>
                <div className="py-3 flex justify-between items-center">
                  <span className="text-neutral-500 font-light">Authentication Result</span>
                  <span className={`px-3 py-1 text-[10px] font-bold rounded-full uppercase tracking-wider ${
                    result.resultStatusType === 'fake'
                      ? 'bg-red-100 text-red-800 border border-red-200'
                      : result.resultStatusType === 'inconclusive'
                      ? 'bg-amber-100 text-amber-800 border border-amber-200'
                      : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                  }`}>
                    {result.result}
                  </span>
                </div>
                <div className="py-3 flex justify-between items-center">
                  <span className="text-neutral-500 font-light">Date of Issue (วันที่ตรวจ)</span>
                  <span className="font-semibold text-neutral-900">{result.issueDate}</span>
                </div>
                <div className="py-3 flex justify-between items-center">
                  <span className="text-neutral-500 font-light">Inspected By</span>
                  <span className="font-semibold text-neutral-900">{result.inspectedBy}</span>
                </div>
                <div className="py-3 flex justify-between items-center">
                  <span className="text-neutral-500 font-light">Total Checkpoints</span>
                  <span className="font-semibold text-amber-600 uppercase tracking-wide">{result.checkpoints}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Product Detail Photos Grid */}
          <div className="space-y-6 bg-neutral-50 border border-neutral-100 p-8 rounded-3xl shadow-sm">
            <div className="space-y-1">
              <h3 className="text-xs font-bold text-neutral-400 tracking-widest uppercase">
                PRODUCT DETAILS & CLOSE-UPS
              </h3>
              <p className="text-xs text-neutral-500 font-light">
                ภาพถ่ายเจาะลึก 5 จุดตรวจสอบหลักของตัวสินค้าจริง ณ วันที่ตรวจ
              </p>
            </div>

            {/* Carousel & Selection */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              {result.details.map((url: string, index: number) => (
                <button
                  key={url}
                  onClick={() => setActivePhotoIndex(index)}
                  className={`relative aspect-square rounded-xl overflow-hidden border bg-neutral-900 group ${
                    activePhotoIndex === index ? 'border-amber-500 ring-2 ring-amber-500/20' : 'border-neutral-200'
                  }`}
                >
                  <Image
                    src={url}
                    alt={`Detail ${index + 1}`}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform"
                    sizes="120px"
                  />
                  <span className="absolute bottom-1 right-2 text-[9px] bg-black/60 text-white px-1.5 rounded-full font-bold">
                    0{index + 1}
                  </span>
                </button>
              ))}
            </div>

            {/* Display Big Image Box */}
            <div className="relative w-full aspect-[4/3] sm:aspect-[16/9] bg-neutral-900 rounded-2xl overflow-hidden border border-neutral-200">
              <Image
                src={result.details[activePhotoIndex]}
                alt="Product close-up inspection detail"
                fill
                className="object-cover"
                sizes="(max-w-768px) 100vw, 850px"
              />
            </div>
          </div>

          {/* Alert Footnotes (2 columns) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 select-none">
            {/* Box 1: Expiration */}
            <div className="bg-neutral-50 border border-neutral-100 p-6 rounded-2xl space-y-3 flex items-start gap-4">
              <div className="p-2.5 bg-white text-neutral-800 rounded-xl shadow-sm mt-0.5">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="space-y-1">
                <h4 className="text-[10px] font-bold text-neutral-400 tracking-wider uppercase">
                  ONLINE VERIFICATION VALID UNTIL
                </h4>
                <h3 className="text-sm font-bold text-neutral-900 uppercase">
                  {result.validUntil}
                </h3>
                <p className="text-xs text-neutral-500 font-light leading-relaxed">
                  เนื่องจากสภาพกระเป๋าและตำหนิอาจแปรผันตามระยะเวลาและการใช้งานของลูกค้า TRUST LAB แนะนำให้ตรวจผลซ้ำอีกครั้งหากอายุใบเซอร์เกิน 6 เดือนก่อนทำการซื้อขาย
                </p>
              </div>
            </div>

            {/* Box 2: Disclaimer */}
            <div className="bg-neutral-50 border border-neutral-100 p-6 rounded-2xl space-y-3 flex items-start gap-4">
              <div className="p-2.5 bg-white text-neutral-800 rounded-xl shadow-sm mt-0.5">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div className="space-y-1.5">
                <h4 className="text-[10px] font-bold text-neutral-400 tracking-wider uppercase">
                  IMPORTANT NOTICE
                </h4>
                <ul className="space-y-1.5 text-xs text-neutral-500 font-light leading-normal list-disc pl-3">
                  <li>ใบเซอร์สะท้อนสภาวะและตำหนิสินค้า ณ วันที่ส่งตรวจเท่านั้น</li>
                  <li>ใบเซอร์เป็นการวิเคราะห์ความเห็นอิสระของสถาบัน ไม่ใช่เกณฑ์รับรองกรรมสิทธิ์หรือรับประกันโดยตัวแบรนด์ผู้ผลิต</li>
                </ul>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Result Display: Not Found */}
      {hasSearched && !result && (
        <section className="max-w-xl mx-auto bg-neutral-50 border border-neutral-200/60 rounded-3xl p-8 md:p-12 text-center space-y-6 shadow-sm animate-fade-in">
          <div className="w-14 h-14 rounded-full bg-neutral-200 text-neutral-600 flex items-center justify-center mx-auto">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <div className="space-y-2">
            <h2 className="text-lg md:text-xl font-bold uppercase tracking-wider text-neutral-800">
              CERTIFICATE NOT FOUND
            </h2>
            <p className="text-xs text-neutral-500 font-light leading-relaxed">
              ไม่พบข้อมูลหมายเลขใบรับรองนี้ในระบบ กรุณาตรวจสอบตัวสะกดหมายเลข Certificate ID อีกครั้ง หรือติดต่อฝ่ายบริการลูกค้าเพื่อตรวจสอบเพิ่มเติม
            </p>
          </div>
          <div className="pt-2 flex flex-col sm:flex-row gap-2 justify-center">
            <Link
              href="/booking"
              className="bg-black hover:bg-neutral-800 text-white px-8 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition-colors inline-block"
            >
              นัดหมายจองคิวส่งตรวจใหม่
            </Link>
            <Link
              href="/contact"
              className="border border-neutral-300 hover:border-black text-neutral-800 px-8 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition-colors inline-block bg-white"
            >
              ติดต่อฝ่ายสนับสนุน
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}

export default function VerifyPage() {
  return (
    <main className="min-h-screen bg-white text-black flex flex-col">
      <Header />

      {/* Top Banner Title */}
      <section className="bg-black text-white py-16 md:py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-neutral-900 to-black opacity-80" />
        <div className="container-custom relative z-10 space-y-3 text-center lg:text-left">
          <p className="text-xs md:text-sm tracking-[0.3em] text-amber-500 uppercase font-semibold">
            ONLINE CERTIFICATE VERIFICATION
          </p>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight">
            CERTIFICATE VERIFICATION
          </h1>
          <p className="text-xs md:text-sm text-neutral-400 max-w-xl font-light leading-relaxed">
            ระบบตรวจสอบผลใบรับรองความถูกต้องอย่างเป็นทางการจากฐานข้อมูลสถาบัน TRUST LAB
          </p>
        </div>
      </section>

      {/* Main Verify Container */}
      <section className="py-16 md:py-20 flex-1 bg-white">
        <div className="container-custom">
          <Suspense fallback={
            <div className="max-w-xl mx-auto text-center py-10">
              <p className="text-xs text-neutral-400 animate-pulse uppercase tracking-widest font-bold">
                Loading verify client...
              </p>
            </div>
          }>
            <VerifyContent />
          </Suspense>
        </div>
      </section>

      <Footer />
    </main>
  );
}
