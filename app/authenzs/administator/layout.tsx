// app/authenzs/administator/layout.tsx
'use client';

import React, { useState, useEffect, createContext, useContext } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { 
  LayoutDashboard, UserPlus, Calendar, ListTodo, Hourglass, Truck,
  Activity, CheckCircle2, Award, QrCode, Users, CreditCard,
  FileText, BarChart3, UserCheck, BadgeDollarSign, Settings,
  Bell, LogOut, ShieldCheck, Loader2, X, AlertTriangle, Info, Mail, Tag
} from 'lucide-react';

interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

const ToastContext = createContext<{
  showToast: (message: string, type?: 'success' | 'error' | 'info' | 'warning') => void;
}>({
  showToast: () => {}
});

export function useToast() {
  return useContext(ToastContext);
}

const menuItems = [
  {
    category: 'MAIN MENU',
    items: [
      { label: 'Dashboard', href: '/authenzs/administator/dashboard', icon: LayoutDashboard },
      { label: 'Walk-in (New Sale)', href: '/authenzs/administator/walk-in', icon: UserPlus },
      { label: 'Booking', href: '/authenzs/administator/booking', icon: Calendar },
      { label: 'Job List', href: '/authenzs/administator/jobs', icon: ListTodo },
      { label: 'Queue Management', href: '/authenzs/administator/queue', icon: Hourglass },
      { label: 'Operations & Delivery', href: '/authenzs/administator/operations', icon: Truck },
    ],
  },
  {
    category: 'AUTHENTICATION',
    items: [
      { label: 'In Progress', href: '/authenzs/administator/auth/progress', icon: Activity },
      { label: 'Completed', href: '/authenzs/administator/auth/completed', icon: CheckCircle2 },
      { label: 'Certificate', href: '/authenzs/administator/auth/certificates', icon: Award },
      { label: 'QR Verification', href: '/authenzs/administator/auth/qr', icon: QrCode },
    ],
  },
  {
    category: 'CUSTOMER',
    items: [
      { label: 'Customers', href: '/authenzs/administator/customers', icon: Users },
      { label: 'Membership', href: '/authenzs/administator/membership', icon: CreditCard },
      { label: 'Partners & Contacts', href: '/authenzs/administator/contacts', icon: Mail },
    ],
  },
  {
    category: 'REPORT',
    items: [
      { label: 'Reports', href: '/authenzs/administator/reports', icon: FileText },
      { label: 'Analytics', href: '/authenzs/administator/analytics', icon: BarChart3 },
    ],
  },
  {
    category: 'SETTING',
    items: [
      { label: 'Users', href: '/authenzs/administator/settings/users', icon: UserCheck },
      { label: 'Services & Pricing', href: '/authenzs/administator/settings/pricing', icon: BadgeDollarSign },
      { label: 'Promo Codes', href: '/authenzs/administator/settings/promo-codes', icon: Tag },
      { label: 'System Settings', href: '/authenzs/administator/settings/system', icon: Settings },
    ],
  },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');

    if (!token) {
      router.push('/login');
    } else {
      if (userStr) {
        try {
          const profile = JSON.parse(userStr);
          if (!['admin', 'manager', 'front', 'expert'].includes(profile.role)) { router.replace('/member'); return; }
          setUser(profile);
        } catch (e) {
          // ignore
        }
      }
      setLoading(false);
    }
  }, [router]);

  const handleSignOut = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  const showToast = (message: string, type: 'success' | 'error' | 'info' | 'warning' = 'success') => {
    const id = Date.now() * 1000 + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50 text-neutral-800 flex items-center justify-center font-sans antialiased">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-black animate-spin" />
          <span className="text-xs text-neutral-450 font-black tracking-widest uppercase">กำลังโหลดข้อมูลแผงควบคุม...</span>
        </div>
      </div>
    );
  }

  const getInitials = () => {
    if (!user || !user.full_name) return 'AD';
    const parts = user.full_name.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return user.full_name.slice(0, 2).toUpperCase();
  };

  const renderSidebarContent = () => (
    <div className="space-y-8 flex flex-col h-full justify-between">
      <div className="space-y-8">
        {/* Logo */}
        <div className="flex items-center gap-2 border-b border-neutral-100 pb-5">
          <span className="text-lg font-black tracking-tight text-neutral-900">TRUST LAB</span>
          <span className="text-[10px] bg-neutral-100 border border-neutral-200 text-neutral-850 px-2 py-0.5 rounded font-black tracking-wider flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-neutral-700" />
            <span>OFFICIAL</span>
          </span>
        </div>

        {/* User Profile Info */}
        <div className="flex items-center gap-3 bg-neutral-50 p-3.5 rounded-2xl border border-neutral-200/60">
          <div className="w-10 h-10 rounded-full bg-black flex items-center justify-center font-bold text-sm text-white">
            {getInitials()}
          </div>
          <div>
            <h4 className="text-xs font-black text-neutral-900 line-clamp-1">{user?.full_name || 'ระบบ Admin'}</h4>
            <p className="text-[9px] text-neutral-500 font-bold tracking-wider uppercase mt-0.5">{user?.role || 'Admin'}</p>
          </div>
        </div>

        {/* Sidebar Menu Sections */}
        <nav className="space-y-6 overflow-y-auto max-h-[calc(100vh-280px)] pr-1 custom-scrollbar">
          {menuItems.map((section) => (
            <div key={section.category} className="space-y-2">
              <h5 className="text-[9px] font-bold tracking-widest text-neutral-400 uppercase select-none">
                {section.category}
              </h5>
              <ul className="space-y-1">
                {section.items.map((item) => {
                  const isActive = pathname === item.href;
                  const Icon = item.icon;
                  return (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        onClick={() => setIsMobileOpen(false)}
                        className={`flex items-center gap-3 px-3 py-2.5 text-xs rounded-xl font-bold transition-all ${
                          isActive
                            ? 'bg-black text-white shadow-sm border-l-4 border-neutral-800'
                            : 'text-neutral-500 hover:text-black hover:bg-neutral-100'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="pt-4 border-t border-neutral-100 text-center select-none">
        <p className="text-[8px] text-neutral-400 font-bold tracking-wide uppercase">
          SECURE SHIELDED ZONE
        </p>
      </div>
    </div>
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      <div className="flex min-h-screen bg-[#F8F9FA] text-neutral-900 font-sans antialiased relative">
        
        {/* Style block for toast slide animations */}
        <style>{`
          @keyframes slideIn {
            from { transform: translateX(120%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
          }
          .animate-slide-in {
            animation: slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          }
        `}</style>

        {/* Global Toast Container */}
        <div className="fixed top-6 right-6 z-[99999] flex flex-col gap-3 pointer-events-none select-none max-w-sm w-full">
          {toasts.map((t) => {
            let bg = 'bg-white text-neutral-900 border-neutral-200';
            let icon = <Info className="w-4.5 h-4.5 text-blue-500 shrink-0" />;
            
            if (t.type === 'success') {
              bg = 'bg-emerald-50 border-emerald-250 text-emerald-800';
              icon = <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600 shrink-0" />;
            } else if (t.type === 'error') {
              bg = 'bg-red-50 border-red-250 text-red-800';
              icon = <AlertTriangle className="w-4.5 h-4.5 text-red-600 shrink-0" />;
            } else if (t.type === 'warning') {
              bg = 'bg-amber-50 border-amber-250 text-amber-800';
              icon = <AlertTriangle className="w-4.5 h-4.5 text-amber-600 shrink-0" />;
            }

            return (
              <div
                key={t.id}
                className={`p-4 rounded-2xl border flex items-center gap-3 shadow-lg pointer-events-auto animate-slide-in ${bg}`}
              >
                {icon}
                <span className="text-xs font-black tracking-wide leading-snug">{t.message}</span>
              </div>
            );
          })}
        </div>

        {/* Desktop Sidebar (Left) */}
        <aside className="w-64 bg-white shrink-0 hidden lg:flex flex-col p-6 border-r border-neutral-200 select-none">
          {renderSidebarContent()}
        </aside>

        {/* Responsive Hamburger Mobile Drawer Overlay & Container */}
        {isMobileOpen && (
          <>
            <div
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden transition-opacity"
              onClick={() => setIsMobileOpen(false)}
            ></div>
            
            <aside className="fixed inset-y-0 left-0 w-64 bg-white p-6 border-r border-neutral-200 z-50 lg:hidden transform transition-transform duration-300 translate-x-0 shadow-2xl">
              <button
                onClick={() => setIsMobileOpen(false)}
                className="absolute top-4 right-4 w-6 h-6 flex items-center justify-center text-neutral-400 hover:text-black border border-neutral-200 rounded-lg text-xs"
              >
                <X className="w-3.5 h-3.5" />
              </button>
              <div className="h-full pt-4">
                {renderSidebarContent()}
              </div>
            </aside>
          </>
        )}

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0">
          
          {/* Top Header Bar */}
          <header className="h-16 md:h-20 bg-white border-b border-neutral-200/80 flex items-center justify-between px-6 md:px-8 select-none">
            <div className="flex items-center gap-4">
              
              <button
                onClick={() => setIsMobileOpen(prev => !prev)}
                className="lg:hidden p-2 text-neutral-500 hover:text-black border border-neutral-200 rounded-xl hover:bg-neutral-50 flex items-center justify-center h-10 w-10 text-lg transition-colors"
              >
                {isMobileOpen ? <X className="w-4 h-4" /> : <span className="text-sm">☰</span>}
              </button>

              <span className="hidden sm:inline-block text-[9px] text-neutral-800 border border-neutral-200 px-2.5 py-1 rounded-full font-black uppercase tracking-widest bg-neutral-50">
                Secure Session Active
              </span>
            </div>

            {/* Profile Quick Actions */}
            <div className="flex items-center gap-4">
              <button className="relative p-2 text-neutral-500 hover:text-black flex items-center justify-center">
                <Bell className="w-4 h-4" />
                <span className="absolute top-1 right-1 w-3.5 h-3.5 bg-black text-white text-[8px] font-black rounded-full flex items-center justify-center">
                  3
                </span>
              </button>
              <button
                onClick={handleSignOut}
                className="text-xs font-bold text-neutral-600 hover:text-black border border-neutral-200 hover:border-black px-4 py-2 rounded-full transition-colors flex items-center gap-1.5 hover:bg-neutral-50"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign out</span>
              </button>
            </div>
          </header>

          {/* Content Children wrapper */}
          <main className="flex-1 overflow-y-auto p-6 md:p-8 bg-[#F8F9FA]">
            {children}
          </main>
        </div>
      </div>
    </ToastContext.Provider>
  );
}
