// app/authenzs/administator/analytics/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { api } from '@/lib/api';

export default function AdminAnalyticsPage() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setLoading(true);
        const res = await api.get('jobs');
        setJobs(res.data || []);
      } catch (err: any) {
        setError(err.message || 'ไม่สามารถดึงข้อมูลสถิติได้');
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, []);

  const totalJobs = jobs.length;
  const categoryBreakdown = Object.entries(
    jobs.reduce((acc: Record<string, number>, j) => {
      const cat = j.category_name || 'ไม่ระบุประเภท';
      acc[cat] = (acc[cat] || 0) + 1;
      return acc;
    }, {})
  ).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-neutral-900 tracking-tight uppercase">Analytics</h1>
        <p className="text-xs text-neutral-400 font-light font-bold">ข้อมูลสถิติเชิงลึกเกี่ยวกับการตรวจสอบและการกระจายแบรนด์สินค้า</p>
      </div>

      <div className="bg-white border border-neutral-200 p-6 rounded-2xl shadow-sm space-y-4">
        <h3 className="text-xs font-bold text-neutral-400 tracking-widest uppercase">สัดส่วนหมวดหมู่สินค้าในฐานข้อมูล</h3>

        {loading ? (
          <div className="text-center py-8">
            <span className="w-6 h-6 border-2 border-black border-t-transparent rounded-full animate-spin inline-block"></span>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-xs">
            ⚠ เกิดข้อผิดพลาด: {error}
          </div>
        ) : totalJobs === 0 ? (
          <p className="text-xs text-neutral-400 pt-2">ยังไม่มีข้อมูลงานตรวจในระบบ</p>
        ) : (
          <div className="space-y-4 text-xs pt-2">
            {categoryBreakdown.map(([category, count], idx) => {
              const percent = Math.round((count / totalJobs) * 100);
              return (
                <div key={category}>
                  <div className="flex justify-between font-bold text-neutral-800">
                    <span>{idx + 1}. {category}</span>
                    <span>{count} ชิ้น ({percent}%)</span>
                  </div>
                  <div className="w-full bg-neutral-100 h-2 rounded-full mt-1.5 overflow-hidden">
                    <div className="bg-black h-full transition-all duration-500" style={{ width: `${percent}%` }}></div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
