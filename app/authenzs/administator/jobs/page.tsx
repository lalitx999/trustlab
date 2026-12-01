// app/authenzs/administator/jobs/page.tsx
'use client';

import { RecordFilters, useRecordFilters } from '@/components/workflow/RecordFilters';
import React, { useState, useEffect } from 'react';
import { X, ShieldCheck, ShieldX, ShieldQuestion, UserCog, ClipboardList, Loader2, ImageOff } from 'lucide-react';
import { api, API_BASE_URL } from '@/lib/api';
import { useToast } from '../layout';

export default function AdminJobsPage() {
  const { showToast } = useToast();
  const [jobs, setJobs] = useState<any[]>([]);
  const recordFilters = useRecordFilters('created_at');
  const visibleJobs = jobs.filter(recordFilters.matches);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [experts, setExperts] = useState<any[]>([]);

  // Approval Modal state
  const [modalJob, setModalJob] = useState<any | null>(null);
  const [modalExpertId, setModalExpertId] = useState('');
  const [modalStage, setModalStage] = useState<'pending' | 'in_progress'>('pending');
  const [modalResult, setModalResult] = useState<'authentic' | 'fake' | 'inconclusive'>('authentic');
  const [savingStage, setSavingStage] = useState(false);
  const [approving, setApproving] = useState(false);
  
  // Job Photos in modal state
  const [modalPhotos, setModalPhotos] = useState<any[]>([]);
  const [loadingPhotos, setLoadingPhotos] = useState(false);

  const resolvePhotoUrl = (url: string) => {
    if (!url) return '';
    if (url.includes('/public/uploads/')) {
      const relativePart = url.substring(url.indexOf('/public/uploads/'));
      return `${API_BASE_URL}${relativePart}`;
    }
    return url;
  };

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await api.get('jobs');
      setJobs(res.data || []);
    } catch (err: any) {
      setError(err.message || 'ไม่สามารถดึงข้อมูลประวัติการทำงานได้');
    } finally {
      setLoading(false);
    }
  };

  const fetchExperts = async () => {
    try {
      const res = await api.get('users');
      setExperts((res.data || []).filter((u: any) => u.is_active !== false));
    } catch (err) {
      console.error('Failed to load experts:', err);
    }
  };

  useEffect(() => {
    fetchJobs();
    fetchExperts();
  }, []);

  const openModal = async (job: any) => {
    setModalJob(job);
    
    // Fallback expert to current logged in user from localStorage
    let currentUserId = '';
    if (typeof window !== 'undefined') {
      try {
        const u = JSON.parse(localStorage.getItem('user') || '{}');
        if (u && u.user_id) currentUserId = String(u.user_id);
      } catch (e) {}
    }
    const match = experts.find(ex => ex.user_id === job.result_recorded_by || ex.full_name === job.expert_name || ex.username === job.expert_name);
    setModalExpertId(job.result_recorded_by ? String(job.result_recorded_by) : match ? String(match.user_id) : (job.expert_id ? String(job.expert_id) : currentUserId));
    setModalStage(job.status === 'in_progress' || job.status === 'completed' ? 'in_progress' : 'pending');
    setModalResult(job.result === 'fake' || job.result === 'inconclusive' ? job.result : 'authentic');
    
    // Fetch photos
    setModalPhotos([]);
    setLoadingPhotos(true);
    try {
      const res = await api.get(`jobs/${job.job_id}/photos`);
      setModalPhotos(res.data || []);
    } catch (err) {
      console.error('Failed to fetch job photos:', err);
    } finally {
      setLoadingPhotos(false);
    }
  };

  const closeModal = () => {
    if (savingStage || approving) return;
    setModalJob(null);
  };

  const handleSaveStage = async () => {
    if (!modalJob) return;
    if (!modalExpertId) {
      showToast('กรุณาเลือกผู้เชี่ยวชาญก่อนบันทึก', 'error');
      return;
    }
    try {
      setSavingStage(true);
      await api.put(`jobs/${modalJob.job_id}`, {
        expert_id: Number(modalExpertId),
        status: modalStage
      });
      showToast('บันทึกขั้นตอนตรวจสอบเรียบร้อย', 'success');
      await fetchJobs();
      setModalJob((prev: any) => prev ? { ...prev, status: modalStage, expert_id: Number(modalExpertId) } : prev);
    } catch (err: any) {
      showToast(`บันทึกขั้นตอนไม่สำเร็จ: ${err.message}`, 'error');
    } finally {
      setSavingStage(false);
    }
  };

  const handleApprove = async () => {
    if (!modalJob) return;
    if (!modalExpertId) {
      showToast('กรุณาเลือกผู้เชี่ยวชาญก่อน Approve', 'error');
      return;
    }
    try {
      setApproving(true);
      await api.put(`jobs/${modalJob.job_id}`, {
        expert_id: Number(modalExpertId),
        status: 'completed',
        result: modalResult,
        checked_at: new Date().toISOString().slice(0, 19).replace('T', ' ')
      });
      showToast('บันทึกผลตรวจสอบลงใบรับรองเรียบร้อย!', 'success');
      setModalJob(null);
      fetchJobs();
    } catch (err: any) {
      showToast(`บันทึกผลไม่สำเร็จ: ${err.message}`, 'error');
    } finally {
      setApproving(false);
    }
  };

  const resultBadge = (result: string) => {
    if (result === 'authentic') return { label: 'AUTHENTIC – ผ่านเกณฑ์', className: 'bg-emerald-50 text-emerald-800 border-emerald-200' };
    if (result === 'fake') return { label: 'NOT AUTHENTICATED – ไม่ผ่านเกณฑ์การรับรองความแท้', className: 'bg-red-50 text-red-800 border-red-200' };
    if (result === 'inconclusive') return { label: 'UNABLE TO AUTHENTICATE – ข้อมูลหรือผลตรวจไม่เพียงพอที่จะสรุป', className: 'bg-amber-50 text-amber-800 border-amber-200' };
    return { label: '-', className: 'bg-neutral-50 text-neutral-500 border-neutral-200' };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between select-none">
        <div>
          <h1 className="text-2xl font-black text-neutral-900 tracking-tight uppercase">Job Registry</h1>
          <p className="text-xs text-neutral-400 font-light">รายการและประวัติใบสั่งงานตรวจแบรนด์เนมทั้งหมดในระบบ</p>
        </div>
        <button onClick={fetchJobs} className="px-4 py-2 border border-neutral-200 hover:border-black text-neutral-700 hover:text-black rounded-xl text-xs font-bold bg-white transition-all">
          🔄 ดึงข้อมูลล่าสุด
        </button>
      </div>

      <RecordFilters filters={recordFilters} dateLabel="วันที่สร้างงาน" count={visibleJobs.length} total={jobs.length} unit="งาน" />
      {loading ? (
        <div className="bg-white border border-neutral-200 rounded-2xl p-12 text-center select-none shadow-sm">
          <span className="w-8 h-8 border-2 border-black border-t-transparent rounded-full animate-spin inline-block"></span>
          <p className="text-xs text-neutral-400 mt-2">กำลังดึงข้อมูลใบงานจาก SQL...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-2xl text-xs">
          ⚠ เกิดข้อผิดพลาด: {error}
        </div>
      ) : visibleJobs.length === 0 ? (
        <div className="bg-white border border-neutral-200 rounded-2xl p-12 text-center select-none shadow-sm">
          <p className="text-xs text-neutral-400">ไม่พบงานตามเงื่อนไขที่เลือก</p>
        </div>
      ) : (
        <div className="bg-white border border-neutral-200/80 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs divide-y divide-neutral-200/80">
              <thead className="bg-neutral-50 text-[10px] font-bold text-neutral-400 uppercase tracking-wider select-none">
                <tr>
                  <th className="px-6 py-4">Job ID</th>
                  <th className="px-6 py-4">ลูกค้า</th>
                  <th className="px-6 py-4">ยี่ห้อ / รุ่น</th>
                  <th className="px-6 py-4">คิวตรวจ</th>
                  <th className="px-6 py-4">ผู้ตรวจ</th>
                  <th className="px-6 py-4">ช่องทาง</th>
                  <th className="px-6 py-4">สถานะ</th>
                  <th className="px-6 py-4">ผลการตรวจ</th>
                  <th className="px-6 py-4 text-right">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 font-bold text-neutral-800">
                {visibleJobs.map((job) => (
                  <tr key={job.job_id} className="hover:bg-neutral-50/50 transition-colors">
                    <td className="px-6 py-4 font-black text-neutral-950">{job.job_id}</td>
                    <td className="px-6 py-4">{job.customer_name || `ID: ${job.customer_id}`}</td>
                    <td className="px-6 py-4">
                      <span className="font-black text-neutral-950">{job.brand_name || 'แบรนด์จำลอง'}</span> {job.model && `- ${job.model}`}
                    </td>
                    <td className="px-6 py-4 text-neutral-500 font-bold">{job.queue_no || '-'}</td>
                    <td className="px-6 py-4 text-neutral-700 font-medium">{job.expert_name || job.expert_source || '—'}</td>
                    <td className="px-6 py-4">
                      <span className="capitalize">{job.source === 'walk_in' ? 'Walk-in' : 'Booking'}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase border ${
                        job.status === 'completed'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : job.status === 'in_progress'
                          ? 'bg-sky-50 text-sky-800 border-sky-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}>
                        {job.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {job.status === 'completed' ? (
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase border ${resultBadge(job.result).className}`}>
                          {resultBadge(job.result).label}
                        </span>
                      ) : (
                        <span className="text-neutral-400 font-light italic">อยู่ระหว่างตรวจ</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => openModal(job)}
                        className="bg-black hover:bg-neutral-800 text-white px-3 py-1.5 rounded-lg text-[9px] font-bold transition-colors inline-flex items-center gap-1"
                      >
                        <ClipboardList className="w-3 h-3" />
                        {job.status === 'completed' ? 'ดู / แก้ไขผลตรวจ' : 'จัดการตรวจสอบ'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Approval Modal — assign expert, set queue/inspecting stage, submit final authenticity result */}
      {modalJob && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-md p-6 rounded-2xl shadow-xl border border-neutral-200/80 space-y-5 animate-scale-up text-neutral-850 text-xs font-bold max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-3 border-b border-neutral-100 select-none">
              <h3 className="text-sm font-black text-neutral-900 uppercase tracking-wide flex items-center gap-1.5">
                <ClipboardList className="w-4 h-4 text-black" />
                <span>ตรวจสอบสินค้า</span>
              </h3>
              <button
                onClick={closeModal}
                className="text-neutral-400 hover:text-black hover:bg-neutral-50 p-1.5 rounded-lg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Job detail panel */}
            <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-200/60 space-y-2.5 font-bold">
              <p className="text-[9px] text-neutral-400 uppercase tracking-wider mb-1">รายละเอียดใบงาน</p>
              <div className="flex justify-between">
                <span className="text-neutral-450 font-medium">Job ID:</span>
                <span className="text-neutral-900">{modalJob.job_id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-450 font-medium">ลูกค้า:</span>
                <span className="text-neutral-900">{modalJob.customer_name || `ID: ${modalJob.customer_id}`}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-450 font-medium">ยี่ห้อ / รุ่น:</span>
                <span className="text-neutral-900">{modalJob.brand_name || 'แบรนด์จำลอง'} {modalJob.model && `- ${modalJob.model}`}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-450 font-medium">คิวตรวจ:</span>
                <span className="text-neutral-900">{modalJob.queue_no || '-'}</span>
              </div>
              <div className="flex justify-between border-t border-neutral-200/60 pt-2">
                <span className="text-neutral-450 font-medium">ผู้ตรวจ:</span>
                <span className="text-neutral-900 font-bold text-emerald-800">{modalJob.expert_name || modalJob.expert_source || 'ยังไม่ได้ระบุผู้ตรวจ'}</span>
              </div>
            </div>

            {/* Photos gallery */}
            <div className="space-y-1.5 pt-2 border-t border-neutral-100">
              <label className="text-[9px] text-neutral-400 uppercase tracking-wider block">รูปถ่ายสินค้าที่อัปโหลดไว้</label>
              {loadingPhotos ? (
                <div className="flex items-center gap-1.5 py-4 justify-center text-neutral-400">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>กำลังดึงรูปภาพ...</span>
                </div>
              ) : modalPhotos.length === 0 ? (
                <p className="text-[10px] text-neutral-400 italic py-2">ไม่มีรูปถ่ายสินค้าอัปโหลดในใบงานนี้</p>
              ) : (
                <div className="grid grid-cols-4 gap-2">
                  {modalPhotos.map((photo) => {
                    const resolvedUrl = resolvePhotoUrl(photo.photo_url);
                    return (
                      <a
                        key={photo.photo_id}
                        href={resolvedUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="relative aspect-square border border-neutral-200 rounded-xl overflow-hidden bg-neutral-100 hover:border-black transition-all group block"
                      >
                        <img
                          src={resolvedUrl}
                          alt="product photo"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                      </a>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Stage selection: queue vs inspecting */}
            <div className="space-y-1.5">
              <label className="text-[9px] text-neutral-400 uppercase tracking-wider block">ขั้นตอนปัจจุบัน</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setModalStage('pending')}
                  className={`py-2 px-3 border rounded-xl transition-all ${
                    modalStage === 'pending' ? 'bg-black text-white border-black' : 'bg-white border-neutral-200 text-neutral-600 hover:border-black'
                  }`}
                >
                  อยู่ในคิว
                </button>
                <button
                  type="button"
                  onClick={() => setModalStage('in_progress')}
                  className={`py-2 px-3 border rounded-xl transition-all ${
                    modalStage === 'in_progress' ? 'bg-black text-white border-black' : 'bg-white border-neutral-200 text-neutral-600 hover:border-black'
                  }`}
                >
                  อยู่ในขั้นตอนตรวจสอบ
                </button>
              </div>
              <button
                type="button"
                onClick={handleSaveStage}
                disabled={savingStage}
                className="w-full mt-1 py-2 border border-neutral-200 hover:border-black text-neutral-700 hover:text-black rounded-xl bg-white transition-colors text-[10px] uppercase disabled:opacity-50 flex items-center justify-center gap-1.5"
              >
                {savingStage ? <Loader2 className="w-3 h-3 animate-spin" /> : null}
                บันทึกขั้นตอน (ยังไม่ Final)
              </button>
            </div>

            {/* Final authenticity result */}
            <div className="space-y-1.5 pt-2 border-t border-neutral-100">
              <label className="text-[9px] text-neutral-400 uppercase tracking-wider block">ผลการตรวจสอบ (Final)</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setModalResult('authentic')}
                  className={`py-2 px-2 border rounded-xl flex flex-col items-center gap-1 transition-all ${
                    modalResult === 'authentic' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white border-neutral-200 text-neutral-600 hover:border-emerald-600'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span className="text-[9px]">AUTHENTIC – ผ่านเกณฑ์</span>
                </button>
                <button
                  type="button"
                  onClick={() => setModalResult('fake')}
                  className={`py-2 px-2 border rounded-xl flex flex-col items-center gap-1 transition-all ${
                    modalResult === 'fake' ? 'bg-red-600 text-white border-red-600' : 'bg-white border-neutral-200 text-neutral-600 hover:border-red-600'
                  }`}
                >
                  <ShieldX className="w-4 h-4" />
                  <span className="text-[9px]">NOT AUTHENTICATED – ไม่ผ่านเกณฑ์การรับรองความแท้</span>
                </button>
                <button
                  type="button"
                  onClick={() => setModalResult('inconclusive')}
                  className={`py-2 px-2 border rounded-xl flex flex-col items-center gap-1 transition-all ${
                    modalResult === 'inconclusive' ? 'bg-amber-500 text-white border-amber-500' : 'bg-white border-neutral-200 text-neutral-600 hover:border-amber-500'
                  }`}
                >
                  <ShieldQuestion className="w-4 h-4" />
                  <span className="text-[9px]">UNABLE TO AUTHENTICATE – ข้อมูลหรือผลตรวจไม่เพียงพอที่จะสรุป</span>
                </button>
              </div>
            </div>

            {/* Expert assignment */}
            <div className="space-y-1.5 pt-2 border-t border-neutral-100">
              <label className="text-[9px] text-neutral-400 uppercase tracking-wider flex items-center gap-1">
                <UserCog className="w-3 h-3" />
                ผู้เชี่ยวชาญผู้ตรวจสอบ
              </label>
              <select
                value={modalExpertId}
                onChange={(e) => setModalExpertId(e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl h-10 px-3 text-xs text-black font-bold focus:outline-none focus:border-black transition-colors"
              >
                <option value="">-- เลือกผู้เชี่ยวชาญ --</option>
                {experts.map((ex) => (
                  <option key={ex.user_id || ex.id} value={ex.user_id || ex.id}>
                    {ex.full_name && ex.full_name.trim() !== '' ? `${ex.full_name} (${ex.username})` : (ex.username || `User #${ex.user_id}`)}
                  </option>
                ))}
              </select>
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-2 select-none font-bold">
              <button
                onClick={closeModal}
                className="flex-1 py-2.5 border border-neutral-200 hover:border-black text-neutral-600 hover:text-black rounded-xl bg-white transition-colors"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleApprove}
                disabled={approving}
                className="flex-1 py-2.5 bg-black hover:bg-neutral-850 text-white rounded-xl transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                {approving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ShieldCheck className="w-3.5 h-3.5" />}
                <span>Approve</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
