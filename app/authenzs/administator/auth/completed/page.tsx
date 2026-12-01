// app/authenzs/administator/auth/completed/page.tsx
'use client';

import { RecordFilters, useRecordFilters } from '@/components/workflow/RecordFilters';
import CustomerContact from '@/components/workflow/CustomerContact';
import React, { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import Link from 'next/link';
import { inspectionResult } from '@/lib/inspection-result';

export default function AdminAuthCompletedPage() {
  const [jobs, setJobs] = useState<any[]>([]);
  const recordFilters = useRecordFilters('updated_at');
  const visibleJobs = jobs.filter(recordFilters.matches);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await api.get('jobs');
      const filtered = (res.data || []).filter((j: any) => j.status === 'completed');
      setJobs(filtered);
    } catch (err: any) {
      setError(err.message || 'ไม่สามารถดึงข้อมูลงานที่ตรวจสอบเสร็จสิ้นได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <Link href="/authenzs/administator/walk-in?history=1" className="inline-block mb-3 rounded-lg border px-4 py-2 text-sm">จัดส่งคืน / พิมพ์ใบปะหน้า</Link>
        <h1 className="text-2xl font-black text-neutral-900 tracking-tight uppercase">Completed Jobs</h1>
        <p className="text-xs text-neutral-400 font-light font-bold">รายการประวัติการตรวจสอบผลเสร็จสิ้นและออกใบเซอร์เรียบร้อยแล้ว</p>
      </div>

      <RecordFilters filters={recordFilters} dateLabel="วันที่อัปเดตงาน" count={visibleJobs.length} total={jobs.length} unit="งาน" />
      {loading ? (
        <div className="bg-white border border-neutral-200 rounded-2xl p-12 text-center select-none shadow-sm">
          <span className="w-8 h-8 border-2 border-black border-t-transparent rounded-full animate-spin inline-block"></span>
          <p className="text-xs text-neutral-400 mt-2">กำลังดึงข้อมูล...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-2xl text-xs font-bold">
          ⚠ เกิดข้อผิดพลาด: {error}
        </div>
      ) : visibleJobs.length === 0 ? (
        <div className="bg-white border border-neutral-200 rounded-2xl p-12 text-center select-none shadow-sm">
          <p className="text-xs text-neutral-400 font-bold">ไม่พบงานที่เสร็จสิ้นตามเงื่อนไขที่เลือก</p>
        </div>
      ) : (
        <div className="bg-white border border-neutral-200/80 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs divide-y divide-neutral-200/80">
              <thead className="bg-neutral-50 text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">Job ID</th>
                  <th className="px-6 py-4">ลูกค้า</th>
                  <th className="px-6 py-4">ยี่ห้อ / รุ่น</th>
                  <th className="px-6 py-4">Serial Number</th>
                  <th className="px-6 py-4">วันที่ตรวจ</th>
                  <th className="px-6 py-4">ผลการตรวจ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 font-bold text-neutral-800">
                {visibleJobs.map((job) => (
                  <tr key={job.job_id} className="hover:bg-neutral-50/50 transition-colors">
                    <td className="px-6 py-4 font-black text-neutral-950">{job.job_id}</td>
                    <td className="px-6 py-4"><CustomerContact customer={job} /></td>
                    <td className="px-6 py-4">
                      <span className="font-black text-neutral-950">{job.brand_name}</span> {job.model && `- ${job.model}`}
                    </td>
                    <td className="px-6 py-4 font-mono uppercase tracking-wider">{job.serial_number || '-'}</td>
                    <td className="px-6 py-4 text-neutral-500 font-medium">{job.updated_at || job.created_at}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase border ${
                        job.result === 'authentic'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : job.result === 'inconclusive'
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : 'bg-red-50 text-red-800 border-red-200'
                      }`}>
                        {inspectionResult(job.result).label}
                      </span>
                    </td>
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
