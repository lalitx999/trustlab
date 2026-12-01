// app/authenzs/administator/queue/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { api } from '@/lib/api';

export default function AdminQueuePage() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchQueues = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const res = await api.get('jobs');
      setJobs(res.data || []);
    } catch (err: any) {
      if (!silent) setError(err.message || 'ไม่สามารถดึงข้อมูลรายการคิวได้');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueues();
    // Light polling so status changes approved from the Job List modal (in another tab/page)
    // show up here without needing a manual refresh.
    const interval = setInterval(() => fetchQueues(true), 20000);
    return () => clearInterval(interval);
  }, []);

  const activeQueues = jobs.filter(j => ['pending', 'in_progress'].includes(j.status));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between select-none">
        <div>
          <h1 className="text-2xl font-black text-neutral-900 tracking-tight uppercase">Queue Management</h1>
          <p className="text-xs text-neutral-400 font-light">ตารางคิวนำสินค้าเข้าตรวจสอบและห้องปฏิบัติการประจำวัน</p>
        </div>
        <button onClick={() => fetchQueues()} className="px-4 py-2 border border-neutral-200 hover:border-black text-neutral-700 hover:text-black rounded-xl text-xs font-bold bg-white transition-all">
          อัปเดตตารางคิว
        </button>
      </div>

      {loading ? (
        <div className="bg-white border border-neutral-200 rounded-2xl p-12 text-center select-none shadow-sm">
          <span className="w-8 h-8 border-2 border-black border-t-transparent rounded-full animate-spin inline-block"></span>
          <p className="text-xs text-neutral-400 mt-2">กำลังดึงข้อมูลตารางคิว...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-2xl text-xs">
          เกิดข้อผิดพลาด: {error}
        </div>
      ) : activeQueues.length === 0 ? (
        <div className="bg-white border border-neutral-200 rounded-2xl p-12 text-center select-none shadow-sm">
          <p className="text-xs text-neutral-400">ไม่มีคิวตรวจงานคงค้างประจำวันในขณะนี้</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Active Queue List */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-bold text-neutral-400 tracking-widest uppercase">คิวตรวจรอเรียกและกำลังตรวจ ({activeQueues.length} คิว)</h3>
            
            <div className="space-y-3">
              {activeQueues.map((job, index) => (
                <div key={job.job_id} className="bg-white border border-neutral-200/80 rounded-2xl p-5 shadow-sm flex items-center justify-between">
                  <div className="flex items-center gap-5">
                    {/* Big Queue Number Badge */}
                    <div className="w-14 h-14 bg-black text-white font-black text-lg rounded-2xl flex items-center justify-center tracking-wider">
                      {job.queue_no || `A${String(10 + index)}`}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-neutral-900">
                        {job.brand_name} {job.model && `- ${job.model}`}
                      </h4>
                      <p className="text-[10px] text-neutral-400 font-light mt-0.5">
                        รหัสใบสั่งงาน: {job.job_id} | ลูกค้า: {job.customer_name}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className={`px-2.5 py-1 rounded-full text-[9px] font-bold uppercase border ${
                      job.status === 'in_progress'
                        ? 'bg-sky-50 text-sky-800 border-sky-200 animate-pulse'
                        : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}>
                      {job.status === 'in_progress' ? 'กำลังตรวจ (Testing)' : 'รอเรียกคิว (Waiting)'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Queue Counters Summary */}
          <div className="space-y-6">
            {/* Board Summary */}
            <div className="bg-neutral-950 text-white rounded-3xl p-6 border border-neutral-900 space-y-6 shadow-xl relative overflow-hidden">
              <div>
                <h4 className="text-xs font-bold text-neutral-300 tracking-widest uppercase">กระดานประกาศคิว</h4>
                <p className="text-[9px] text-neutral-500 font-light mt-0.5">สถานะคิวเคาน์เตอร์แล็บวิเคราะห์</p>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center bg-neutral-900/60 p-4 rounded-xl border border-neutral-900">
                  <span className="text-[10px] text-neutral-400 uppercase font-bold tracking-wider">คิวกำลังตรวจล่าสุด</span>
                  <span className="text-xl font-black text-white tracking-widest">
                    {activeQueues.find(j => j.status === 'in_progress')?.queue_no || '-'}
                  </span>
                </div>
                <div className="flex justify-between items-center bg-neutral-900/60 p-4 rounded-xl border border-neutral-900">
                  <span className="text-[10px] text-neutral-400 uppercase font-bold tracking-wider">คิวถัดไปในระบบ</span>
                  <span className="text-xl font-black text-white tracking-widest">
                    {activeQueues.find(j => j.status === 'pending')?.queue_no || '-'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
