// app/authenzs/administator/customers/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import CustomerDates from '@/components/workflow/CustomerDates';
import { api } from '@/lib/api';

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      // customers/search with no query returns the latest real customers (with
      // membership tier joined in) — no separate "list all" endpoint needed.
      const res = await api.get('customers/search');
      const list = (res.data || []).map((c: any) => ({
        ...c,
        id: c.id,
        name: c.full_name,
        phone: c.phone_number,
        email: c.email || '-',
        type: c.membership_level_name || 'ทั่วไป',
        line: c.line_id
      }));
      setCustomers(list);
    } catch (err: any) {
      setError(err.message || 'ไม่สามารถดึงข้อมูลลูกค้ารายนี้ได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-neutral-900 tracking-tight uppercase">Customer Directory</h1>
        <p className="text-xs text-neutral-400 font-light font-bold">ข้อมูลประวัติและระดับสมาชิกลูกค้าทั้งหมดในฐานข้อมูล SQL</p>
      </div>

      {loading ? (
        <div className="bg-white border border-neutral-200 rounded-2xl p-12 text-center select-none shadow-sm">
          <span className="w-8 h-8 border-2 border-black border-t-transparent rounded-full animate-spin inline-block"></span>
          <p className="text-xs text-neutral-400 mt-2 font-bold">กำลังดึงข้อมูล...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-2xl text-xs font-bold">
          ⚠ เกิดข้อผิดพลาด: {error}
        </div>
      ) : (
        <div className="bg-white border border-neutral-200/80 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs divide-y divide-neutral-200/80">
              <thead className="bg-neutral-50 text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">Customer ID</th>
                  <th className="px-6 py-4">ชื่อ-นามสกุล</th>
                  <th className="px-6 py-4">เบอร์โทรศัพท์</th>
                  <th className="px-6 py-4">อีเมล</th>
                  <th className="px-6 py-4">LINE ID</th>
                  <th className="px-6 py-4">ระดับสมาชิก</th><th className="px-6 py-4">วันที่ลูกค้า / สมาชิก</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 font-bold text-neutral-800">
                {customers.map((cust) => (
                  <tr key={cust.id} className="hover:bg-neutral-50/50 transition-colors">
                    <td className="px-6 py-4 text-neutral-950 font-black">#{cust.id}</td>
                    <td className="px-6 py-4">{cust.name}</td>
                    <td className="px-6 py-4 text-neutral-500 font-medium">{cust.phone}</td>
                    <td className="px-6 py-4 font-mono">{cust.email}</td>
                    <td className="px-6 py-4">{cust.line || '-'}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase border ${
                        cust.type === 'Partner' 
                          ? 'bg-purple-50 text-purple-800 border-purple-200' 
                          : 'bg-neutral-100 text-neutral-800 border-neutral-300'
                      }`}>
                        {cust.type}
                      </span>
                    </td>
                    <td className="px-6 py-4"><CustomerDates customer={cust} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
