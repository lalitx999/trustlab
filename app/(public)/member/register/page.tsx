// app/(public)/member/register/page.tsx
'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function MemberRegisterPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username || !fullName || !phoneNumber || !password) {
      setError('กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'}/auth/customer/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username,
          full_name: fullName,
          phone_number: phoneNumber,
          email,
          password,
        }),
      });

      const result = await response.json();
      if (!response.ok) {
        setError(result.error || 'เกิดข้อผิดพลาดในการลงทะเบียนสมาชิก');
        setLoading(false);
        return;
      }

      setSuccess(true);
      // Auto login
      const { token, user } = result || {};
      if (token && user) {
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        
        // Notify header
        window.dispatchEvent(new Event('authChange'));
        
        setTimeout(() => {
          router.push('/member');
        }, 1500);
      } else {
        router.push('/member/login');
      }
    } catch (err) {
      console.error(err);
      setError('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ในขณะนี้');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-white border border-neutral-200/80 rounded-2xl p-6 md:p-8 shadow-sm">
      <div className="flex flex-col items-center mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-neutral-900">
          สมัครสมาชิกใหม่
        </h2>
        <p className="text-sm text-neutral-500 mt-1">
          เข้าร่วมเป็นครอบครัวเดียวกับ TrustLab Luxury Hub
        </p>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 text-sm p-3.5 rounded-xl border border-red-100 mb-6 text-center">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-emerald-50 text-emerald-700 text-sm p-4 rounded-xl border border-emerald-100 mb-6 text-center">
          สมัครสมาชิกสำเร็จ! กำลังนำคุณเข้าสู่ Dashboard...
        </div>
      )}

      <form onSubmit={handleRegister} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-1.5">
            ชื่อผู้ใช้งาน <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 focus:border-black focus:ring-1 focus:ring-black outline-none transition duration-150 text-sm"
            placeholder="กรอกชื่อผู้ใช้งานภาษาอังกฤษ"
            disabled={loading || success}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-1.5">
            ชื่อ-นามสกุลจริง <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 focus:border-black focus:ring-1 focus:ring-black outline-none transition duration-150 text-sm"
            placeholder="กรอกชื่อจริงของคุณ"
            disabled={loading || success}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-1.5">
            เบอร์โทรศัพท์ <span className="text-red-500">*</span>
          </label>
          <input
            type="tel"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 focus:border-black focus:ring-1 focus:ring-black outline-none transition duration-150 text-sm"
            placeholder="กรอกเบอร์โทรศัพท์มือถือ"
            disabled={loading || success}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-1.5">
            อีเมล (ไม่บังคับ)
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 focus:border-black focus:ring-1 focus:ring-black outline-none transition duration-150 text-sm"
            placeholder="example@email.com"
            disabled={loading || success}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-1.5">
            รหัสผ่าน <span className="text-red-500">*</span>
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 focus:border-black focus:ring-1 focus:ring-black outline-none transition duration-150 text-sm"
            placeholder="กรอกรหัสผ่าน (อย่างน้อย 6 ตัวอักษร)"
            disabled={loading || success}
            required
            minLength={6}
          />
        </div>

        <button
          type="submit"
          className="w-full py-3 bg-black hover:bg-neutral-800 text-white rounded-xl font-medium transition duration-150 mt-2 text-sm flex items-center justify-center gap-2"
          disabled={loading || success}
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>กำลังลงทะเบียนสมาชิก...</span>
            </>
          ) : (
            'สมัครสมาชิก'
          )}
        </button>
      </form>

      <div className="mt-6 pt-6 border-t border-neutral-100 text-center text-sm">
        <span className="text-neutral-500">เป็นสมาชิกกับเราอยู่แล้ว? </span>
        <Link
          href="/member/login"
          className="font-semibold text-black hover:underline"
        >
          เข้าสู่ระบบที่นี่
        </Link>
      </div>
    </div>
  );
}
