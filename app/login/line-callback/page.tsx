// app/login/line-callback/page.tsx
'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';

function LineCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const code = searchParams.get('code');
    if (!code) {
      setError('ไม่พบ Authorization Code จาก LINE');
      setLoading(false);
      return;
    }

    const exchangeCode = async () => {
      try {
        const redirectUri = window.location.origin + '/login/line-callback';
        const res = await api.post('auth/line-login', { code, redirect_uri: redirectUri });
        
        const data = res.data || res;
        if (data.token) {
          localStorage.setItem('token', data.token);
          localStorage.setItem('user', JSON.stringify(data.user));
          router.push('/authenzs/administator/walk-in');
        } else {
          throw new Error('ไม่ได้รับข้อมูลสิทธิ์การเข้าสู่ระบบ');
        }
      } catch (err: any) {
        setError(err.message || 'การเข้าสู่ระบบผ่าน LINE ล้มเหลว');
      } finally {
        setLoading(false);
      }
    };

    exchangeCode();
  }, [router, searchParams]);

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center font-sans antialiased p-6">
      <div className="w-full max-w-sm bg-neutral-950 border border-neutral-900 rounded-3xl p-8 text-center space-y-6 shadow-2xl">
        <div className="inline-block text-xl font-black tracking-tight text-white uppercase">
          TRUST LAB <span className="text-xs bg-neutral-900 border border-neutral-800 text-amber-500 px-2.5 py-1 rounded-full font-bold ml-1">THAILAND</span>
        </div>

        {loading ? (
          <div className="space-y-4 py-6">
            <span className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin inline-block"></span>
            <p className="text-xs text-neutral-400 font-light">กำลังเชื่อมโยงบัญชี LINE ของคุณ...</p>
          </div>
        ) : error ? (
          <div className="space-y-5 py-2">
            <div className="bg-red-950/40 border border-red-900 text-red-400 text-xs px-4 py-3 rounded-xl font-medium">
              ⚠️ {error}
            </div>
            <button
              onClick={() => router.push('/login')}
              className="w-full bg-white hover:bg-neutral-200 text-black py-2.5 rounded-xl text-xs font-bold uppercase transition-colors"
            >
              กลับหน้าเข้าสู่ระบบ
            </button>
          </div>
        ) : (
          <p className="text-xs text-emerald-400">เข้าสู่ระบบสำเร็จ! กำลังนำทาง...</p>
        )}
      </div>
    </div>
  );
}

export default function LineCallbackPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-6">
        <span className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin inline-block"></span>
      </div>
    }>
      <LineCallbackContent />
    </Suspense>
  );
}
