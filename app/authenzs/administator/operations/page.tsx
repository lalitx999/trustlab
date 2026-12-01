'use client';

import React, { useState, useEffect } from 'react';
import { 
  Truck, PackageCheck, AlertOctagon, Search, RefreshCw, Printer, CheckCircle2, Clock, Send, ShieldAlert, ArrowLeftRight
} from 'lucide-react';
import { workflow, downloadWorkflow } from '@/lib/workflow-api';
import { useToast } from '../layout';

interface JobItem {
  id: number;
  job_id: string;
  queue_no: string;
  status: string;
  shipping_status: string;
  tracking_number: string;
  serial_number: string;
  delivered_at?: string;
  delivered_by?: string;
  updated_at?: string;
  created_at?: string;
  booking: {
    id: number;
    booking_id: string;
    customer_name: string;
    customer_phone: string;
    brand: string;
    model: string;
    category: string;
    service_package: string;
    delivery_method: string;
    return_address_name?: string;
    return_phone?: string;
    return_address_detail?: string;
    return_subdistrict?: string;
    return_district?: string;
    return_province?: string;
    return_postal_code?: string;
  };
}

interface CancellationItem {
  id: number;
  booking_id: number;
  reason: string;
  status: string;
  refund_amount: string;
  refund_status: string;
  refund_reference?: string;
  created_at: string;
}

const statusLabels: Record<string, { label: string; color: string }> = {
  pending_return: { label: 'รอส่งคืน', color: 'bg-amber-100 text-amber-800 border-amber-300' },
  ready_to_ship: { label: 'พร้อมจัดส่ง', color: 'bg-blue-100 text-blue-800 border-blue-300' },
  shipped: { label: 'จัดส่งแล้ว', color: 'bg-purple-100 text-purple-800 border-purple-300' },
  delivered: { label: 'ลูกค้ารับสินค้าแล้ว', color: 'bg-emerald-100 text-emerald-800 border-emerald-300' },
  not_applicable: { label: 'รับคืนที่สาขา', color: 'bg-neutral-100 text-neutral-700 border-neutral-300' },
};

