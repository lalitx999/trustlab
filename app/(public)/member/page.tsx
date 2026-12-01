// app/(public)/member/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { API_BASE_URL } from '@/lib/api';

export default function MemberDashboardOverview() {
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Certificate Check input field state
  const [certId, setCertId] = useState('');

  // Top-up Modal States
  const [isTopupOpen, setIsTopupOpen] = useState(false);
  const [topupAmount, setTopupAmount] = useState('');
  const [topupMethod, setTopupMethod] = useState<'promptpay' | 'card'>('promptpay');
  const [topupStep, setTopupStep] = useState(1); // 1: Select package/amount, 2: Payment info, 3: Success
  const [topupId, setTopupId] = useState<number | null>(null);
  const [slipBase64, setSlipBase64] = useState('');
  const [cardToken, setCardToken] = useState('');
  const [topupLoading, setTopupLoading] = useState(false);
  const [topupError, setTopupError] = useState('');
  const [topupSuccess, setTopupSuccess] = useState(false);

  // Credit Card Input fields
  const [ccNumber, setCcNumber] = useState('');
  const [ccExpiry, setCcExpiry] = useState('');
  const [ccCvv, setCcCvv] = useState('');
  
  const fetchDashboardData = async () => {
    setError('');
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/member/login');
      return;
    }

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'}/customer/dashboard`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        }
      });

      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          router.push('/member/login');
          return;
        }
        const errData = await response.json();
        setError(errData.error || errData.data?.error || 'เกิดข้อผิดพลาดในการโหลดข้อมูล Dashboard');
        setLoading(false);
        return;
      }

      const resJson = await response.json();
      setData(resJson.data || resJson);
    } catch (err) {
      console.error(err);
      setError('ไม่สามารถเชื่อมต่อระบบหลังบ้านเพื่ออัปเดตข้อมูลได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [router]);

  const handleCertVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!certId.trim()) return;
    router.push(`/verify?id=${encodeURIComponent(certId.trim())}`);
  };

  const handleCancelBooking = async (bookingId: number | string, bookingNo: string) => {
    const reason = window.prompt(`กรุณาระบุเหตุผลการขอยกเลิกนัดหมาย (${bookingNo}):`, 'ติดธุระ / ต้องการยกเลิกหรือเลื่อนนัดหมาย');
    if (reason === null) return;
    if (!reason.trim()) {
      alert('กรุณาระบุเหตุผลการยกเลิก');
      return;
    }
    try {
      const response = await fetch(`${API_BASE_URL}/bookings/${bookingId}/cancel`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`,
        },
        body: JSON.stringify({ cancel_reason: reason.trim() }),
      });
      const resData = await response.json();
      if (!response.ok) {
        throw new Error(resData.error || resData.detail || 'ยกเลิกไม่สำเร็จ');
      }
      alert(resData.message || 'ยกเลิกการจองเรียบร้อยแล้ว');
      fetchDashboardData();
    } catch (err: any) {
      alert(err.message || 'เกิดข้อผิดพลาดในการยกเลิก');
    }
  };

  // Card brand detection helper
  const getCardBrand = (number: string) => {
    const clean = number.replace(/\D/g, '');
    if (clean.startsWith('4')) return 'visa';
    if (clean.match(/^(5[1-5]|222[1-9]|22[3-9]|2[3-6]|27[0-1]|2720)/)) return 'mastercard';
    if (clean.startsWith('35')) return 'jcb';
    if (clean.startsWith('34') || clean.startsWith('37')) return 'amex';
    return 'generic';
  };

  // Card number input formatter (adds spaces every 4 digits)
  const handleCcNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value;
    const cleanValue = rawValue.replace(/\D/g, '').slice(0, 16);
    const formattedValue = cleanValue.match(/(\d{1,4})/g)?.join(' ') || '';
    setCcNumber(formattedValue);
  };

  // Expiry date input formatter (adds / after month)
  const handleCcExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value;
    const cleanValue = rawValue.replace(/\D/g, '').slice(0, 4);
    
    let formattedValue = cleanValue;
    if (cleanValue.length > 2) {
      formattedValue = cleanValue.slice(0, 2) + '/' + cleanValue.slice(2, 4);
    }
    setCcExpiry(formattedValue);
  };

  // CVV input formatter (limit to 3 digits)
  const handleCcCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value;
    const cleanValue = rawValue.replace(/\D/g, '').slice(0, 3);
    setCcCvv(cleanValue);
  };

  // Initiate top-up API call
  const handleInitiateTopup = async (amountVal: number) => {
    if (!amountVal || amountVal < 100) {
      setTopupError('กรุณากรอกหรือเลือกยอดเงินขั้นต่ำ 100 บาท');
      return;
    }

    setTopupError('');
    setTopupLoading(true);
    const token = localStorage.getItem('token');
    
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'}/customer/topup/initiate`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: amountVal,
          payment_method: topupMethod
        })
      });

      const resJson = await response.json();
      if (!response.ok) {
        setTopupError(resJson.error || resJson.data?.error || 'เกิดข้อผิดพลาดในการทำรายการ');
        setTopupLoading(false);
        return;
      }

      const cleanData = resJson.data || resJson;
      setTopupId(cleanData.topup_id);
      setTopupStep(2);
    } catch (err) {
      console.error(err);
      setTopupError('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์เพื่อเริ่มทำรายการได้');
    } finally {
      setTopupLoading(false);
    }
  };

  // Submit payment slip API call
  const handleSlipSubmit = async () => {
    if (!slipBase64) {
      setTopupError('กรุณาอัปโหลดรูปภาพสลิปการโอนเงิน');
      return;
    }
    
    setTopupError('');
    setTopupLoading(true);
    const token = localStorage.getItem('token');
    
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'}/customer/topup/submit-slip`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          topup_id: topupId,
          slip_base64: slipBase64
        })
      });

      const resJson = await response.json();
      if (!response.ok) {
        setTopupError(resJson.error || resJson.data?.error || 'การตรวจสอบสลิปล้มเหลว');
        setTopupLoading(false);
        return;
      }

      setTopupSuccess(true);
      setTopupStep(3);
      fetchDashboardData(); // Refresh overview info
    } catch (err) {
      console.error(err);
      setTopupError('เกิดข้อผิดพลาดในการตรวจสอบความถูกต้องของสลิป');
    } finally {
      setTopupLoading(false);
    }
  };

  // Submit credit card charge API call
  const handleCardCharge = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    
    // Determine token based on standard Omise test card numbers
    const cleanCc = ccNumber.replace(/\s/g, '');
    let resolvedToken = 'tokn_success';
    if (cleanCc.startsWith('4999')) {
      resolvedToken = 'tokn_error';
    } else if (cleanCc.startsWith('4111') || cleanCc.startsWith('4771')) {
      resolvedToken = 'tokn_success';
    } else if (cardToken) {
      resolvedToken = cardToken;
    }

    if (!topupId) {
      setTopupError('ไม่พบรหัสรายการเติมเงิน (topup_id is missing/null)');
      return;
    }
    if (!resolvedToken) {
      setTopupError('ไม่พบ Token บัตรเครดิต (token is missing/null)');
      return;
    }

    setTopupError('');
    setTopupLoading(true);
    const token = localStorage.getItem('token');
    
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'}/customer/topup/charge-card`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          topup_id: topupId,
          token: resolvedToken
        })
      });

      const resJson = await response.json();
      if (!response.ok) {
        setTopupError(resJson.error || resJson.data?.error || 'การชำระเงินผ่านบัตรถูกปฏิเสธ');
        setTopupLoading(false);
        return;
      }

      setTopupSuccess(true);
      setTopupStep(3);
      fetchDashboardData(); // Refresh overview info
    } catch (err) {
      console.error(err);
      setTopupError('เกิดข้อผิดพลาดในการเรียกเก็บเงินผ่านบัตรเครดิต');
    } finally {
      setTopupLoading(false);
    }
  };

  // Helper file uploader
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setSlipBase64(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-black border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-500 text-xs">กำลังอัปเดตข้อมูลคิวและยอดเครดิตของคุณ...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 text-red-700 p-6 rounded-2xl border border-red-100 max-w-xl mx-auto text-center my-10">
        <h3 className="font-bold text-lg mb-2">เกิดข้อผิดพลาด</h3>
        <p className="text-sm mb-4">{error}</p>
        <button
          onClick={fetchDashboardData}
          className="px-5 py-2.5 bg-red-600 text-white rounded-xl text-xs font-semibold hover:bg-red-700 transition"
        >
          ลองใหม่อีกครั้ง
        </button>
      </div>
    );
  }

  const { profile, wallet, bookings = [] } = data || {};

  // Resolve card brand dynamic logo
  const cardBrand = getCardBrand(ccNumber);
  const renderCardBrandLogo = (brand: string) => {
    switch (brand) {
      case 'visa':
        return (
          <span className="text-[10px] font-bold text-blue-600 border border-blue-200 px-2 py-0.5 bg-blue-50 rounded italic uppercase tracking-wider">
            VISA
          </span>
        );
      case 'mastercard':
        return (
          <span className="text-[10px] font-bold text-red-500 border border-red-200 px-2 py-0.5 bg-red-50 rounded uppercase tracking-wider">
            Mastercard
          </span>
        );
      case 'jcb':
        return (
          <span className="text-[10px] font-bold text-emerald-600 border border-emerald-200 px-2 py-0.5 bg-emerald-50 rounded uppercase tracking-wider">
            JCB
          </span>
        );
      case 'amex':
        return (
          <span className="text-[10px] font-bold text-sky-600 border border-sky-200 px-2 py-0.5 bg-sky-50 rounded uppercase tracking-wider">
            AMEX
          </span>
        );
      default:
        return (
          <svg className="w-5 h-5 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
          </svg>
        );
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* LEFT COLUMN: Wallet widget, Verify widget, Contact */}
      <div className="lg:col-span-1 space-y-6">
        
        {/* Wallet & Level Widget (Premium Metallic Card Theme) */}
        <div className="relative overflow-hidden rounded-2xl bg-neutral-900 text-white p-6 shadow-sm border border-neutral-800">
          {/* Subtle abstract background layout */}
          <div className="absolute right-0 top-0 -mt-4 -mr-4 w-32 h-32 bg-white/5 rounded-full blur-2xl pointer-events-none"></div>
          <div className="absolute left-0 bottom-0 -mb-10 -ml-10 w-40 h-40 bg-neutral-700/20 rounded-full blur-3xl pointer-events-none"></div>

          <div className="flex items-center justify-between mb-4">
            <span className="text-xs uppercase tracking-widest text-neutral-400 font-semibold">
              เครดิตสะสมในระบบ
            </span>
            <span className="px-2.5 py-1 text-xs font-bold bg-white/10 text-white rounded-full border border-white/20">
              {wallet?.membership_level || 'General'}
            </span>
          </div>

          <div className="my-2">
            <span className="text-3xl md:text-4xl font-extrabold tracking-tight">
              ฿{parseFloat(wallet?.credit_balance || '0').toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>

          <p className="text-xs text-neutral-400 mt-2">
            ราคาตรวจสินค้าตามตารางระดับสมาชิก • Photo Review ไม่มีส่วนลดสมาชิก
          </p>

          <button
            onClick={() => {
              setIsTopupOpen(true);
              setTopupStep(1);
              setTopupAmount('');
              setTopupMethod('promptpay');
              setTopupError('');
              setTopupSuccess(false);
              setSlipBase64('');
              setCardToken('');
              setCcNumber('');
              setCcExpiry('');
              setCcCvv('');
            }}
            className="w-full mt-5 py-3 bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-400 hover:from-amber-600 hover:to-yellow-500 text-neutral-950 rounded-xl text-xs font-bold transition shadow-md flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            เติมเครดิตสะสม (Top-up)
          </button>
        </div>

        {/* Certificate Verify Input Widget */}
        <div className="bg-white border border-neutral-200/80 rounded-2xl p-5 shadow-sm">
          <h3 className="text-sm font-bold text-neutral-900 mb-2 flex items-center gap-2">
            <svg className="w-4 h-4 text-neutral-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            ตรวจเช็คใบรับรองสินค้า (Certificate Verify)
          </h3>
          <p className="text-xs text-neutral-500 mb-4">
            ป้อนหมายเลขใบรับรองสิบหลัก (เช่น TL-H5JK-DPSU) เพื่อดึงประวัติการันตีสินค้าแท้/ปลอมทันที
          </p>
          
          <form onSubmit={handleCertVerifySubmit} className="flex gap-2">
            <input
              type="text"
              value={certId}
              onChange={(e) => setCertId(e.target.value)}
              placeholder="กรอกเลขใบเซอร์..."
              className="flex-grow px-3 py-2 text-xs border border-neutral-300 rounded-xl outline-none focus:border-black transition"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-black hover:bg-neutral-800 text-white rounded-xl text-xs font-semibold transition"
            >
              ตรวจสอบ
            </button>
          </form>
        </div>

        {/* Contact support widget */}
        <div className="bg-white border border-neutral-200/80 rounded-2xl p-5 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-neutral-900 flex items-center gap-2">
            <svg className="w-4 h-4 text-neutral-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.94.725l.548 2.2a1 1 0 01-.321.988l-1.305.98a10.582 10.582 0 004.872 4.872l.98-1.305a1 1 0 01.988-.321l2.2.548a1 1 0 01.725.94V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
            ศูนย์บริการความช่วยเหลือ
          </h3>
          <p className="text-xs text-neutral-500">
            หากคุณต้องการความช่วยเหลือ ติดต่อเราผ่านช่องทาง LINE OA หรือ WeChat ได้ตลอดเวลาทำการ
          </p>
          <div className="grid grid-cols-2 gap-3 pt-2">
            <a
              href="https://line.me"
              target="_blank"
              rel="noreferrer"
              className="flex flex-col items-center justify-center p-3 border border-emerald-100 bg-emerald-50/50 hover:bg-emerald-50 rounded-xl transition duration-150 group"
            >
              <svg className="w-5 h-5 text-emerald-600 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <span className="text-xs font-bold text-emerald-800">LINE OA</span>
              <span className="text-[10px] text-emerald-600">@trustlab</span>
            </a>
            <a
              href="https://wechat.com"
              target="_blank"
              rel="noreferrer"
              className="flex flex-col items-center justify-center p-3 border border-sky-100 bg-sky-50/50 hover:bg-sky-50 rounded-xl transition duration-150 group"
            >
              <svg className="w-5 h-5 text-sky-600 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <span className="text-xs font-bold text-sky-800">WeChat Work</span>
              <span className="text-[10px] text-sky-600">TrustLab Support</span>
            </a>
          </div>
        </div>

      </div>

      {/* RIGHT COLUMN: Active Bookings & History */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white border border-neutral-200/80 rounded-2xl p-6 shadow-sm min-h-[400px] flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-neutral-900">
              ประวัติการจองและงานตรวจสินค้า
            </h2>
            <Link
              href="/booking"
              className="px-4 py-1.5 text-xs font-semibold border border-black rounded-full hover:bg-neutral-50 transition"
            >
              + จองคิวใหม่
            </Link>
          </div>

          {bookings.length === 0 ? (
            <div className="flex-grow flex flex-col items-center justify-center py-12 text-center">
              <svg className="w-12 h-12 text-neutral-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <p className="text-sm font-semibold text-neutral-800">
                คุณยังไม่มีประวัติการจองคิวในระบบ
              </p>
              <p className="text-xs text-neutral-500 mt-1 max-w-xs">
                สามารถจองคิวออนไลน์ล่วงหน้าเพื่อนัดวันเวลาตรวจสอบสินค้าแบรนด์เนมของคุณได้อย่างสะดวกรวดเร็ว
              </p>
              <Link
                href="/booking"
                className="mt-4 px-6 py-2.5 bg-black hover:bg-neutral-800 text-white rounded-xl text-xs font-semibold transition"
              >
                นัดหมายวันเวลาจองคิว
              </Link>
            </div>
          ) : (
            <div className="space-y-4 flex-grow overflow-y-auto max-h-[500px] pr-2">
              {bookings.map((booking: any) => {
                const getStatusBadge = (status: string) => {
                  switch (status) {
                    case 'completed':
                      return <span className="text-emerald-700">ตรวจเสร็จแล้ว</span>;
                    case 'confirmed':
                      return <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-full">ยืนยันคิวแล้ว</span>;
                    case 'cancelled':
                      return <span className="px-2 py-0.5 text-[10px] font-bold bg-red-50 text-red-600 border border-red-100 rounded-full">ยกเลิก</span>;
                    default:
                      return <span className="px-2 py-0.5 text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-100 rounded-full">รอยืนยัน</span>;
                  }
                };

                return (
                  <div 
                    key={booking.id || booking.booking_id} 
                    className="p-4 border border-neutral-200/80 rounded-xl hover:border-neutral-300 transition duration-150 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-neutral-800">
                          {booking.booking_id}
                        </span>
                        {getStatusBadge(booking.status)}
                      </div>
                      <p className="text-sm font-semibold text-neutral-900">
                        {booking.brand_name || 'ไม่ระบุแบรนด์'} - {booking.model || 'ไม่ระบุรุ่น'}
                      </p>
                      <p className="text-xs text-neutral-500">
                        บริการ: <span className="text-neutral-700 font-medium">{booking.service_name}</span> | สาขา: <span className="text-neutral-700 font-medium">{booking.branch_name}</span>
                      </p>
                    </div>

                    <div className="flex sm:flex-col items-start sm:items-end justify-between sm:justify-center border-t sm:border-t-0 pt-2 sm:pt-0 border-neutral-100 text-xs gap-2">
                      <div className="text-neutral-500 text-right">
                        {booking.inspection_result && <p className="mb-2 font-bold">ผลตรวจ: {booking.inspection_result === 'authentic' ? 'แท้' : booking.inspection_result === 'fake' ? 'ปลอม' : 'รอผล'}</p>}
                        <div>วันนัด: <span className="font-semibold text-neutral-950">{booking.booking_date}</span></div>
                        <div>เวลานัด: <span className="font-semibold text-neutral-950">{booking.time_slot || booking.booking_time} น.</span></div>
                      </div>
                      {booking.status !== 'cancelled' && booking.status !== 'completed' && (
                        <button
                          type="button"
                          onClick={() => handleCancelBooking(booking.id || booking.booking_id, booking.booking_id)}
                          className="px-2.5 py-1 text-[11px] font-semibold text-red-600 border border-red-200 hover:bg-red-50 rounded-lg transition"
                        >
                          ยกเลิกนัดหมาย
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* TOPUP MODAL SCREEN */}
      {isTopupOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl border border-neutral-100 flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-neutral-200 flex items-center justify-between">
              <h2 className="text-lg font-bold text-neutral-900">
                เติมเครดิตสะสมเข้ากระเป๋า
              </h2>
              <button
                onClick={() => setIsTopupOpen(false)}
                className="p-1 hover:bg-neutral-100 rounded-full transition"
              >
                <svg className="w-5 h-5 text-neutral-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto flex-grow space-y-6">
              {topupError && (
                <div className="bg-red-50 text-red-600 text-xs p-3.5 border border-red-100 rounded-xl text-center">
                  {topupError}
                </div>
              )}

              {/* STEP 1: Select Package & Method */}
              {topupStep === 1 && (
                <div className="space-y-6">
                  <div className="space-y-3">
                    <label className="block text-sm font-semibold">จำนวนเงินที่ต้องการเติม (บาท)
                      <input className="mt-2 w-full rounded-xl border p-3" type="number" min="100" step="0.01" value={topupAmount} onChange={e => setTopupAmount(e.target.value)} />
                    </label>
                    <div className="flex gap-2">{['1000', '3000', '10000'].map(value => <button type="button" key={value} className="rounded-lg border px-3 py-2 text-sm" onClick={() => setTopupAmount(value)}>{Number(value).toLocaleString()} บาท</button>)}</div>
                    <p className="text-xs text-neutral-500">เครดิตเพิ่มหลังผู้ดูแลตรวจสอบยอดและสลิป การเติมเงินไม่เปลี่ยนระดับสมาชิกอัตโนมัติ</p>
                  </div>

                  {/* Select Payment Method */}
                  <div>
                    <span className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-3">
                      ช่องทางชำระเงิน
                    </span>
                    <div className="grid grid-cols-2 gap-4">
                      <button
                        type="button"
                        onClick={() => setTopupMethod('promptpay')}
                        className={`p-4 rounded-xl border transition text-center flex flex-col items-center gap-1.5 ${
                          topupMethod === 'promptpay'
                            ? 'border-black bg-neutral-50 ring-1 ring-black'
                            : 'border-neutral-200 hover:border-neutral-300'
                        }`}
                      >
                        <span className="text-sm font-bold text-neutral-900">PromptPay QR</span>
                        <span className="text-[10px] text-neutral-500">สแกนชำระทันใจ + อัปสลิป</span>
                      </button>

                      <button
                        type="button"
                        disabled title="ยังไม่เปิดรับบัตรออนไลน์"
                        className={`p-4 rounded-xl border transition text-center flex flex-col items-center gap-1.5 ${
                          topupMethod === 'card'
                            ? 'border-black bg-neutral-50 ring-1 ring-black'
                            : 'border-neutral-200 hover:border-neutral-300'
                        }`}
                      >
                        <span className="text-sm font-bold text-neutral-900">บัตรเครดิต / เดบิต</span>
                        <span className="text-[10px] text-neutral-500">ยังไม่เปิดให้บริการ</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: Payment details screen */}
              {topupStep === 2 && (
                <div className="space-y-6">
                  {/* Summary amount */}
                  <div className="p-4 bg-neutral-50 rounded-xl border border-neutral-200 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-neutral-500 uppercase font-bold tracking-wider">ยอดเงินที่ทำรายการ</span>
                      <div className="text-sm font-bold text-neutral-900">เติมเงินสะสมในระบบ</div>
                    </div>
                    <div className="text-right">
                      <span className="text-lg font-extrabold text-neutral-950">฿{parseFloat(topupAmount).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
                    </div>
                  </div>

                  {/* PromptPay dynamic QR method */}
                  {topupMethod === 'promptpay' && (
                    <div className="flex flex-col items-center space-y-4">
                      <p className="text-xs text-neutral-500 text-center">
                        สแกน QR Code ด้านล่างเพื่อทำการโอนชำระเงิน แล้วอัปโหลดรูปภาพสลิปใบเสร็จรับเงิน
                      </p>
                      
                      <div className="p-3 bg-white border border-neutral-200 rounded-xl shadow-inner">
                        <img src="/QR.png" alt="PromptPay QR" className="w-56 h-56 object-contain" />
                      </div>

                      <div className="w-full space-y-2">
                        <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider">
                          อัปโหลดสลิปหลักฐานการโอนเงิน
                        </label>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileChange}
                          className="w-full text-xs text-neutral-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-neutral-900 file:text-white hover:file:bg-neutral-800 cursor-pointer"
                        />
                      </div>

                      {slipBase64 && (
                        <div className="w-full max-w-[120px] aspect-square border border-neutral-200 rounded-xl overflow-hidden shadow-inner">
                          <img src={slipBase64} alt="slip thumbnail" className="w-full h-full object-cover" />
                        </div>
                      )}
                    </div>
                  )}

                  {/* Credit Card inputs method */}
                  {topupMethod === 'card' && (
                    <div className="space-y-6">
                      
                      {/* Premium Interactive Live Card Preview */}
                      <div className="relative w-full max-w-[350px] mx-auto aspect-[1.586/1] bg-gradient-to-tr from-neutral-900 via-neutral-800 to-neutral-700 rounded-2xl p-5 text-white border border-neutral-700 shadow-xl overflow-hidden flex flex-col justify-between">
                        {/* Glow design details */}
                        <div className="absolute right-0 top-0 -mt-10 -mr-10 w-28 h-28 bg-white/10 rounded-full blur-xl pointer-events-none"></div>
                        <div className="absolute left-0 bottom-0 -mb-10 -ml-10 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl pointer-events-none"></div>

                        {/* Top row: Chip and Card Brand logo */}
                        <div className="flex items-center justify-between">
                          <div className="w-9 h-7 bg-gradient-to-r from-yellow-300 via-amber-400 to-amber-500 rounded-md border border-white/20 relative shadow-inner overflow-hidden">
                            <div className="absolute inset-0 grid grid-cols-3 gap-0.5 opacity-40">
                              <div className="border-r border-b border-black/50"></div>
                              <div className="border-r border-b border-black/50"></div>
                              <div className="border-b border-black/50"></div>
                              <div className="border-r border-black/50"></div>
                              <div className="border-r border-black/50"></div>
                              <div></div>
                            </div>
                          </div>
                          <div>
                            {renderCardBrandLogo(cardBrand)}
                          </div>
                        </div>

                        {/* Card Number display */}
                        <div className="my-2">
                          <div className="font-mono text-base md:text-lg tracking-widest text-center py-2 text-neutral-100 drop-shadow-md">
                            {ccNumber || '•••• •••• •••• ••••'}
                          </div>
                        </div>

                        {/* Bottom Row: Holder and Expiry */}
                        <div className="flex justify-between items-end">
                          <div>
                            <span className="text-[8px] uppercase tracking-wider text-neutral-400 block">ชื่อผู้ถือบัตร</span>
                            <span className="text-xs font-semibold tracking-wider font-mono truncate block max-w-[170px]">
                              {profile?.full_name || 'CARDHOLDER NAME'}
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="text-[8px] uppercase tracking-wider text-neutral-400 block">วันหมดอายุ</span>
                            <span className="text-xs font-semibold font-mono block">
                              {ccExpiry || 'MM/YY'}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Card input forms wrapper */}
                      <form onSubmit={handleCardCharge} className="space-y-4">
                        
                        {/* Secure header indicator */}
                        <div className="flex items-center justify-between border-b border-neutral-100 pb-2">
                          <div className="flex items-center gap-1.5 text-neutral-700">
                            <svg className="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                            </svg>
                            <span className="text-xs font-bold text-neutral-800">ข้อมูลบัตรเครดิตที่ปลอดภัย (SSL 256-bit)</span>
                          </div>
                        </div>

                        {/* Card Number Input with integrated dynamic brand logo on the right side */}
                        <div className="relative">
                          <label className="block text-xs font-bold text-neutral-700 mb-1">หมายเลขบัตรเครดิต</label>
                          <div className="relative rounded-xl border border-neutral-300 overflow-hidden focus-within:border-black transition">
                            <input
                              type="text"
                              value={ccNumber}
                              onChange={handleCcNumberChange}
                              className="w-full pl-3.5 pr-20 py-2.5 text-xs outline-none border-0"
                              placeholder="4111 1111 1111 1111"
                              required
                            />
                            <div className="absolute right-3.5 top-2 flex items-center h-full">
                              {renderCardBrandLogo(cardBrand)}
                            </div>
                          </div>
                        </div>

                        {/* Expiry and CVV row */}
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-bold text-neutral-700 mb-1">วันหมดอายุ (MM/YY)</label>
                            <input
                              type="text"
                              value={ccExpiry}
                              onChange={handleCcExpiryChange}
                              className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-xl text-xs outline-none focus:border-black"
                              placeholder="12/29"
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-neutral-700 mb-1">รหัสหลังบัตร (CVV)</label>
                            <input
                              type="password"
                              value={ccCvv}
                              onChange={handleCcCvvChange}
                              className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-xl text-xs outline-none focus:border-black"
                              placeholder="•••"
                              required
                            />
                          </div>
                        </div>

                        {/* Omise Test Cards Guide box */}
                        <div className="p-3.5 bg-neutral-50 rounded-xl border border-neutral-200 text-[11px] text-neutral-600 space-y-1 shadow-inner">
                          <div className="font-bold text-neutral-700">💡 ข้อมูลสำหรับบัตรเครดิตทดสอบ (Omise Test Cards):</div>
                          <div>• บัตรผ่านอนุมัติ: <span className="font-mono bg-white px-1 py-0.5 rounded border">4111 1111 1111 1111</span> หรือ <span className="font-mono bg-white px-1 py-0.5 rounded border">4771 1111 1111 1111</span></div>
                          <div>• บัตรจำลองปฏิเสธ: <span className="font-mono bg-white px-1 py-0.5 rounded border">4999 9999 9999 9999</span></div>
                        </div>
                      </form>
                    </div>
                  )}
                </div>
              )}

              {/* STEP 3: Success Screen */}
              {topupStep === 3 && topupSuccess && (
                <div className="py-10 flex flex-col items-center justify-center text-center space-y-3">
                  <div className="w-14 h-14 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center border border-emerald-100 shadow-inner">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-bold text-neutral-900">
                    รับสลิปเติมเครดิตแล้ว
                  </h3>
                  <p className="text-xs text-neutral-500 max-w-sm">
                    รอผู้ดูแลตรวจสอบสลิปและยอดเงิน เครดิตจะเพิ่มเมื่อได้รับการอนุมัติ
                  </p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-5 border-t border-neutral-200 bg-neutral-50 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsTopupOpen(false)}
                className="px-4 py-2 border border-neutral-300 hover:bg-neutral-100 rounded-xl text-xs font-semibold transition"
                disabled={topupLoading}
              >
                {topupStep === 3 ? 'ปิดหน้าต่าง' : 'ยกเลิก'}
              </button>

              {topupStep === 1 && (
                <button
                  type="button"
                  onClick={() => handleInitiateTopup(parseFloat(topupAmount))}
                  className="px-5 py-2 bg-black hover:bg-neutral-800 text-white rounded-xl text-xs font-semibold transition flex items-center gap-1.5"
                  disabled={topupLoading || !topupAmount}
                >
                  {topupLoading ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>กำลังส่งรายการ...</span>
                    </>
                  ) : (
                    'ดำเนินการต่อ'
                  )}
                </button>
              )}

              {topupStep === 2 && topupMethod === 'promptpay' && (
                <button
                  type="button"
                  onClick={handleSlipSubmit}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold transition flex items-center gap-1.5"
                  disabled={topupLoading || !slipBase64}
                >
                  {topupLoading ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>กำลังส่งสลิปตรวจ...</span>
                    </>
                  ) : (
                    'ยืนยันและเช็คสลิป'
                  )}
                </button>
              )}

              {topupStep === 2 && topupMethod === 'card' && (
                <button
                  type="button"
                  onClick={() => handleCardCharge()}
                  className="px-5 py-2 bg-black hover:bg-neutral-800 text-white rounded-xl text-xs font-semibold transition flex items-center gap-1.5"
                  disabled={topupLoading || !ccNumber || !ccExpiry || !ccCvv}
                >
                  {topupLoading ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>กำลังประมวลผลบัตร...</span>
                    </>
                  ) : (
                    'ชำระผ่านบัตร'
                  )}
                </button>
              )}
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
