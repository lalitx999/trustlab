// app/authenzs/administator/settings/system/page.tsx
'use client';

import { API_BASE_URL } from '@/lib/api';

export default function AdminSystemSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-neutral-900 tracking-tight uppercase">System Settings</h1>
        <p className="text-xs text-neutral-400 font-light font-bold">ข้อมูลการกำหนดค่าเซิร์ฟเวอร์ระบบความปลอดภัยและการจัดการพิกัดความลับ</p>
      </div>

      <div className="bg-white border border-neutral-200 p-6 rounded-2xl shadow-sm space-y-4">
        <h3 className="text-xs font-bold text-neutral-400 tracking-widest uppercase">ความปลอดภัยและเครือข่าย</h3>
        
        <div className="space-y-3 text-xs">
          <div className="flex justify-between items-center py-2 border-b border-neutral-100">
            <span className="text-neutral-600">การปกป้องเส้นทางหลังบ้าน (Admin Path Cloaking)</span>
            <span className="px-2 py-0.5 text-[9px] font-bold rounded-full border bg-emerald-50 text-emerald-800 border-emerald-200">เปิดใช้งาน (Active)</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-neutral-100">
            <span className="text-neutral-600">พิกัดความปลอดภัยที่เปิดใช้อยู่ (Cloaked Slug)</span>
            <code className="bg-neutral-50 px-2 py-0.5 border rounded font-mono text-[10px]">/authenzs/administator</code>
          </div>
          <div className="flex justify-between items-center py-2">
            <span className="text-neutral-600">การสื่อสารระบบ API หลังบ้าน (PHP MVC XAMPP)</span>
            <code className="bg-neutral-50 px-2 py-0.5 border rounded font-mono text-[10px]">{API_BASE_URL}</code>
          </div>
        </div>
      </div>
    </div>
  );
}
