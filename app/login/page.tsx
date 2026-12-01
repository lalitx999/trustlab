// app/login/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // If token exists, redirect based on role
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    if (token) {
      if (userStr) {
        try {
          const user = JSON.parse(userStr);
          if (user.role === 'expert') {
            router.push('/authenzs/expert/jobs');
            return;
          }
        } catch (e) {}
      }
      router.push('/authenzs/administator/walk-in');
    }
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('auth/login', { username, password });
      
      if (response.data && response.data.token) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        
        if (response.data.user && response.data.user.role === 'expert') {
          router.push('/authenzs/expert/jobs');
        } else {
          router.push('/authenzs/administator/walk-in');
        }
      } else {
        throw new Error('Invalid response payload');
      }
    } catch (err: any) {
      setError(err.message || 'รหัสผ่านหรือชื่อผู้ใช้ไม่ถูกต้อง');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center font-sans antialiased p-6 relative overflow-hidden select-none">
      
      {/* Decorative Golden Blur Background Effect */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-[120px] pointer-events-none animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-yellow-600/5 rounded-full blur-[150px] pointer-events-none"></div>

      <div className="w-full max-w-md bg-neutral-950 border border-neutral-900 rounded-3xl p-8 md:p-10 space-y-8 shadow-2xl relative z-10">
        
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-block text-2xl font-black tracking-tight text-white uppercase">
            TRUST LAB <span className="text-xs bg-neutral-900 border border-neutral-800 text-amber-500 px-2.5 py-1 rounded-full font-bold ml-1 tracking-widest">THAILAND</span>
          </div>
          <p className="text-[10px] text-neutral-500 font-light tracking-widest uppercase">
            Professional Authentication Back-office
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-5">
          {error && (
            <div className="bg-red-950/40 border border-red-900 text-red-400 text-xs px-4 py-3 rounded-xl font-medium">
              ⚠ {error}
            </div>
          )}

          <div className="space-y-1">
            <label className="text-[9px] font-bold text-neutral-400 uppercase block tracking-wider">ชื่อผู้ใช้ (Username)</label>
            <input
              type="text"
              required
              disabled={loading}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-neutral-900/50 border border-neutral-800 focus:border-amber-500/50 rounded-xl h-12 px-4 text-xs text-white placeholder-neutral-600 focus:outline-none transition-colors"
              placeholder="ป้อนชื่อผู้ใช้"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[9px] font-bold text-neutral-400 uppercase block tracking-wider">รหัสผ่าน (Password)</label>
            <input
              type="password"
              required
              disabled={loading}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-neutral-900/50 border border-neutral-800 focus:border-amber-500/50 rounded-xl h-12 px-4 text-xs text-white placeholder-neutral-600 focus:outline-none transition-colors"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-white hover:bg-neutral-200 text-black py-3.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors shadow-lg shadow-white/5 flex items-center justify-center gap-2"
          >
            {loading ? (
              <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin"></span>
            ) : (
              'เข้าสู่ระบบหลังบ้าน'
            )}
          </button>
          
          <div className="relative flex items-center justify-center my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-neutral-900"></div>
            </div>
            <span className="relative px-3 text-[9px] font-bold text-neutral-500 uppercase tracking-widest bg-neutral-950">หรือเข้าสู่ระบบด้วย</span>
          </div>

          <button
            type="button"
            onClick={() => {
              const clientId = '2006394541';
              const redirectUri = encodeURIComponent(window.location.origin + '/login/line-callback');
              const state = Math.random().toString(36).substring(7);
              window.location.href = `https://access.line.me/oauth2/v2.1/authorize?response_type=code&client_id=${clientId}&redirect_uri=${redirectUri}&state=${state}&scope=profile%20openid`;
            }}
            className="w-full bg-[#06C755] hover:bg-[#05B34C] text-white py-3.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-lg flex items-center justify-center gap-2.5"
          >
            <svg className="w-4 h-4 fill-current text-white" viewBox="0 0 24 24">
              <path d="M24 10.304c0-5.369-5.383-9.738-12-9.738-6.616 0-12 4.369-12 9.738 0 4.814 4.269 8.846 10.036 9.564.39.084.922.258 1.057.592.12.303.079.778.039 1.084l-.171 1.027c-.053.303-.252 1.185 1.085.645 1.336-.54 7.21-4.246 9.837-7.27 1.83-2.029 2.153-3.774 2.153-5.246zm-15.148 4.262h-1.637c-.328 0-.594-.265-.594-.594v-4.992c0-.328.266-.594.594-.594h1.637c.328 0 .594.266.594.594v4.992c0 .329-.266.594-.594.594zm3.921 0h-1.637c-.329 0-.595-.265-.595-.594V9.574c0-.328.266-.594.595-.594h.445c.329 0 .595.266.595.594v3.953h1.002c.329 0 .595.266.595.594v.109c0 .329-.266.594-.595.594zm3.328 0h-1.442c-.329 0-.595-.265-.595-.594V9.574c0-.328.266-.594.595-.594h.446c.329 0 .594.266.594.594v.313l1.833-3.667c.108-.216.326-.34.558-.34h.619c.475 0 .762.512.527.925l-1.479 2.593 1.637 2.766c.229.387-.05.88-.499.88h-.651c-.22 0-.422-.112-.538-.299l-1.442-2.316-.208.368v1.663c0 .329-.266.594-.595.594zm4.496-2.585h-1.229V9.574c0-.328.266-.594.594-.594h1.229c.328 0 .594.266.594.594v.109c0 .329-.266.594-.594.594h-.635v1.077h.635c.328 0 .594.266.594.594v.109c0 .329-.266.594-.594.594h-.635v1.111h.635c.328 0 .594.266.594.594v.109c0 .328-.266.594-.594.594h-1.229c-.328 0-.594-.265-.594-.594v-3.722c0-.329.266-.594.594-.594h1.229c.328 0 .594.266.594.594v.109c0 .329-.266.594-.594.594z" />
            </svg>
            <span>เข้าสู่ระบบด้วย LINE</span>
          </button>
        </form>

        {/* Footer */}
        <div className="text-center pt-2">
          <p className="text-[9px] text-neutral-600 font-light tracking-wide">
            TRUST LAB LABORATORY SYSTEM v1.0 (XAMPP MYSQL LIVE)
          </p>
        </div>

      </div>
    </div>
  );
}
