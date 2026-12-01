// app/authenzs/administator/auth/progress/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';

export default function AdminAuthInProgressPage() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [stage, setStage] = useState('in_progress');
  const visibleJobs = jobs.filter(job => job.status === stage);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchJobs = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const res = await api.get('jobs');
      const filtered = (res.data || []).filter((j: any) => ['pending', 'in_progress'].includes(j.status));
      setJobs(filtered);
      setError('');
    } catch (err: any) {
      if (!silent) setError(err.message || 'ไม่สามารถดึงข้อมูลงานที่อยู่ระหว่างตรวจได้');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
    // Light polling so a job approved/moved via the Job List modal shows up here promptly.
    const interval = setInterval(() => fetchJobs(true), 20000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-neutral-900 tracking-tight uppercase">In Progress Jobs</h1>
        <p className="text-xs text-neutral-400 font-light font-bold">ใบสั่งงานที่อยู่ในห้องปฏิบัติการตรวจสอบความแท้จริงในขณะนี้</p>
      </div>

      <div className="rounded-xl border bg-white p-4 space-y-3 text-sm">
        <p>งานใหม่อยู่ในสถานะรอตรวจ เมื่อเลือกผู้เชี่ยวชาญและบันทึกขั้นตอนเป็นกำลังตรวจใน Job List งานจะแสดงในหน้านี้ งานที่ยืนยันผลแล้วจะย้ายไป Completed</p>
        <div className="flex flex-wrap items-center gap-3"><label>สถานะ <select className="rounded-lg border px-3 py-2" value={stage} onChange={e => setStage(e.target.value)}><option value="in_progress">กำลังตรวจ ({jobs.filter(j => j.status === 'in_progress').length})</option><option value="pending">รอตรวจ ({jobs.filter(j => j.status === 'pending').length})</option></select></label><Link className="underline" href="/authenzs/administator/jobs">จัดการงานใน Job List</Link><button type="button" className="underline" onClick={() => fetchJobs()}>รีเฟรช</button></div>
      </div>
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
          <p className="text-xs text-neutral-400 font-bold">ไม่มีงานในสถานะที่เลือก</p>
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
                  <th className="px-6 py-4">หมายเลขคิว</th>
                  <th className="px-6 py-4">Serial Number</th>
                  <th className="px-6 py-4">ช่องทาง</th>
                  <th className="px-6 py-4">สถานะ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 font-bold text-neutral-800">
                {visibleJobs.map((job) => (
                  <tr key={job.job_id} className="hover:bg-neutral-50/50 transition-colors">
                    <td className="px-6 py-4 font-black text-neutral-950">{job.job_id}</td>
                    <td className="px-6 py-4">{job.customer_name}</td>
                    <td className="px-6 py-4">
                      <span className="font-black text-neutral-950">{job.brand_name}</span> {job.model && `- ${job.model}`}
                    </td>
                    <td className="px-6 py-4 text-[#D4AF37] font-black">{job.queue_no}</td>
                    <td className="px-6 py-4 font-mono uppercase tracking-wider">{job.serial_number || '-'}</td>
                    <td className="px-6 py-4 capitalize">{job.source}</td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase border bg-sky-50 text-sky-800 border-sky-200 animate-pulse">
                        {job.status === 'in_progress' ? 'กำลังตรวจ' : 'รอตรวจ'}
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
