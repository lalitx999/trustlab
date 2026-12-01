// app/(public)/member/layout.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/public/Header';
import Footer from '@/components/public/Footer';

export default function MemberPortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    // 1. Skip auth checks for login and register pages
    if (pathname.includes('/member/login') || pathname.includes('/member/register')) {
      setLoading(false);
      return;
    }

    // 2. Check token authentication
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');

    if (!token || !userStr) {
      router.push('/member/login');
      return;
    }

    try {
      const parsedUser = JSON.parse(userStr);
      setUser(parsedUser);
    } catch (e) {
      router.push('/member/login');
      return;
    }

    setLoading(false);
  }, [pathname, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col justify-between bg-neutral-50">
        <Header />
        <div className="flex-grow flex items-center justify-center py-20">
          <div className="flex flex-col items-center gap-4">
            <div className="w-10 h-10 border-4 border-black border-t-transparent rounded-full animate-spin"></div>
            <p className="text-gray-500 text-sm">กำลังโหลดข้อมูลบัญชีผู้ใช้...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // If we are on login/register, don't show the dashboard shell/subnav
  const isAuthPage = pathname.includes('/member/login') || pathname.includes('/member/register');

  return (
    <div className="min-h-screen flex flex-col bg-neutral-50 text-black">
      <Header />
      
      {isAuthPage ? (
        <div className="flex-grow flex items-center justify-center py-10 md:py-16">
          {children}
        </div>
      ) : (
        <div className="flex-grow container-custom py-8 md:py-12">
          {/* Dashboard Header Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-6 border-b border-neutral-200">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-neutral-900">
                ยินดีต้อนรับ, {user?.full_name || 'ลูกค้าทั่วไป'}
              </h1>
              <p className="text-sm text-neutral-500 mt-1">
                การจัดการเครดิตสะสม ประวัติการตรวจสินค้า และประวัติการจองคิวของคุณ
              </p>
            </div>
            
            {/* Dashboard Submenu navigation */}
            <div className="flex items-center gap-2 bg-neutral-100 p-1 rounded-xl w-fit self-start md:self-auto">
              <Link
                href="/member"
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  pathname === '/member'
                    ? 'bg-white text-black shadow-sm'
                    : 'text-neutral-600 hover:text-black'
                }`}
              >
                ภาพรวม
              </Link>
              <Link
                href="/member/profile"
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  pathname === '/member/profile'
                    ? 'bg-white text-black shadow-sm'
                    : 'text-neutral-600 hover:text-black'
                }`}
              >
                โปรไฟล์สมาชิก
              </Link>
            </div>
          </div>

          {/* Page Content area */}
          <div className="animate-fade-in">
            {children}
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
