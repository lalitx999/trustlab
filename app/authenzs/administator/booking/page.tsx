// app/authenzs/administator/booking/page.tsx
'use client';

import { RecordFilters, useRecordFilters } from '@/components/workflow/RecordFilters';
import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

const MEMBER_BADGE_CONFIG: Record<string, { label: string; className: string; priority: number }> = {
  corporate: { label: 'Corporate', className: 'bg-emerald-100 text-emerald-800 border-emerald-300', priority: 1 },
  partner:   { label: 'Partner',   className: 'bg-sky-100 text-sky-800 border-sky-300',           priority: 2 },
  gold:      { label: 'Gold',      className: 'bg-amber-100 text-amber-800 border-amber-300',     priority: 3 },
  platinum:  { label: 'Platinum',  className: 'bg-violet-100 text-violet-800 border-violet-300',  priority: 4 },
  silver:    { label: 'Silver',    className: 'bg-slate-100 text-slate-700 border-slate-300',     priority: 5 },
  general:   { label: 'General',   className: 'bg-neutral-100 text-neutral-600 border-neutral-300', priority: 6 },
};

const SERVICE_LABEL: Record<string, { label: string; cls: string }> = {
  cert_15d:         { label: 'Cert 15 วัน',  cls: 'bg-blue-50 text-blue-800 border-blue-200' },
  cert_90d:         { label: 'Cert 90 วัน',  cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  photo_review:     { label: 'Photo Review', cls: 'bg-sky-50 text-sky-700 border-sky-200' },
  auth_certificate: { label: 'Auth + Cert',  cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  certificate_only: { label: 'Cert Only',    cls: 'bg-purple-50 text-purple-800 border-purple-200' },
  authentication:   { label: 'Auth Only',    cls: 'bg-sky-50 text-sky-800 border-sky-200' },
};

export default function AdminBookingPage() {
  const router = useRouter();
  const [bookings, setBookings] = useState<any[]>([]);
  const recordFilters = useRecordFilters('booking_date');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [memberFilter, setMemberFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [prioritySort, setPrioritySort] = useState(false);

  // Cancel modal
  const [cancelModal, setCancelModal] = useState<{ open: boolean; bookingId: number | null; bookingNum: string }>({ open: false, bookingId: null, bookingNum: '' });
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('bookings');
      setBookings(res.data || []);
    } catch (err: any) {
      setError(err.message || 'ไม่สามารถดึงข้อมูลรายการจองได้');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchBookings(); }, [fetchBookings]);

  const handleCheckIn = (booking: any) => {
    const bId = booking.id || booking.booking_id;
    router.push(`/authenzs/administator/walk-in?bookingId=${encodeURIComponent(bId)}`);
  };

  const openCancelModal = (booking: any) => {
    setCancelModal({ open: true, bookingId: booking.id, bookingNum: booking.booking_id });
    setCancelReason('');
  };

  const handleCancelConfirm = async () => {
    if (!cancelReason.trim()) { alert('กรุณาระบุเหตุผลการยกเลิก'); return; }
    setCancelling(true);
    try {
      const res = await api.put(`bookings/${cancelModal.bookingId}/cancel`, { cancel_reason: cancelReason, direct_cancel: true });
      setCancelModal({ open: false, bookingId: null, bookingNum: '' });
      alert(res.data?.message || 'ยกเลิกรายการเรียบร้อยแล้ว');
      fetchBookings();
    } catch (err: any) {
      alert('เกิดข้อผิดพลาด: ' + (err.message || 'ยกเลิกไม่สำเร็จ'));
    } finally {
      setCancelling(false);
    }
  };

  const filteredBookings = bookings
    .filter(b => {
      if (!recordFilters.matches(b)) return false;
      if (memberFilter !== 'all' && (b.member_badge || 'general') !== memberFilter) return false;
      if (statusFilter !== 'all' && b.status !== statusFilter) return false;
      return true;
    })
    .sort((a, b) => {
      if (!prioritySort) return 0;
      const pa = MEMBER_BADGE_CONFIG[a.member_badge || 'general']?.priority ?? 6;
      const pb = MEMBER_BADGE_CONFIG[b.member_badge || 'general']?.priority ?? 6;
      return pa - pb;
    });

  const priorityCounts = {
    corporate: bookings.filter(b => b.member_badge === 'corporate').length,
    partner: bookings.filter(b => b.member_badge === 'partner').length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 select-none">
        <div>
          <h1 className="text-2xl font-black text-neutral-900 tracking-tight uppercase">Booking List</h1>
          <p className="text-xs text-neutral-400 font-light">รายการจองคิวออนไลน์ส่งมาจากหน้าบ้าน</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {priorityCounts.corporate > 0 && (
            <span className="px-3 py-1 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-full text-[10px] font-bold">
              {priorityCounts.corporate} Corporate
            </span>
          )}
          {priorityCounts.partner > 0 && (
            <span className="px-3 py-1 bg-sky-50 border border-sky-200 text-sky-700 rounded-full text-[10px] font-bold">
              {priorityCounts.partner} Partner
            </span>
          )}
          <button onClick={fetchBookings} className="px-4 py-2 border border-neutral-200 hover:border-black text-neutral-700 hover:text-black rounded-xl text-xs font-bold bg-white transition-all">
            ↻ รีเฟรช
          </button>
        </div>
      </div>

      <RecordFilters filters={recordFilters} dateLabel="วันที่จอง" count={filteredBookings.length} total={bookings.length} />
      {/* Filters */}
      <div className="flex flex-wrap gap-2 items-center">
        <span className="text-[10px] font-bold text-neutral-400 uppercase">กรอง:</span>
        <select value={memberFilter} onChange={e => setMemberFilter(e.target.value)} className="border border-neutral-200 rounded-xl h-8 px-3 text-xs font-semibold bg-white focus:outline-none focus:border-black cursor-pointer">
          <option value="all">ทุกระดับสมาชิก</option>
          <option value="corporate">Corporate</option>
          <option value="partner">Partner</option>
          <option value="gold">Gold</option>
          <option value="platinum">Platinum</option>
          <option value="silver">Silver</option>
          <option value="general">General</option>
        </select>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="border border-neutral-200 rounded-xl h-8 px-3 text-xs font-semibold bg-white focus:outline-none focus:border-black cursor-pointer">
          <option value="all">ทุกสถานะ</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <button onClick={() => setPrioritySort(p => !p)} className={`h-8 px-3 rounded-xl text-xs font-bold border transition-all ${prioritySort ? 'bg-black text-white border-black' : 'border-neutral-200 text-neutral-600 bg-white hover:border-black'}`}>
          ⬆ {prioritySort ? 'Priority ON' : 'Priority Sort'}
        </button>
        <span className="text-[10px] text-neutral-400 ml-auto">{filteredBookings.length} รายการ</span>
      </div>

      {loading ? (
        <div className="bg-white border border-neutral-200 rounded-2xl p-12 text-center select-none shadow-sm">
          <span className="w-8 h-8 border-2 border-black border-t-transparent rounded-full animate-spin inline-block"></span>
          <p className="text-xs text-neutral-400 mt-2">กำลังดึงข้อมูล...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-2xl text-xs">⚠ เกิดข้อผิดพลาด: {error}</div>
      ) : filteredBookings.length === 0 ? (
        <div className="bg-white border border-neutral-200 rounded-2xl p-12 text-center select-none shadow-sm">
          <p className="text-xs text-neutral-400">ไม่พบรายการจองที่ตรงกับเงื่อนไข</p>
        </div>
      ) : (
        <div className="bg-white border border-neutral-200/80 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs divide-y divide-neutral-200/80">
              <thead className="bg-neutral-50 text-[10px] font-bold text-neutral-400 uppercase tracking-wider select-none">
                <tr>
                  <th className="px-5 py-4">Booking ID</th>
                  <th className="px-5 py-4">ลูกค้า / ระดับ</th>
                  <th className="px-5 py-4">สินค้า</th>
                  <th className="px-5 py-4">บริการ</th>
                  <th className="px-5 py-4">นัดหมาย</th>
                  <th className="px-5 py-4">สถานะ</th>
                  <th className="px-5 py-4 text-right">การกระทำ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 font-bold text-neutral-800">
                {filteredBookings.map((booking) => {
                  const badge = booking.member_badge || 'general';
                  const badgeCfg = MEMBER_BADGE_CONFIG[badge] || MEMBER_BADGE_CONFIG.general;
                  const isPriority = badge === 'corporate' || badge === 'partner';
                  const svcKey = booking.service_type || '';
                  const svcLabel = SERVICE_LABEL[svcKey] || { label: svcKey || 'N/A', cls: 'bg-neutral-100 text-neutral-600 border-neutral-200' };

                  return (
                    <tr key={booking.booking_id || booking.id} className={`hover:bg-neutral-50/50 transition-colors ${isPriority ? 'bg-emerald-50/20' : ''}`}>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          {isPriority && <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />}
                          <span className="text-neutral-950 font-black text-[11px]">{booking.booking_id}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="font-bold text-neutral-900">{booking.customer_name}</div>
                        <div className="text-[10px] text-neutral-400 font-medium mt-0.5">{booking.customer_phone}</div>
                        <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase border ${badgeCfg.className}`}>
                          {badgeCfg.label}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-neutral-950 font-black">{booking.brand_name || booking.brand}</span>
                        {booking.model && <span className="text-neutral-400 font-medium"> — {booking.model}</span>}
                        {booking.category && <div className="text-[10px] text-neutral-400 font-medium mt-0.5">{booking.category}</div>}
                      </td>
                      <td className="px-5 py-4">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase border ${svcLabel.cls}`}>{svcLabel.label}</span>
                      </td>
                      <td className="px-5 py-4">
                        <span className="block font-bold">{booking.booking_date}</span>
                        <span className="block text-[10px] text-neutral-400 font-light">{booking.time_slot ? booking.time_slot.slice(0, 5) + ' น.' : ''}</span>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase border ${
                          booking.status === 'confirmed' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' :
                          booking.status === 'completed' ? 'bg-neutral-100 text-neutral-600 border-neutral-300' :
                          booking.status === 'cancelled' ? 'bg-red-50 text-red-700 border-red-200' :
                                                           'bg-amber-50 text-amber-800 border-amber-200'
                        }`}>{booking.status}</span>
                        {booking.delivery_method === 'shipping' && booking.status === 'completed' && (
                          <span className="block mt-1 text-[9px] text-sky-600 font-semibold">📦 รอส่งพัสดุคืน</span>
                        )}
                        {booking.cancel_reason && (
                          <div className="mt-1 text-[9px] text-red-500 font-medium max-w-[140px] truncate" title={booking.cancel_reason}>
                            ยกเลิก: {booking.cancel_reason}
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {booking.status === 'pending' ? (
                            <>
                              <button onClick={() => handleCheckIn(booking)} className="bg-black hover:bg-neutral-800 text-white px-3 py-1.5 rounded-lg text-[10px] font-bold transition-colors whitespace-nowrap">
                                รับเครื่อง ➔
                              </button>
                              <button onClick={() => openCancelModal(booking)} className="border border-red-200 text-red-600 hover:bg-red-50 px-2 py-1.5 rounded-lg text-[10px] font-bold transition-colors">
                                ยกเลิก
                              </button>
                            </>
                          ) : booking.status === 'cancelled' ? (
                            <span className="text-[10px] font-bold text-red-500 bg-red-50 px-3 py-1.5 rounded-lg border border-red-100">ยกเลิกแล้ว</span>
                          ) : (
                            <span className="text-[10px] font-bold text-neutral-500 bg-neutral-100 px-3 py-1.5 rounded-lg border border-neutral-200">รับเรื่องแล้ว ✓</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      {cancelModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md mx-4 space-y-5">
            <div>
              <h3 className="text-lg font-black text-neutral-900 uppercase tracking-tight">ยืนยันการยกเลิก Booking</h3>
              <p className="text-xs text-neutral-500 mt-1">Booking ID: <span className="font-bold text-neutral-900">{cancelModal.bookingNum}</span></p>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-neutral-600 uppercase">เหตุผลการยกเลิก *</label>
              <textarea rows={4} value={cancelReason} onChange={e => setCancelReason(e.target.value)} className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-3 text-xs focus:outline-none focus:border-black resize-none" placeholder="เช่น ลูกค้าขอยกเลิก / ตรวจสอบไม่ได้ / สินค้าไม่เข้าเงื่อนไข..." />
            </div>
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl">
              <p className="text-[10px] text-amber-700 font-medium">⚠ สถานะจะอัปเดตเป็น Cancelled และบันทึกเหตุผลในระบบ</p>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={handleCancelConfirm} disabled={cancelling || !cancelReason.trim()} className="flex-1 bg-red-600 hover:bg-red-700 disabled:opacity-40 text-white py-3 rounded-xl text-xs font-bold transition-colors">
                {cancelling ? 'กำลังยกเลิก...' : 'ส่งคำขอยกเลิกให้ Admin'}
              </button>
              <button onClick={() => setCancelModal({ open: false, bookingId: null, bookingNum: '' })} className="px-6 py-3 border border-neutral-200 hover:border-black text-neutral-700 rounded-xl text-xs font-bold transition-colors">
                ปิด
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

