// app/authenzs/administator/dashboard/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { api } from '@/lib/api';

export default function AdminDashboardPage() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [dailyReport, setDailyReport] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError('');
      const [resJobs, resReport] = await Promise.all([
        api.get('jobs'),
        api.get('reports/daily').catch(() => null)
      ]);
      
      setJobs(resJobs.data || (Array.isArray(resJobs) ? resJobs : []));
      if (resReport) {
        setDailyReport(resReport);
      }
    } catch (err: any) {
      setError(err.message || 'ไม่สามารถดึงข้อมูลแดชบอร์ดจากระบบได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Compute live KPIs from SQL jobs data
  const totalJobs = jobs.length;
  const activeQueues = jobs.filter(j => ['pending', 'in_progress'].includes(j.status)).length;
  const authenticCount = jobs.filter(j => j.result === 'authentic').length;
  const counterfeitCount = jobs.filter(j => j.result === 'fake').length;
  const inconclusiveCount = jobs.filter(j => j.result === 'inconclusive').length;
  const authenticRatio = totalJobs > 0 ? Math.round((authenticCount / totalJobs) * 100) : 0;
  
  // Real revenue calculated from paid jobs (price field) or fallback to daily report stats
  const totalRevenueFromJobs = jobs.reduce((sum, job) => {
    if (job.payment_status === 'paid') {
      return sum + (parseFloat(job.price || job.total_amount) || 0);
    }
    return sum;
  }, 0);

  const totalRevenue = dailyReport?.stats?.total_revenue !== undefined 
    ? parseFloat(dailyReport.stats.total_revenue)
    : totalRevenueFromJobs;

  // Real Top Brands distribution
  const topBrands = Object.entries(
    jobs.reduce((acc: Record<string, number>, j) => {
      const brand = j.brand_name || j.brand;
      if (!brand) return acc;
      acc[brand] = (acc[brand] || 0) + 1;
      return acc;
    }, {})
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  // Real Category breakdown
  const categoryBreakdown = Object.entries(
    jobs.reduce((acc: Record<string, number>, j) => {
      const cat = j.category_name || j.category || 'ไม่ระบุประเภท';
      acc[cat] = (acc[cat] || 0) + 1;
      return acc;
    }, {})
  ).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-8 font-sans max-w-6xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 select-none border-b border-neutral-200 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-black text-white text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">SQL Analytics</span>
            <span className="text-xs text-neutral-400 font-mono">Live Database</span>
          </div>
          <h1 className="text-2xl font-black text-neutral-900 tracking-tight uppercase mt-1">Admin Dashboard</h1>
          <p className="text-xs text-neutral-500 font-medium">ภาพรวมข้อมูลทางธุรกิจ สถิติจำนวนงานตรวจ และรายได้จริงจากฐานข้อมูล PostgreSQL</p>
        </div>
        <button
          onClick={fetchDashboardData}
          className="px-4 py-2 border border-neutral-200 hover:border-black text-neutral-700 hover:text-black rounded-xl text-xs font-bold bg-white shadow-sm transition-all self-start sm:self-auto"
        >
          อัปเดตข้อมูล
        </button>
      </div>

      {loading ? (
        <div className="bg-white border border-neutral-200/80 rounded-3xl p-16 text-center shadow-sm select-none">
          <span className="w-10 h-10 border-3 border-black border-t-transparent rounded-full animate-spin inline-block"></span>
          <p className="text-xs text-neutral-400 mt-4 font-bold tracking-wide">กำลังประมวลผลข้อมูลแดชบอร์ดจาก SQL Database...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-2xl text-xs font-bold flex items-center justify-between">
          <span>เกิดข้อผิดพลาดในการโหลดแดชบอร์ด: {error}</span>
          <button onClick={fetchDashboardData} className="underline hover:text-red-900">ลองใหม่อีกครั้ง</button>
        </div>
      ) : (
        <div className="space-y-8">
          {/* KPI Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            
            {/* KPI 1: Revenue */}
            <div className="bg-neutral-900 text-white p-6 rounded-2xl shadow-sm flex flex-col justify-between h-36 relative overflow-hidden">
              <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">รายได้รวมวันนี้ (ชำระแล้ว)</span>
              <div>
                <div className="text-3xl font-black font-mono tracking-tight text-white">
                  ฿{totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <span className="text-[10px] text-emerald-400 font-bold block mt-1">รวมยอดโอน บัตรเครดิต & เครดิตสมาชิก</span>
              </div>
            </div>

            {/* KPI 2: Total Jobs */}
            <div className="bg-white border border-neutral-200/80 p-6 rounded-2xl shadow-sm flex flex-col justify-between h-36 hover:border-black transition-all">
              <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">จำนวนงานรับตรวจสะสม</span>
              <div>
                <div className="text-3xl font-black font-mono text-neutral-950">
                  {totalJobs} <span className="text-sm font-sans text-neutral-500 font-bold">ใบงาน</span>
                </div>
                <span className="text-[10px] text-neutral-400 font-medium block mt-1">อัปเดตเรียลไทม์จากระบบ SQL</span>
              </div>
            </div>

            {/* KPI 3: Active Queues */}
            <div className="bg-white border border-neutral-200/80 p-6 rounded-2xl shadow-sm flex flex-col justify-between h-36 hover:border-black transition-all">
              <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">คิวค้างรอดำเนินการ</span>
              <div>
                <div className="text-3xl font-black font-mono text-amber-600">
                  {activeQueues} <span className="text-sm font-sans text-neutral-500 font-bold">คิว</span>
                </div>
                <span className="text-[10px] text-amber-700 font-bold block mt-1">กำลังดำเนินการตรวจสอบในแล็บ</span>
              </div>
            </div>

            {/* KPI 4: Authenticity Ratio */}
            <div className="bg-white border border-neutral-200/80 p-6 rounded-2xl shadow-sm flex flex-col justify-between h-36 hover:border-black transition-all">
              <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">สัดส่วนตรวจผ่าน (Authentic)</span>
              <div>
                <div className="text-3xl font-black font-mono text-neutral-950">
                  {authenticRatio}%
                </div>
                <span className="text-[10px] text-neutral-500 font-medium block mt-1">
                  แท้ {authenticCount} | ปลอม {counterfeitCount} | ไม่ระบุ {inconclusiveCount}
                </span>
              </div>
            </div>
          </div>

          {/* Lower Analytics Section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left: Popular Brand Distribution */}
            <div className="bg-white border border-neutral-200/80 rounded-2xl p-6 shadow-sm space-y-4 lg:col-span-2">
              <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                <h3 className="text-xs font-black text-neutral-900 tracking-wider uppercase">ยี่ห้อยอดนิยมส่งเข้าตรวจสอบ (Top Brands)</h3>
                <span className="text-[10px] font-bold text-neutral-400 font-mono">SQL COUNT</span>
              </div>
              
              <div className="space-y-4 pt-1">
                {topBrands.map(([brand, count], idx) => {
                  const percent = totalJobs > 0 ? Math.round((count / totalJobs) * 100) : 0;

                  return (
                    <div key={brand} className="space-y-1.5 text-xs">
                      <div className="flex justify-between font-bold text-neutral-800">
                        <span>{idx + 1}. {brand}</span>
                        <span className="font-mono text-neutral-950">{count} ชิ้น ({percent}%)</span>
                      </div>
                      <div className="w-full bg-neutral-100 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-black h-full transition-all duration-500 rounded-full"
                          style={{ width: `${percent}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
                {topBrands.length === 0 && (
                  <p className="text-xs text-neutral-400 text-center py-6">ยังไม่มีข้อมูลแบรนด์ในระบบ SQL</p>
                )}
              </div>
            </div>

            {/* Right: Lab Status Checkpoints */}
            <div className="bg-white border border-neutral-200/80 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="border-b border-neutral-100 pb-3">
                <h3 className="text-xs font-black text-neutral-900 tracking-wider uppercase">สถานะใบงานตรวจหน้าร้าน</h3>
              </div>
              
              <div className="divide-y divide-neutral-100 text-xs font-bold">
                <div className="py-3 flex justify-between items-center">
                  <span className="text-neutral-500 font-medium">รอดำเนินการ (Pending)</span>
                  <span className="px-2.5 py-1 bg-amber-50 text-amber-800 rounded-full border border-amber-200 font-mono">
                    {jobs.filter(j => j.status === 'pending').length} รายการ
                  </span>
                </div>
                <div className="py-3 flex justify-between items-center">
                  <span className="text-neutral-500 font-medium">กำลังตรวจสอบ (In Progress)</span>
                  <span className="px-2.5 py-1 bg-blue-50 text-blue-800 rounded-full border border-blue-200 font-mono">
                    {jobs.filter(j => j.status === 'in_progress').length} รายการ
                  </span>
                </div>
                <div className="py-3 flex justify-between items-center">
                  <span className="text-neutral-500 font-medium">เสร็จสมบูรณ์ (Completed)</span>
                  <span className="px-2.5 py-1 bg-emerald-50 text-emerald-800 rounded-full border border-emerald-200 font-mono">
                    {jobs.filter(j => j.status === 'completed').length} รายการ
                  </span>
                </div>
                <div className="py-3 flex justify-between items-center">
                  <span className="text-neutral-500 font-medium">ยกเลิกรายการ (Cancelled)</span>
                  <span className="px-2.5 py-1 bg-neutral-100 text-neutral-600 rounded-full border border-neutral-200 font-mono">
                    {jobs.filter(j => j.status === 'cancelled').length} รายการ
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Product Category Breakdown */}
          <div className="bg-white border border-neutral-200/80 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="border-b border-neutral-100 pb-3">
              <h3 className="text-xs font-black text-neutral-900 tracking-wider uppercase">สรุปตามประเภทสินค้า (Category Breakdown)</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 pt-1">
              {categoryBreakdown.map(([category, count]) => {
                const percent = totalJobs > 0 ? Math.round((count / totalJobs) * 100) : 0;
                return (
                  <div key={category} className="space-y-1.5 text-xs">
                    <div className="flex justify-between font-bold text-neutral-800">
                      <span>{category}</span>
                      <span className="font-mono text-neutral-950">{count} ชิ้น ({percent}%)</span>
                    </div>
                    <div className="w-full bg-neutral-100 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-neutral-800 h-full transition-all duration-500 rounded-full"
                        style={{ width: `${percent}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
              {totalJobs === 0 && (
                <p className="text-xs text-neutral-400 col-span-2 text-center py-4">ยังไม่มีข้อมูลงานตรวจในระบบ</p>
              )}
            </div>
          </div>

          {/* Recent Jobs Table */}
          <div className="bg-white border border-neutral-200/80 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex justify-between items-center border-b border-neutral-100 pb-3">
              <h3 className="text-xs font-black text-neutral-900 tracking-wider uppercase">รายการใบสั่งงานตรวจล่าสุดในระบบ SQL</h3>
              <span className="text-[10px] text-neutral-400 font-bold">{jobs.length} รายการล่าสุด</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs divide-y divide-neutral-200">
                <thead className="bg-neutral-50 text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3">เลขคิว / Job ID</th>
                    <th className="px-4 py-3">ลูกค้า</th>
                    <th className="px-4 py-3">แบรนด์ & รุ่น</th>
                    <th className="px-4 py-3">ประเภท</th>
                    <th className="px-4 py-3 text-right">ค่าบริการ</th>
                    <th className="px-4 py-3 text-center">สถานะชำระเงิน</th>
                    <th className="px-4 py-3 text-center">ผลการตรวจ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 font-bold text-neutral-800">
                  {jobs.slice(0, 8).map((job, idx) => (
                    <tr key={job.id || job.job_id || idx} className="hover:bg-neutral-50/50 transition-colors">
                      <td className="px-4 py-3 font-mono font-black text-neutral-950">
                        {job.queue_no || job.job_id || `JOB-${job.id}`}
                      </td>
                      <td className="px-4 py-3 text-neutral-800">
                        {job.customer_name || 'ลูกค้าทั่วไป'}
                      </td>
                      <td className="px-4 py-3 text-neutral-900">
                        {job.brand_name || job.brand} <span className="font-normal text-neutral-500">{job.model}</span>
                      </td>
                      <td className="px-4 py-3 text-neutral-600 font-medium">
                        {job.category_name || job.category || '-'}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-bold text-neutral-950">
                        ฿{Number(job.price || 0).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border uppercase ${
                          job.payment_status === 'paid'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}>
                          {job.payment_status === 'paid' ? 'ชำระแล้ว' : 'ค้างชำระ'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase border ${
                          job.result === 'authentic'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : job.result === 'fake'
                            ? 'bg-red-50 text-red-800 border-red-200'
                            : 'bg-neutral-100 text-neutral-700 border-neutral-200'
                        }`}>
                          {job.result === 'authentic' ? 'แท้' : job.result === 'fake' ? 'ปลอม' : 'รอยืนยัน'}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {jobs.length === 0 && (
                    <tr>
                      <td colSpan={7} className="text-center py-6 text-neutral-400 font-medium">ไม่พบข้อมูลใบสั่งงานในฐานข้อมูล SQL</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
