// app/authenzs/administator/reports/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { api, API_BASE_URL } from '@/lib/api';

export default function AdminReportsPage() {
  const [report, setReport] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [printing, setPrinting] = useState(false);
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const [mode, setMode] = useState('range');
  const [dateFrom, setDateFrom] = useState(today);
  const [dateTo, setDateTo] = useState(today);
  const [month, setMonth] = useState(today.slice(0, 7));


  const fetchDailyReport = async () => {
    try {
      setLoading(true);
      setError('');
      if (mode === 'month' ? !month : (!dateFrom || !dateTo || dateFrom > dateTo)) throw new Error('กรุณาระบุช่วงวันที่ให้ถูกต้อง');
      const query = new URLSearchParams();
      if (mode === 'month') query.set('month', month);
      else { query.set('date_from', dateFrom); query.set('date_to', dateTo); }
      const res = await api.get(`reports/daily?${query}`);
      setReport(res.data || res);
    } catch (err: any) {
      setError(err.message || 'ไม่สามารถดึงข้อมูลรายงานประจำวันได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDailyReport();
  }, []);

  const handleDownloadPdf = async () => {
    try {
      setPrinting(true);
      if (!report?.date_from || !report?.date_to) throw new Error('กรุณาโหลดรายงานก่อนดาวน์โหลด');
      const query = new URLSearchParams({ date_from: report.date_from, date_to: report.date_to });
      const token = localStorage.getItem('token') || '';
      const res = await fetch(`${API_BASE_URL.replace(/\/api\/?$/, '')}/api/reports/daily/pdf?${query}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!res.ok) throw new Error('ไม่สามารถดาวน์โหลดไฟล์ PDF รายงานได้');
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      window.open(blobUrl, '_blank');
    } catch (err: any) {
      alert(err.message || 'ดาวน์โหลดไม่สำเร็จ');
    } finally {
      setPrinting(false);
    }
  };

  const stats = report?.stats || {};

  return (
    <div className="space-y-8 font-sans max-w-5xl mx-auto pb-12">
      <section className="rounded-xl border bg-white p-4 space-y-3 print:hidden"><div className="flex flex-wrap items-end gap-3">
        <label className="text-sm">รูปแบบ<select className="ml-2 rounded-lg border p-2" value={mode} onChange={e => setMode(e.target.value)}><option value="range">ช่วงวันที่</option><option value="month">สรุปรายเดือน</option></select></label>
        {mode === 'month' ? <label className="text-sm">เดือน<input type="month" className="ml-2 rounded-lg border p-2" value={month} onChange={e => setMonth(e.target.value)} /></label> : <><label className="text-sm">ตั้งแต่<input type="date" className="ml-2 rounded-lg border p-2" value={dateFrom} max={dateTo || undefined} onChange={e => setDateFrom(e.target.value)} /></label><label className="text-sm">ถึง<input type="date" className="ml-2 rounded-lg border p-2" value={dateTo} min={dateFrom || undefined} onChange={e => setDateTo(e.target.value)} /></label></>}
        <button disabled={loading} onClick={fetchDailyReport} className="rounded-lg bg-black px-4 py-2 text-sm text-white disabled:opacity-40">แสดงรายงาน</button>
      </div><p className="text-xs text-neutral-500">ยอดรับเงินอ้างอิงวันที่บันทึกชำระ ส่วนจำนวนงานอ้างอิงวันที่สร้างงาน ข้อมูลเก่าที่ไม่มีประวัติรับชำระอาจไม่ครบถ้วน</p></section>
      {report && <section className="rounded-xl border bg-white p-4 text-sm"><p>ช่วงรายงาน: {report.date}</p><p className="mt-2">ค่าขนส่งที่รวมอยู่ในยอดรับเงิน: {Number(stats.shipping_received || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })} บาท</p><p className="mt-1 text-xs text-neutral-500">ยอดนี้รวมอยู่ในยอดรับเงินแล้ว ไม่ใช่ยอดบวกเพิ่ม และยังไม่รวมค่าขนส่งที่รอเรียกเก็บภายหลัง</p></section>}
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 select-none border-b border-neutral-200 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-black text-white text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">Financial & Analytics</span>
            <span className="text-xs text-neutral-400 font-mono">SQL Live Report</span>
          </div>
          <h1 className="text-2xl font-black text-neutral-900 tracking-tight uppercase mt-1">Daily Summary Report</h1>
          <p className="text-xs text-neutral-500 font-medium">รายงานสรุปงานตรวจวิเคราะห์และรายได้ประจำวันในรูปแบบทางการ</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchDailyReport}
            className="px-4 py-2 border border-neutral-200 hover:border-black text-neutral-700 hover:text-black rounded-xl text-xs font-bold bg-white shadow-sm transition-all"
          >
            อัปเดตข้อมูล
          </button>
          <button
            onClick={handleDownloadPdf}
            disabled={printing || loading}
            className="bg-black hover:bg-neutral-800 disabled:bg-neutral-300 text-white px-5 py-2 rounded-xl text-xs font-bold uppercase transition-all shadow-md flex items-center gap-2"
          >
            {printing ? (
              <>
                <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                <span>กำลังเตรียม PDF...</span>
              </>
            ) : (
              <span>พิมพ์รายงาน PDF (A4)</span>
            )}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="bg-white border border-neutral-200/80 rounded-3xl p-16 text-center shadow-sm select-none">
          <span className="w-10 h-10 border-3 border-black border-t-transparent rounded-full animate-spin inline-block"></span>
          <p className="text-xs text-neutral-400 mt-4 font-bold tracking-wide">กำลังประมวลผลรายงานจาก SQL Database...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-2xl text-xs font-bold flex items-center justify-between">
          <span>เกิดข้อผิดพลาด: {error}</span>
          <button onClick={fetchDailyReport} className="underline hover:text-red-900">ลองใหม่อีกครั้ง</button>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Summary Metric Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-neutral-900 text-white p-6 rounded-2xl shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10 font-black text-5xl">฿</div>
              <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block mb-1">รายได้รวมวันนี้ (Total Revenue)</span>
              <div className="text-3xl font-black font-mono tracking-tight text-white">
                ฿{Number(stats.total_revenue || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <p className="text-[10px] text-neutral-400 mt-2 font-medium">รวมการชำระทุกช่องทางและเครดิตสมาชิก</p>
            </div>

            <div className="bg-white border border-neutral-200/80 p-6 rounded-2xl shadow-sm">
              <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block mb-1">งานตรวจรับใหม่วันนี้ (Total Jobs)</span>
              <div className="text-3xl font-black font-mono text-neutral-950">
                {stats.total_jobs || 0} <span className="text-xs font-sans text-neutral-500 font-bold">รายการ</span>
              </div>
              <div className="flex items-center gap-2 mt-2 text-[10px] font-bold text-emerald-600">
                <span>ตรวจเสร็จสิ้น {stats.completed_jobs || 0} รายการ</span>
              </div>
            </div>

            <div className="bg-white border border-neutral-200/80 p-6 rounded-2xl shadow-sm">
              <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block mb-1">ผลตรวจวิเคราะห์ (Authenticity)</span>
              <div className="flex items-baseline gap-3 mt-1">
                <span className="text-2xl font-black font-mono text-[#D4AF37]">แท้ {stats.authentic_jobs || 0}</span>
                <span className="text-2xl font-black font-mono text-red-600">ปลอม {stats.fake_jobs || 0}</span>
              </div>
              <p className="text-[10px] text-neutral-400 mt-2 font-medium">ไม่สามารถระบุได้ {stats.inconclusive_jobs || 0} รายการ</p>
            </div>
          </div>

          <p className="rounded-xl bg-neutral-50 p-4 text-sm">ยอดคืนเงินจริงวันนี้: {Number(stats.refunds || 0).toFixed(2)} บาท • ยอดสุทธิหักคืนเงินแล้ว • รายการใหม่อ้างอิงวันที่รับชำระ รายการเดิมอ้างอิงวันรับงาน</p>
          {/* Receipt / Invoice-Style A4 Document Preview Card */}
          <div className="bg-white border border-neutral-200/90 rounded-3xl p-8 md:p-12 shadow-xl space-y-8 font-sans relative overflow-hidden">
            {/* Watermark header */}
            <div className="border-b-2 border-neutral-900 pb-6 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
              <div>
                <h2 className="text-2xl font-black tracking-widest text-neutral-950 uppercase">TRUST LAB THAILAND</h2>
                <p className="text-[10px] font-extrabold tracking-widest text-neutral-400 uppercase mt-0.5">Professional Luxury Authentication Laboratory</p>
                <p className="text-[11px] text-neutral-600 font-bold mt-2">รายงานสรุปผลการดำเนินงานและรายได้ประจำวัน (Daily Summary Report)</p>
              </div>
              <div className="text-left md:text-right font-mono text-xs font-bold text-neutral-700 bg-neutral-50 p-3 rounded-xl border border-neutral-200/60">
                <div>DATE: <span className="text-neutral-950 font-black">{report?.date || new Date().toISOString().split('T')[0]}</span></div>
                <div className="text-[10px] text-neutral-400 font-normal mt-0.5">REF: DSR-{report?.date?.replace(/-/g, '') || 'LIVE'}</div>
              </div>
            </div>

            {/* Section 1: Workload Metrics */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-neutral-900"></span>
                <h3 className="text-xs font-black uppercase tracking-wider text-neutral-900">1. สถิติจำนวนงานตรวจวิเคราะห์ (Workload & Inspection Metrics)</h3>
              </div>
              <div className="border border-neutral-200 rounded-2xl overflow-hidden text-xs">
                <table className="w-full text-left divide-y divide-neutral-200">
                  <thead className="bg-neutral-50 text-[10px] font-bold text-neutral-500 uppercase tracking-wider">
                    <tr>
                      <th className="px-5 py-3">รายการตัววัด (Metric Item)</th>
                      <th className="px-5 py-3 text-right">จำนวน (Quantity)</th>
                      <th className="px-5 py-3 text-right">หน่วย (Unit)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100 font-bold text-neutral-800">
                    <tr className="hover:bg-neutral-50/50">
                      <td className="px-5 py-3 text-neutral-900">ใบสั่งงานรับตรวจทั้งหมด (Total Jobs Received)</td>
                      <td className="px-5 py-3 text-right font-mono text-neutral-950 font-black">{stats.total_jobs || 0}</td>
                      <td className="px-5 py-3 text-right text-neutral-400 font-medium">รายการ</td>
                    </tr>
                    <tr className="hover:bg-neutral-50/50">
                      <td className="px-5 py-3 text-emerald-700">ตรวจเสร็จสิ้นสะสมวันนี้ (Completed Inspections)</td>
                      <td className="px-5 py-3 text-right font-mono text-emerald-700 font-black">{stats.completed_jobs || 0}</td>
                      <td className="px-5 py-3 text-right text-neutral-400 font-medium">รายการ</td>
                    </tr>
                    <tr className="hover:bg-neutral-50/50">
                      <td className="px-5 py-3 text-[#B8860B]">ยืนยันผลเป็นของแท้ (Authentic Results)</td>
                      <td className="px-5 py-3 text-right font-mono text-[#B8860B] font-black">{stats.authentic_jobs || 0}</td>
                      <td className="px-5 py-3 text-right text-neutral-400 font-medium">รายการ</td>
                    </tr>
                    <tr className="hover:bg-neutral-50/50">
                      <td className="px-5 py-3 text-red-600">ยืนยันผลเป็นของปลอม (Counterfeit Results)</td>
                      <td className="px-5 py-3 text-right font-mono text-red-600 font-black">{stats.fake_jobs || 0}</td>
                      <td className="px-5 py-3 text-right text-neutral-400 font-medium">รายการ</td>
                    </tr>
                    <tr className="hover:bg-neutral-50/50">
                      <td className="px-5 py-3 text-neutral-500">ผลลัพธ์ไม่สามารถระบุได้ (Inconclusive Results)</td>
                      <td className="px-5 py-3 text-right font-mono text-neutral-600 font-black">{stats.inconclusive_jobs || 0}</td>
                      <td className="px-5 py-3 text-right text-neutral-400 font-medium">รายการ</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Section 2: Revenue Breakdown */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-neutral-900"></span>
                <h3 className="text-xs font-black uppercase tracking-wider text-neutral-900">2. รายได้จำแนกตามช่องทางชำระเงิน (Revenue Breakdown)</h3>
              </div>
              <div className="border border-neutral-200 rounded-2xl overflow-hidden text-xs">
                <table className="w-full text-left divide-y divide-neutral-200">
                  <thead className="bg-neutral-50 text-[10px] font-bold text-neutral-500 uppercase tracking-wider">
                    <tr>
                      <th className="px-5 py-3">ช่องทางการชำระเงิน (Payment Method)</th>
                      <th className="px-5 py-3 text-right">จำนวนเงิน (Amount THB)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100 font-bold text-neutral-800">
                    <tr className="hover:bg-neutral-50/50">
                      <td className="px-5 py-3 text-neutral-700 font-medium">เงินสด (Cash)</td>
                      <td className="px-5 py-3 text-right font-mono text-neutral-900">
                        ฿{Number(stats.revenue_cash || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                    <tr className="hover:bg-neutral-50/50">
                      <td className="px-5 py-3 text-neutral-700 font-medium">โอนเงินผ่านธนาคาร (Bank Transfer)</td>
                      <td className="px-5 py-3 text-right font-mono text-neutral-900">
                        ฿{Number(stats.revenue_transfer || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                    <tr className="hover:bg-neutral-50/50">
                      <td className="px-5 py-3 text-neutral-700 font-medium">บัตรเครดิต (Credit Card)</td>
                      <td className="px-5 py-3 text-right font-mono text-neutral-900">
                        ฿{Number(stats.revenue_card || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                    <tr className="hover:bg-neutral-50/50">
                      <td className="px-5 py-3 text-neutral-700 font-medium">พร้อมเพย์ QR (PromptPay)</td>
                      <td className="px-5 py-3 text-right font-mono text-neutral-900">
                        ฿{Number(stats.revenue_promptpay || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                    <tr className="hover:bg-neutral-50/50">
                      <td className="px-5 py-3 text-neutral-700 font-medium">หักจากเครดิตสะสมสมาชิก (Member Credit)</td>
                      <td className="px-5 py-3 text-right font-mono text-neutral-900">
                        ฿{Number(stats.revenue_member || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  </tbody>
                  <tfoot className="bg-neutral-950 text-white font-extrabold text-sm">
                    <tr>
                      <td className="px-5 py-4 uppercase tracking-wider">รายได้รวมทั้งสิ้น (Total Revenue)</td>
                      <td className="px-5 py-4 text-right font-mono text-base text-emerald-400">
                        ฿{Number(stats.total_revenue || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Section 3: Signatures Footer */}
            <div className="pt-8 border-t border-neutral-200">
              <div className="grid grid-cols-2 gap-8 text-center text-xs font-bold text-neutral-600">
                <div className="space-y-12">
                  <div className="border-b border-neutral-300 w-48 mx-auto"></div>
                  <div>
                    <p className="text-neutral-900 font-black">เจ้าหน้าที่ผู้รายงาน (Reported By)</p>
                    <p className="text-[10px] text-neutral-400 font-normal mt-0.5">Trust Lab System Staff</p>
                  </div>
                </div>
                <div className="space-y-12">
                  <div className="border-b border-neutral-300 w-48 mx-auto"></div>
                  <div>
                    <p className="text-neutral-900 font-black">ผู้จัดการผู้ตรวจสอบ (Verified By)</p>
                    <p className="text-[10px] text-neutral-400 font-normal mt-0.5">Laboratory Manager</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Notice */}
            <div className="text-center text-[10px] text-neutral-400 pt-4 font-mono">
              Auto-compiled live report from PostgreSQL database | TRUST LAB THAILAND
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
