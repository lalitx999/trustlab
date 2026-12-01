// app/(public)/member/profile/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function MemberDashboardProfile() {
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Profile Form state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [formLoading, setFormLoading] = useState(false);
  const [formSuccess, setFormSuccess] = useState('');
  const [formError, setFormError] = useState('');

  const fetchProfileData = async () => {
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
        setError(errData.error || 'เกิดข้อผิดพลาดในการโหลดข้อมูลโปรไฟล์');
        setLoading(false);
        return;
      }

      const resJson = await response.json();
      const cleanData = resJson.data || resJson;
      setData(cleanData);
      setFullName(cleanData.profile?.full_name || '');
      setEmail(cleanData.profile?.email || '');
    } catch (err) {
      console.error(err);
      setError('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์เพื่ออัปเดตประวัติสมาชิกได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, [router]);

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!fullName) {
      setFormError('กรุณากรอกชื่อ-นามสกุลจริง');
      return;
    }

    if (password && password !== confirmPassword) {
      setFormError('รหัสผ่านและการยืนยันรหัสผ่านไม่ตรงกัน');
      return;
    }

    setFormLoading(true);
    const token = localStorage.getItem('token');
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'}/customer/profile`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          full_name: fullName,
          email,
          ...(password ? { password } : {})
        }),
      });

       const result = await response.json();
       if (!response.ok) {
         setFormError(result.error || result.data?.error || 'เกิดข้อผิดพลาดในการบันทึกข้อมูล');
         return;
       }

      setFormSuccess('บันทึกข้อมูลโปรไฟล์ส่วนตัวเรียบร้อยแล้ว');
      setPassword('');
      setConfirmPassword('');
      
      // Update local storage user profile data
      const oldUserStr = localStorage.getItem('user');
      if (oldUserStr) {
        const oldUser = JSON.parse(oldUserStr);
        const newUser = { ...oldUser, full_name: fullName, email };
        localStorage.setItem('user', JSON.stringify(newUser));
        window.dispatchEvent(new Event('authChange'));
      }
    } catch (err) {
      console.error(err);
      setFormError('ไม่สามารถเชื่อมต่อฐานข้อมูลได้ในขณะนี้');
    } finally {
      setFormLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refresh');
    localStorage.removeItem('user');
    window.dispatchEvent(new Event('authChange'));
    router.push('/');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-black border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-500 text-xs">กำลังโหลดรายละเอียดบัตรสมาชิกและประวัติการทำรายการ...</p>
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
          onClick={fetchProfileData}
          className="px-5 py-2.5 bg-red-600 text-white rounded-xl text-xs font-semibold hover:bg-red-700 transition"
        >
          ลองใหม่อีกครั้ง
        </button>
      </div>
    );
  }

  const { profile: userProfile, wallet } = data || {};
  const level = wallet?.membership_level || 'General';

  // Get metallic gradient colors based on membership tier
  const getCardStyle = (tier: string) => {
    switch (tier.toLowerCase()) {
      case 'platinum':
        return 'bg-gradient-to-tr from-neutral-900 via-neutral-800 to-neutral-900 border-neutral-700 text-neutral-100';
      case 'gold':
        return 'bg-gradient-to-tr from-amber-600 via-amber-500 to-yellow-400 border-amber-400 text-neutral-950';
      case 'silver':
        return 'bg-gradient-to-tr from-neutral-400 via-neutral-300 to-neutral-200 border-neutral-300 text-neutral-900';
      case 'partner':
        return 'bg-gradient-to-tr from-neutral-900 via-neutral-800 to-neutral-900 border-yellow-600/30 text-yellow-500';
      case 'corporate':
        return 'bg-gradient-to-tr from-neutral-900 via-neutral-800 to-neutral-900 border-amber-500/30 text-amber-500';
      default:
        return 'bg-gradient-to-tr from-neutral-800 via-neutral-700 to-neutral-800 border-neutral-700 text-white';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* LEFT COLUMN: Premium Metallic Membership Card */}
      <div className="lg:col-span-1 space-y-6">
        <div className="flex flex-col items-center">
          
          {/* Metallic Card */}
          <div className={`relative w-full max-w-[340px] aspect-[1.586/1] rounded-2xl p-5 border shadow-lg overflow-hidden flex flex-col justify-between ${getCardStyle(level)}`}>
            {/* Glossy hologram line */}
            <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/5 to-white/10 pointer-events-none"></div>
            
            {/* Holographic glowing orb on top right */}
            <div className="absolute right-0 top-0 -mt-10 -mr-10 w-24 h-24 bg-white/10 rounded-full blur-xl"></div>

            {/* Logo and chip */}
            <div className="flex items-center justify-between">
              <span className="font-extrabold tracking-widest text-xs">TRUST LAB LUXURY</span>
              <div className="w-8 h-6 bg-gradient-to-r from-yellow-300 to-amber-400 rounded-md border border-white/20 relative shadow-inner overflow-hidden">
                <div className="absolute inset-0 grid grid-cols-3 gap-0.5 opacity-30">
                  <div className="border-r border-b border-black/50"></div>
                  <div className="border-r border-b border-black/50"></div>
                  <div className="border-b border-black/50"></div>
                  <div className="border-r border-black/50"></div>
                  <div className="border-r border-black/50"></div>
                  <div></div>
                </div>
              </div>
            </div>

            {/* Balance & level details */}
            <div className="my-3">
              <span className="text-[10px] uppercase tracking-wider opacity-60">ยอดเครดิตสะสม</span>
              <div className="text-xl md:text-2xl font-bold tracking-tight mt-0.5">
                ฿{parseFloat(wallet?.credit_balance || '0').toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            </div>

            {/* Holder details & phone number */}
            <div className="flex items-end justify-between">
              <div>
                <div className="text-[10px] uppercase tracking-widest opacity-60">ชื่อผู้ถือบัตร</div>
                <div className="text-sm font-semibold truncate max-w-[180px]">{fullName || userProfile?.full_name}</div>
              </div>
              <div className="text-right">
                <div className="text-[10px] uppercase tracking-widest opacity-60">ระดับคลาส</div>
                <div className="text-sm font-bold">{level} MEMBER</div>
              </div>
            </div>
          </div>
          
          <p className="text-xs text-neutral-500 text-center mt-3">
            แสดงบัตรสมาชิกจำลองทุกครั้งเมื่อเข้าใช้บริการจองคิวออนไลน์หรือหน้าสาขา
          </p>
        </div>
      </div>

      {/* RIGHT COLUMN: Profile Settings Form */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white border border-neutral-200/80 rounded-2xl p-6 md:p-8 shadow-sm">
          <h2 className="text-lg font-bold text-neutral-900 mb-6">
            ข้อมูลบัญชีและข้อมูลส่วนบุคคล
          </h2>

          {formError && (
            <div className="bg-red-50 text-red-600 text-sm p-3.5 rounded-xl border border-red-100 mb-6 text-center">
              {formError}
            </div>
          )}

          {formSuccess && (
            <div className="bg-emerald-50 text-emerald-700 text-sm p-3.5 rounded-xl border border-emerald-100 mb-6 text-center">
              {formSuccess}
            </div>
          )}

          <form onSubmit={handleProfileUpdate} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                  ชื่อผู้ใช้งาน (ไม่สามารถเปลี่ยนได้)
                </label>
                <input
                  type="text"
                  value={userProfile?.username || ''}
                  className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 bg-neutral-50 text-neutral-500 cursor-not-allowed text-sm outline-none"
                  disabled
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                  เบอร์โทรศัพท์ (ไม่สามารถเปลี่ยนได้)
                </label>
                <input
                  type="text"
                  value={userProfile?.phone || ''}
                  className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 bg-neutral-50 text-neutral-500 cursor-not-allowed text-sm outline-none"
                  disabled
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                  ชื่อ-นามสกุลจริง
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 focus:border-black focus:ring-1 focus:ring-black outline-none transition text-sm"
                  placeholder="กรอกชื่อและนามสกุลจริงของคุณ"
                  disabled={formLoading}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                  ที่อยู่อีเมล
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 focus:border-black focus:ring-1 focus:ring-black outline-none transition text-sm"
                  placeholder="name@example.com"
                  disabled={formLoading}
                />
              </div>
            </div>

            <hr className="border-neutral-100" />

            <div>
              <h3 className="text-sm font-bold text-neutral-900 mb-4">
                เปลี่ยนรหัสผ่านความปลอดภัย (กรอกเฉพาะเมื่อต้องการเปลี่ยน)
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                    รหัสผ่านใหม่
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 focus:border-black focus:ring-1 focus:ring-black outline-none transition text-sm"
                    placeholder="กรอกรหัสผ่านใหม่"
                    disabled={formLoading}
                    minLength={6}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                    ยืนยันรหัสผ่านใหม่
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 focus:border-black focus:ring-1 focus:ring-black outline-none transition text-sm"
                    placeholder="กรอกยืนยันรหัสผ่านใหม่"
                    disabled={formLoading}
                    minLength={6}
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-neutral-100">
              <div className="text-[11px] text-neutral-400">
                ระบบสมาชิกความปลอดภัย · TrustLab Version 1.0
              </div>
              
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-5 py-2.5 text-xs font-bold text-red-600 hover:text-red-700 transition"
                >
                  ออกจากระบบ
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-black hover:bg-neutral-800 text-white rounded-xl text-xs font-semibold transition flex items-center gap-2"
                  disabled={formLoading}
                >
                  {formLoading ? 'กำลังบันทึก...' : 'บันทึกข้อมูล'}
                </button>
              </div>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
}
