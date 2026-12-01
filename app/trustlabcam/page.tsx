// app/trustlabcam/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useCamToast } from './CamToastContext';
import { Shield, Lock, User, Loader2, ArrowRight } from 'lucide-react';

export default function TrustLabCamLoginPage() {
  const router = useRouter();
  const { showToast } = useCamToast();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      router.push('/trustlabcam/jobs');
    }
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      showToast('กรุณากรอกข้อมูลให้ครบถ้วน', 'error');
      return;
    }
    setLoading(true);

    try {
      const res = await api.post('auth/login', {
        username: username.trim(),
        password: password.trim()
      });

      if (res.data && res.data.token) {
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        showToast('เข้าสู่ระบบสำเร็จ', 'success');
        router.push('/trustlabcam/jobs');
      } else {
        showToast('ไม่ได้รับข้อมูลรับรองความถูกต้อง', 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-center px-6 py-12 relative overflow-hidden bg-white">
      {/* Decorative top blur - softer */}
      <div className="absolute top-[-100px] left-1/2 transform -translate-x-1/2 w-72 h-72 bg-blue-50 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="space-y-8 relative z-10">
        {/* Branding header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 border border-blue-100">
            <Shield className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-gray-900">
              TrustLab <span className="text-blue-600 font-semibold">Cam</span>
            </h1>
            <p className="text-xs text-gray-400 font-medium tracking-wide mt-1">
              ระบบกล้องตรวจสอบหน้าร้าน
            </p>
          </div>
        </div>

        {/* Login form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-600 block">รหัสพนักงาน</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                <User className="w-4 h-4" />
              </span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="กรอกรหัสพนักงาน"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl h-12 pl-10 pr-4 text-sm text-gray-800 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all placeholder-gray-400"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-600 block">รหัสผ่าน</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="กรอกรหัสผ่าน"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl h-12 pl-10 pr-4 text-sm text-gray-800 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all placeholder-gray-400"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white h-12 rounded-xl font-medium text-sm tracking-wide transition-all active:scale-[0.98] flex items-center justify-center gap-2 mt-6"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>กำลังเข้าสู่ระบบ...</span>
              </>
            ) : (
              <>
                <span>เข้าสู่ระบบ</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <p className="text-center text-[10px] text-gray-300 font-medium tracking-wide">
          TrustLab Laboratory System v1.0
        </p>
      </div>
    </div>
  );
}