export default function OperationsPage() {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'shipping' | 'cancellations'>('shipping');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [cancellations, setCancellations] = useState<CancellationItem[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [trackingInputs, setTrackingInputs] = useState<Record<number, string>>({});

  // Cancellation action modal state
  const [selectedCancel, setSelectedCancel] = useState<CancellationItem | null>(null);
  const [actionReason, setActionReason] = useState('');
  const [refundAmountInput, setRefundAmountInput] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await workflow<{ jobs: JobItem[]; cancellations: CancellationItem[] }>('operations');
      if (res) {
        setJobs(res.jobs || []);
        setCancellations(res.cancellations || []);
        // Initialize tracking inputs
        const initialTracking: Record<number, string> = {};
        (res.jobs || []).forEach(j => {
          initialTracking[j.id] = j.tracking_number || '';
        });
        setTrackingInputs(initialTracking);
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'ไม่สามารถดึงข้อมูลการส่งคืนได้', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUpdateShipping = async (jobId: number, nextStatus: string) => {
    setBusy(true);
    try {
      const tracking = trackingInputs[jobId] || '';
      await workflow(`jobs/${jobId}/shipping`, {
        shipping_status: nextStatus,
        tracking_number: tracking
      });
      showToast('อัปเดตสถานะการจัดส่งเรียบร้อยแล้ว', 'success');
      await loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'อัปเดตไม่สำเร็จ', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handlePrintLabel = async (jobId: number, jobCode: string) => {
    try {
      await downloadWorkflow(`jobs/${jobId}/label`, `shipping-label-${jobCode}.pdf`);
      showToast('ดาวน์โหลดใบปะหน้าพัสดุเรียบร้อย', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'พิมพ์ใบปะหน้าไม่สำเร็จ', 'error');
    }
  };

  const handleProcessCancellation = async (action: 'approve' | 'reject') => {
    if (!selectedCancel) return;
    setBusy(true);
    try {
      if (action === 'approve') {
        await workflow(`cancellations/${selectedCancel.id}/review`, {
          action: 'approve',
          refund_amount: refundAmountInput || selectedCancel.refund_amount
        });
        showToast('อนุมัติการยกเลิกเรียบร้อยแล้ว', 'success');
      } else {
        if (!actionReason.trim()) {
          showToast('กรุณาระบุเหตุผลในการปฏิเสธ', 'warning');
          setBusy(false);
          return;
        }
        await workflow(`cancellations/${selectedCancel.id}/review`, {
          action: 'reject',
          reason: actionReason
        });
        showToast('ปฏิเสธคำขอยกเลิกเรียบร้อยแล้ว', 'info');
      }
      setSelectedCancel(null);
      setActionReason('');
      await loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'ทำรายการไม่สำเร็จ', 'error');
    } finally {
      setBusy(false);
    }
  };

  // Filter Jobs
  const filteredJobs = jobs.filter(j => {
    const matchStatus = statusFilter === 'all' || j.shipping_status === statusFilter;
    const q = search.toLowerCase().trim();
    const matchQuery = !q || (
      j.job_id?.toLowerCase().includes(q) ||
      j.booking?.customer_name?.toLowerCase().includes(q) ||
      j.booking?.customer_phone?.includes(q) ||
      j.booking?.brand?.toLowerCase().includes(q) ||
      j.booking?.model?.toLowerCase().includes(q) ||
      j.tracking_number?.toLowerCase().includes(q)
    );
    return matchStatus && matchQuery;
  });

  const pendingReturnsCount = jobs.filter(j => j.shipping_status === 'pending_return' || j.shipping_status === 'not_applicable').length;
  const readyToShipCount = jobs.filter(j => j.shipping_status === 'ready_to_ship').length;
  const shippedCount = jobs.filter(j => j.shipping_status === 'shipped').length;
  const deliveredCount = jobs.filter(j => j.shipping_status === 'delivered').length;
  const pendingCancellationsCount = cancellations.filter(c => c.status === 'pending').length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* HEADER */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
        <div>
          <h1 className="text-2xl font-extrabold text-neutral-900 tracking-tight flex items-center gap-2">
            <Truck className="h-7 w-7 text-neutral-800" />
            Operations & Delivery
          </h1>
          <p className="text-xs text-neutral-500 mt-1">
            ศูนย์บริหารจัดการการจัดส่งสินค้าคืนลูกค้า การพิมพ์ใบปะหน้าพัสดุ และคำขอยกเลิกรายการ
          </p>
        </div>
        <button
          onClick={loadData}
          disabled={loading || busy}
          className="flex items-center gap-2 px-4 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 text-xs font-bold rounded-xl transition-all disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          รีเฟรชข้อมูล
        </button>
      </header>

      {/* QUICK STATS SUMMARY CARDS */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4 space-y-1">
          <span className="text-[11px] font-bold text-amber-800 uppercase tracking-wider block flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" /> รอส่งคืน / รับที่สาขา
          </span>
          <span className="text-2xl font-black text-amber-900">{pendingReturnsCount} รายการ</span>
        </div>
        <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-4 space-y-1">
          <span className="text-[11px] font-bold text-blue-800 uppercase tracking-wider block flex items-center gap-1.5">
            <PackageCheck className="h-3.5 w-3.5" /> พร้อมแพ็คส่ง
          </span>
          <span className="text-2xl font-black text-blue-900">{readyToShipCount} รายการ</span>
        </div>
        <div className="rounded-2xl border border-purple-200 bg-purple-50/60 p-4 space-y-1">
          <span className="text-[11px] font-bold text-purple-800 uppercase tracking-wider block flex items-center gap-1.5">
            <Send className="h-3.5 w-3.5" /> จัดส่งแล้ว
          </span>
          <span className="text-2xl font-black text-purple-900">{shippedCount} รายการ</span>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-1">
          <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider block flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5" /> ลูกค้ารับแล้ว
          </span>
          <span className="text-2xl font-black text-emerald-900">{deliveredCount} รายการ</span>
        </div>
        <div className="rounded-2xl border border-red-200 bg-red-50/60 p-4 space-y-1">
          <span className="text-[11px] font-bold text-red-800 uppercase tracking-wider block flex items-center gap-1.5">
            <AlertOctagon className="h-3.5 w-3.5" /> คำขอยกเลิก
          </span>
          <span className="text-2xl font-black text-red-900">{pendingCancellationsCount} คำขอ</span>
        </div>
      </div>

      {/* MAIN NAVIGATION TABS */}
      <div className="flex border-b border-neutral-200 gap-2">
        <button
          onClick={() => setActiveTab('shipping')}
          className={`flex items-center gap-2 px-6 py-3 text-xs font-bold border-b-2 transition-all ${
            activeTab === 'shipping'
              ? 'border-black text-black'
              : 'border-transparent text-neutral-500 hover:text-neutral-900'
          }`}
        >
          <Truck className="h-4 w-4" />
          จัดส่งคืนสินค้า ({jobs.length})
        </button>
        <button
          onClick={() => setActiveTab('cancellations')}
          className={`flex items-center gap-2 px-6 py-3 text-xs font-bold border-b-2 transition-all ${
            activeTab === 'cancellations'
              ? 'border-black text-black'
              : 'border-transparent text-neutral-500 hover:text-neutral-900'
          }`}
        >
          <ShieldAlert className="h-4 w-4" />
          คำขอยกเลิกและคืนเงิน ({cancellations.length})
          {pendingCancellationsCount > 0 && (
            <span className="ml-1 bg-red-500 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full">
              {pendingCancellationsCount}
            </span>
          )}
        </button>
      </div>

      {/* TAB 1: SHIPPING & DELIVERY MANAGEMENT */}
      {activeTab === 'shipping' && (
        <div className="space-y-4">
          {/* SEARCH & STATUS FILTER */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
              <input
                type="text"
                placeholder="ค้นหาตาม Job ID, ชื่อลูกค้า, เบอร์โทร, แบรนด์ หรือ เลขพัสดุ..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-neutral-50 border rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>
            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
              {[
                { id: 'all', label: 'ทั้งหมด' },
                { id: 'pending_return', label: 'รอส่งคืน' },
                { id: 'ready_to_ship', label: 'พร้อมส่ง' },
                { id: 'shipped', label: 'ส่งแล้ว' },
                { id: 'delivered', label: 'ลูกค้ารับแล้ว' },
                { id: 'not_applicable', label: 'รับที่สาขา' }
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setStatusFilter(f.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                    statusFilter === f.id
                      ? 'bg-black text-white'
                      : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* JOBS LIST */}
          {loading ? (
            <div className="p-12 text-center text-xs text-neutral-500">กำลังดึงข้อมูลรายการจัดส่ง...</div>
          ) : filteredJobs.length === 0 ? (
            <div className="p-12 text-center text-xs text-neutral-400 bg-white rounded-2xl border">
              ไม่พบรายการจัดส่งตามเงื่อนไขที่เลือก
            </div>
          ) : (
            <div className="grid gap-4">
              {filteredJobs.map(job => {
                const isShipping = job.booking?.delivery_method === 'shipping';
                const st = statusLabels[job.shipping_status] || { label: job.shipping_status, color: 'bg-neutral-100 text-neutral-700' };

                return (
                  <div key={job.id} className="bg-white rounded-2xl border p-5 space-y-4 shadow-sm hover:shadow transition-all">
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-black text-base text-neutral-900">{job.job_id}</span>
                          <span className="text-xs font-bold text-neutral-500">(คิว: {job.queue_no || '—'})</span>
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${st.color}`}>
                            {st.label}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-neutral-700 mt-1">
                          {job.booking?.brand} {job.booking?.model} · <span className="text-neutral-500">{job.booking?.category}</span> (Serial: {job.serial_number || '—'})
                        </p>
                      </div>

                      <div className="text-right text-xs">
                        <span className="font-bold text-neutral-900 block">{job.booking?.customer_name}</span>
                        <span className="text-neutral-500 block">{job.booking?.customer_phone}</span>
                      </div>
                    </div>

                    {/* ADDRESS & SHIPPING METHOD */}
                    <div className="grid gap-4 md:grid-cols-2 text-xs bg-neutral-50 p-4 rounded-xl">
                      <div>
                        <span className="font-bold text-neutral-500 text-[10px] uppercase block mb-1">รูปแบบการคืนสินค้า</span>
                        {isShipping ? (
                          <span className="font-bold text-purple-700 flex items-center gap-1">
                            <Truck className="h-3.5 w-3.5" /> จัดส่งพัสดุ (Shipping Return)
                          </span>
                        ) : (
                          <span className="font-bold text-neutral-800 flex items-center gap-1">
                            <CheckCircle2 className="h-3.5 w-3.5" /> ลูกค้ารับคืนที่สาขา (Self Pickup)
                          </span>
                        )}
                      </div>

                      {isShipping && (
                        <div>
                          <span className="font-bold text-neutral-500 text-[10px] uppercase block mb-1">ที่อยู่จัดส่งคืน</span>
                          <p className="text-neutral-800 font-medium leading-relaxed">
                            {job.booking?.return_address_name || job.booking?.customer_name} ({job.booking?.return_phone || job.booking?.customer_phone})<br />
                            {job.booking?.return_address_detail} {job.booking?.return_subdistrict} {job.booking?.return_district} {job.booking?.return_province} {job.booking?.return_postal_code}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* ACTIONS & TRACKING NUMBER */}
                    {job.shipping_status === 'delivered' ? (
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 bg-emerald-50/70 border border-emerald-200/80 rounded-xl p-3.5">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-xs font-bold text-emerald-800">
                            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                            <span>ลูกค้ารับสินค้าคืนเรียบร้อยแล้ว {isShipping && job.tracking_number ? `(เลขพัสดุ: ${job.tracking_number})` : '(ลูกค้ารับที่สาขา)'}</span>
                          </div>
                          {(job.delivered_at || job.updated_at) && (
                            <div className="text-[11px] font-semibold text-emerald-700 pl-6 flex flex-wrap gap-x-4 gap-y-1">
                              <span>
                                วันที่รับมอบ: {(() => {
                                  const dtStr = job.delivered_at || job.updated_at || '';
                                  if (!dtStr) return '-';
                                  try {
                                    const d = new Date(dtStr);
                                    if (isNaN(d.getTime())) return dtStr;
                                    const months = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
                                    return `${String(d.getDate()).padStart(2, '0')} ${months[d.getMonth()]} ${d.getFullYear() + 543} เวลา ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')} น.`;
                                  } catch {
                                    return dtStr;
                                  }
                                })()}
                              </span>
                              {job.delivered_by && <span>ผู้บันทึกส่งมอบ: {job.delivered_by}</span>}
                            </div>
                          )}
                        </div>
                        {isShipping && (
                          <button
                            onClick={() => handlePrintLabel(job.id, job.job_id)}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-neutral-100 text-neutral-800 text-xs font-bold rounded-lg border transition-all"
                          >
                            <Printer className="h-3.5 w-3.5" /> พิมพ์ใบปะหน้า PDF
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                        {isShipping ? (
                          <div className="flex items-center gap-2 flex-1 min-w-[260px]">
                            <input
                              type="text"
                              placeholder="กรอกเลขพัสดุ (Tracking Number)..."
                              value={trackingInputs[job.id] || ''}
                              onChange={e => setTrackingInputs({ ...trackingInputs, [job.id]: e.target.value })}
                              className="px-3 py-2 border rounded-xl text-xs font-mono font-semibold flex-1 focus:outline-none focus:ring-2 focus:ring-black"
                            />
                            <button
                              disabled={busy}
                              onClick={() => handleUpdateShipping(job.id, job.shipping_status)}
                              className="px-3 py-2 bg-neutral-800 hover:bg-black text-white text-xs font-bold rounded-xl transition-all disabled:opacity-50"
                            >
                              บันทึกเลขพัสดุ
                            </button>
                          </div>
                        ) : (
                          <div className="text-xs text-neutral-500 font-medium">
                            รายการนี้เป็นการรับคืนที่สาขา ไม่จำเป็นต้องระบุเลขพัสดุ
                          </div>
                        )}

                        <div className="flex items-center gap-2 flex-wrap">
                          {isShipping && (
                            <button
                              onClick={() => handlePrintLabel(job.id, job.job_id)}
                              className="flex items-center gap-1.5 px-3 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-900 text-xs font-bold rounded-xl transition-all"
                            >
                              <Printer className="h-3.5 w-3.5" /> พิมพ์ใบปะหน้า PDF
                            </button>
                          )}

                          {job.shipping_status === 'pending_return' && isShipping && (
                            <button
                              disabled={busy}
                              onClick={() => handleUpdateShipping(job.id, 'ready_to_ship')}
                              className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all disabled:opacity-50"
                            >
                              เตรียมจัดส่ง
                            </button>
                          )}

                          {['pending_return', 'ready_to_ship'].includes(job.shipping_status) && isShipping && (
                            <button
                              disabled={busy}
                              onClick={() => handleUpdateShipping(job.id, 'shipped')}
                              className="px-3 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl transition-all disabled:opacity-50"
                            >
                              บันทึกส่งพัสดุแล้ว
                            </button>
                          )}

                          <button
                            disabled={busy}
                            onClick={() => handleUpdateShipping(job.id, 'delivered')}
                            className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all disabled:opacity-50"
                          >
                            ลูกค้ารับสินค้าแล้ว
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: CANCELLATIONS & REFUND REQUESTS */}
      {activeTab === 'cancellations' && (
        <div className="space-y-4">
          {loading ? (
            <div className="p-12 text-center text-xs text-neutral-500">กำลังดึงข้อมูลคำขอยกเลิก...</div>
          ) : cancellations.length === 0 ? (
            <div className="p-12 text-center text-xs text-neutral-400 bg-white rounded-2xl border">
              ยังไม่มีคำขอยกเลิกรายการในขณะนี้
            </div>
          ) : (
            <div className="grid gap-4">
              {cancellations.map(c => (
                <div key={c.id} className="bg-white rounded-2xl border p-5 space-y-3 shadow-sm">
                  <div className="flex justify-between items-start border-b pb-3 text-xs">
                    <div>
                      <span className="font-bold text-neutral-900 text-sm">คำขอยกเลิก #{c.id} (Booking #{c.booking_id})</span>
                      <span className="text-neutral-400 block text-[10px] mt-0.5">
                        ยื่นเมื่อ: {new Date(c.created_at).toLocaleString('th-TH')}
                      </span>
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      c.status === 'pending' ? 'bg-amber-100 text-amber-800' :
                      c.status === 'approved' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {c.status === 'pending' ? 'รอพิจารณา' : c.status === 'approved' ? 'อนุมัติแล้ว' : 'ปฏิเสธ'}
                    </span>
                  </div>

                  <div className="bg-neutral-50 p-3 rounded-xl text-xs space-y-1">
                    <span className="font-bold text-neutral-600 block">เหตุผลการขอยกเลิก:</span>
                    <p className="text-neutral-900 font-medium">{c.reason || 'ไม่ได้ระบุเหตุผล'}</p>
                    <div className="pt-2 flex justify-between border-t border-neutral-200 mt-2 font-semibold">
                      <span>ยอดคืนเงินประเมิน:</span>
                      <span className="text-red-700 font-extrabold">{c.refund_amount} บาท</span>
                    </div>
                  </div>

                  {c.status === 'pending' && (
                    <div className="flex gap-2 justify-end pt-2">
                      <button
                        onClick={() => {
                          setSelectedCancel(c);
                          setRefundAmountInput(c.refund_amount);
                        }}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all"
                      >
                        พิจารณาอนุมัติ / ปฏิเสธ
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* CANCELLATION ACTION MODAL */}
      {selectedCancel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-lg font-extrabold text-neutral-900">พิจารณาคำขอยกเลิก #{selectedCancel.id}</h3>
            <p className="text-xs text-neutral-500">เหตุผล: {selectedCancel.reason}</p>

            <div className="space-y-3">
              <label className="block text-xs font-bold text-neutral-700">
                ยอดเงินที่จะคืนลูกค้า (บาท)
                <input
                  type="number"
                  value={refundAmountInput}
                  onChange={e => setRefundAmountInput(e.target.value)}
                  className="w-full mt-1 px-3 py-2 border rounded-xl text-xs font-mono font-bold"
                />
              </label>

              <label className="block text-xs font-bold text-neutral-700">
                เหตุผล (กรณีปฏิเสธ)
                <textarea
                  value={actionReason}
                  onChange={e => setActionReason(e.target.value)}
                  placeholder="ระบุเหตุผลหากปฏิเสธคำขอยกเลิก..."
                  className="w-full mt-1 px-3 py-2 border rounded-xl text-xs min-h-[60px]"
                />
              </label>
            </div>

            <div className="flex gap-2 justify-end pt-3">
              <button
                disabled={busy}
                onClick={() => setSelectedCancel(null)}
                className="px-4 py-2 border text-xs font-bold rounded-xl hover:bg-neutral-100"
              >
                ยกเลิก
              </button>
              <button
                disabled={busy}
                onClick={() => handleProcessCancellation('reject')}
                className="px-4 py-2 bg-red-600 text-white text-xs font-bold rounded-xl hover:bg-red-700"
              >
                ปฏิเสธคำขอ
              </button>
              <button
                disabled={busy}
                onClick={() => handleProcessCancellation('approve')}
                className="px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl hover:bg-emerald-700"
              >
                อนุมัติยกเลิก+คืนเงิน
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
