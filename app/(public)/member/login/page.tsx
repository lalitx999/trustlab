// app/(public)/member/login/page.tsx
'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function MemberLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!username || !password) {
      setError('กรุณากรอกชื่อผู้ใช้และรหัสผ่าน');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      const result = await response.json();
      if (!response.ok) {
        setError(result.error || 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');
        setLoading(false);
        return;
      }

      // Save tokens
      const { token, refresh, user } = result.data || {};
      if (token && user) {
        localStorage.setItem('token', token);
        localStorage.setItem('refresh', refresh || '');
        localStorage.setItem('user', JSON.stringify(user));
        
        // Dispatch custom event to notify Header of authentication state change
        window.dispatchEvent(new Event('authChange'));
        
        // Redirect based on role
        if (user.role === 'customer') {
          router.push('/member');
        } else {
          router.push('/authenzs/administator');
        }
      } else {
        setError('เกิดข้อผิดพลาดในการดึงข้อมูลบัญชีผู้ใช้');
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
          เข้าสู่ระบบสมาชิก
        </h2>
        <p className="text-sm text-neutral-500 mt-1">
          กรอกชื่อผู้ใช้งานและรหัสผ่านเพื่อเข้าสู่ Dashboard
        </p>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 text-sm p-3.5 rounded-xl border border-red-100 mb-6 text-center">
          {error}
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-1.5">
            ชื่อผู้ใช้งาน หรือเบอร์โทรศัพท์
          </label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 focus:border-black focus:ring-1 focus:ring-black outline-none transition duration-150 text-sm"
            placeholder="กรอกชื่อผู้ใช้งานหรือเบอร์โทร"
            disabled={loading}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-1.5">
            รหัสผ่าน
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 focus:border-black focus:ring-1 focus:ring-black outline-none transition duration-150 text-sm"
            placeholder="กรอกรหัสผ่าน"
            disabled={loading}
          />
        </div>

        <button
          type="submit"
          className="w-full py-3 bg-black hover:bg-neutral-800 text-white rounded-xl font-medium transition duration-150 mt-2 text-sm flex items-center justify-center gap-2"
          disabled={loading}
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>กำลังตรวจสอบข้อมูล...</span>
            </>
          ) : (
            'เข้าสู่ระบบ'
          )}
        </button>
      </form>

      <div className="mt-6 pt-6 border-t border-neutral-100 text-center text-sm">
        <span className="text-neutral-500">ยังไม่เป็นสมาชิกกับเรา? </span>
        <Link
          href="/member/register"
          className="font-semibold text-black hover:underline"
        >
          สมัครสมาชิกที่นี่
        </Link>
      </div>
    </div>
  );
}
