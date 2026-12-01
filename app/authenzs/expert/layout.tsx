// app/authenzs/expert/layout.tsx
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

export default function ExpertLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<any | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        setUser(JSON.parse(userStr));
      } catch (e) {}
    }
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-neutral-100/60 text-neutral-900 font-sans antialiased flex flex-col selection:bg-black selection:text-white">
      
      {/* Expert Portal Navigation Header (Light Theme) */}
      <header className="bg-white border-b border-neutral-200/80 sticky top-0 z-40 shadow-xs px-6 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 select-none">
          
          {/* Brand Logo & Portal Tag */}
          <div className="flex items-center gap-3">
            <Link href="/authenzs/expert/jobs" className="flex items-center gap-2">
              <span className="text-lg font-black tracking-tight text-neutral-950 uppercase">TRUST LAB</span>
              <span className="bg-black text-white text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                EXPERT SPECIALIST PORTAL
              </span>
            </Link>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-2">
            <Link
              href="/authenzs/expert/jobs"
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                pathname.includes('/expert/jobs')
                  ? 'bg-neutral-900 text-white shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
              }`}
            >
              รายการงานตรวจวิเคราะห์ (Inspection Queue)
            </Link>
          </nav>

          {/* Expert User Profile & Logout */}
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <div className="text-xs font-black text-neutral-950">{user?.full_name || user?.username || 'ผู้เชี่ยวชาญ'}</div>
              <div className="text-[10px] text-neutral-400 font-mono uppercase">{user?.role === 'expert' ? 'Senior Authentication Inspector' : user?.role || 'Staff'}</div>
            </div>
            <button
              onClick={handleLogout}
              className="bg-neutral-100 hover:bg-red-50 hover:text-red-600 text-neutral-700 border border-neutral-200 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors"
            >
              ออกจากระบบ
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {children}
      </main>

      {/* Expert Footer */}
      <footer className="border-t border-neutral-200/80 py-4 text-center text-[10px] text-neutral-400 font-mono bg-white">
        TRUST LAB LABORATORY SYSTEM — EXPERT WORKBENCH v1.0 (SECURE RESTRICTED ACCESS)
      </footer>
    </div>
  );
}
