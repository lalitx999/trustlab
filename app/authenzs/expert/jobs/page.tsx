// app/authenzs/expert/jobs/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { api, API_BASE_URL } from '@/lib/api';

export default function ExpertJobsPage() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedJob, setSelectedJob] = useState<any | null>(null);

  // Lightbox Modal state for full-screen photo zoom & rotation
  const [activePhotoUrl, setActivePhotoUrl] = useState<string | null>(null);
  const [zoomScale, setZoomScale] = useState<number>(1.0);
  const [rotationDeg, setRotationDeg] = useState<number>(0);

  const openLightbox = (url: string) => {
    setActivePhotoUrl(url);
    setZoomScale(1.0);
    setRotationDeg(0);
  };

  const handleZoomIn = () => setZoomScale(prev => Math.min(Number((prev + 0.25).toFixed(2)), 4.0));
  const handleZoomOut = () => setZoomScale(prev => Math.max(Number((prev - 0.25).toFixed(2)), 0.5));
  const handleRotateLeft = () => setRotationDeg(prev => (prev - 90));
  const handleRotateRight = () => setRotationDeg(prev => (prev + 90));
  const handleReset = () => { setZoomScale(1.0); setRotationDeg(0); };

  // Workbench Form state
  const [submitting, setSubmitting] = useState(false);
  const [tagCode, setTagCode] = useState('');
  const [expertSource, setExpertSource] = useState('');
  const [result, setResult] = useState<string>('pending');
  const [jobStatus, setJobStatus] = useState<string>('in_progress');
  const [notes, setNotes] = useState('');
  const [staffPhotoBase64, setStaffPhotoBase64] = useState<string>('');

  const resolvePhotoUrl = (photoPath: string) => {
    if (!photoPath) return '';
    if (photoPath.startsWith('http')) return photoPath;
    const cleanPath = photoPath.startsWith('/') ? photoPath : `/${photoPath}`;
    return `${API_BASE_URL.replace(/\/api\/?$/, '')}${cleanPath}`;
  };

  const fetchJobs = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.get('jobs');
      const data = res.data || (Array.isArray(res) ? res : []);
      setJobs(data);
      if (data.length > 0 && !selectedJob) {
        setSelectedJob(data[0]);
        setResult(data[0].result || 'pending');
        setJobStatus(data[0].status || 'in_progress');
        setNotes(data[0].expert_instruction || '');
      }
    } catch (err: any) {
      setError(err.message || 'ไม่สามารถดึงข้อมูลรายการงานตรวจได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleSelectJob = (job: any) => {
    setSelectedJob(job);
    setTagCode(job.tag_code || '');
    setExpertSource(job.expert_source || '');
    setResult(job.result || 'pending');
    setJobStatus(job.status || 'in_progress');
    setNotes(job.expert_instruction || '');
    setStaffPhotoBase64('');
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setStaffPhotoBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitResult = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob) return;

    try {
      setSubmitting(true);
      // 1. Upload staff photo if provided
      if (staffPhotoBase64) {
        try {
          await api.post(`jobs/${selectedJob.id}/photos`, {
            photo: staffPhotoBase64,
            photo_type: 'staff'
          });
        } catch (photoErr) {
          console.warn("Photo upload notice:", photoErr);
        }
      }

      // 2. Update job status & result
      await api.put(`jobs/${selectedJob.id}`, {
        tag_code: tagCode,
        expert_source: expertSource,
        status: jobStatus,
        result: result,
        expert_instruction: notes
      });

      // 3. Issue certificate if authentic and completed
      if (result === 'authentic' && jobStatus === 'completed' && selectedJob.service_package !== 'photo_review') {
        try {
          await api.post('certificates', {
            job_id: selectedJob.id,
            cert_status: 'authentic'
          });
        } catch (certErr) {
          // Cert may already exist automatically
        }
      }

      alert('บันทึกผลการตรวจวิเคราะห์สำเร็จ!');
      fetchJobs();
    } catch (err: any) {
      alert(`ไม่สามารถบันทึกผลการตรวจได้: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  // Filter jobs
  const filteredJobs = jobs.filter((j) => {
    const matchesStatus = filterStatus === 'all' || j.status === filterStatus;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      (j.queue_no && j.queue_no.toLowerCase().includes(q)) ||
      (j.brand && j.brand.toLowerCase().includes(q)) ||
      (j.model && j.model.toLowerCase().includes(q)) ||
      (j.customer_name && j.customer_name.toLowerCase().includes(q)) ||
      (j.serial_number && j.serial_number.toLowerCase().includes(q));

    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6 font-sans">
      
      {/* Top Filter Bar & Search (Light Theme) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-neutral-200/80 p-4 rounded-2xl shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider mr-2">สถานะงาน:</span>
          <button
            onClick={() => setFilterStatus('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              filterStatus === 'all'
                ? 'bg-black text-white shadow-xs'
                : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
            }`}
          >
            ทั้งหมด ({jobs.length})
          </button>
          <button
            onClick={() => setFilterStatus('pending')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              filterStatus === 'pending'
                ? 'bg-amber-500 text-white shadow-xs'
                : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
            }`}
          >
            รอดำเนินการ ({jobs.filter((j) => j.status === 'pending').length})
          </button>
          <button
            onClick={() => setFilterStatus('in_progress')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              filterStatus === 'in_progress'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
            }`}
          >
            กำลังตรวจ ({jobs.filter((j) => j.status === 'in_progress').length})
          </button>
          <button
            onClick={() => setFilterStatus('completed')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              filterStatus === 'completed'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
            }`}
          >
            เสร็จสิ้น ({jobs.filter((j) => j.status === 'completed').length})
          </button>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ค้นหาเลขคิว, แบรนด์, รุ่น, ลูกค้า..."
            className="bg-neutral-50 border border-neutral-200 focus:border-black focus:bg-white rounded-xl px-4 py-2 text-xs text-neutral-900 placeholder-neutral-400 focus:outline-none w-full md:w-64 transition-all"
          />
          <button
            onClick={fetchJobs}
            className="px-3.5 py-2 bg-neutral-900 hover:bg-black text-white rounded-xl text-xs font-bold transition-all shrink-0"
          >
            อัปเดต
          </button>
        </div>
      </div>

      {loading ? (
        <div className="bg-white border border-neutral-200/80 rounded-3xl p-16 text-center shadow-xs select-none">
          <span className="w-10 h-10 border-3 border-black border-t-transparent rounded-full animate-spin inline-block"></span>
          <p className="text-xs text-neutral-400 mt-4 font-bold tracking-wide">กำลังโหลดคิวงานตรวจวิเคราะห์จาก SQL Database...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-2xl text-xs font-bold">
          เกิดข้อผิดพลาด: {error}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Column: Job Queue List with Image Preview Thumbnails (5 cols) */}
          <div className="lg:col-span-5 space-y-3 max-h-[850px] overflow-y-auto pr-1">
            <h2 className="text-xs font-black uppercase tracking-wider text-neutral-400 px-1">
              คิวงานตรวจในระบบ ({filteredJobs.length} รายการ)
            </h2>
            {filteredJobs.length === 0 ? (
              <div className="bg-white border border-neutral-200/80 rounded-2xl p-8 text-center text-xs text-neutral-400 shadow-xs">
                ไม่พบคิวงานตามเงื่อนไขที่เลือก
              </div>
            ) : (
              filteredJobs.map((job) => {
                const isSelected = selectedJob?.id === job.id;
                const firstPhoto = job.photos && job.photos.length > 0 ? resolvePhotoUrl(job.photos[0].photo) : null;

                return (
                  <div
                    key={job.id}
                    onClick={() => handleSelectJob(job)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer select-none space-y-3 ${
                      isSelected
                        ? 'bg-white border-black shadow-md ring-2 ring-black/10'
                        : 'bg-white border-neutral-200/80 hover:border-neutral-400 hover:shadow-xs'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      
                      {/* Photo Thumbnail */}
                      <div className="w-16 h-16 rounded-xl bg-neutral-100 border border-neutral-200/80 overflow-hidden shrink-0 flex items-center justify-center relative">
                        {firstPhoto ? (
                          <img
                            src={firstPhoto}
                            alt={job.model}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLElement).style.display = 'none';
                            }}
                          />
                        ) : (
                          <span className="text-[9px] font-bold text-neutral-400 uppercase text-center px-1">NO IMAGE</span>
                        )}
                        {job.photos && job.photos.length > 0 && (
                          <span className="absolute bottom-1 right-1 bg-black/75 text-white text-[8px] font-black px-1.5 py-0.2 rounded-md">
                            {job.photos.length} รูป
                          </span>
                        )}
                      </div>

                      {/* Job Info Details */}
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-sm font-black text-neutral-950">
                            {job.queue_no || job.job_id || `JOB-${job.id}`}
                          </span>
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase border ${
                            job.status === 'completed'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : job.status === 'in_progress'
                              ? 'bg-blue-50 text-blue-800 border-blue-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}>
                            {job.status === 'completed' ? 'เสร็จสิ้น' : job.status === 'in_progress' ? 'กำลังตรวจ' : 'รอดำเนินการ'}
                          </span>
                        </div>

                        <div className="text-xs font-black text-neutral-900 truncate">
                          {job.brand_name || job.brand} <span className="font-normal text-neutral-500">{job.model}</span>
                        </div>
                        <div className="text-[11px] text-neutral-500 font-medium truncate">
                          ลูกค้า: {job.customer_name || 'ลูกค้าทั่วไป'} | {job.category_name || job.category || '-'}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-neutral-400 border-t border-neutral-100 pt-2 font-mono">
                      <span>Serial: {job.serial_number || '-'}</span>
                      <span className={`font-bold uppercase ${
                        job.result === 'authentic'
                          ? 'text-[#B8860B]'
                          : job.result === 'fake'
                          ? 'text-red-600'
                          : 'text-neutral-500'
                      }`}>
                        RESULT: {job.result ? job.result : 'PENDING'}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Right Column: Expert Inspection Workbench & Photo Gallery (7 cols) */}
          <div className="lg:col-span-7">
            {selectedJob ? (
              <div className="bg-white border border-neutral-200/90 rounded-3xl p-6 md:p-8 space-y-6 shadow-lg sticky top-24">
                
                {/* Workbench Header */}
                <div className="border-b border-neutral-200 pb-4 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-black text-neutral-400 uppercase tracking-widest block">EXPERT WORKBENCH</span>
                    <h2 className="text-xl font-black text-neutral-950 uppercase tracking-tight mt-0.5">
                      {selectedJob.brand_name || selectedJob.brand} {selectedJob.model}
                    </h2>
                    <p className="text-xs text-neutral-500 font-mono mt-1">
                      QUEUE: <span className="text-neutral-950 font-bold">{selectedJob.queue_no || selectedJob.job_id}</span> | SERIAL: <span className="text-neutral-950 font-bold">{selectedJob.serial_number || '-'}</span>
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-black uppercase border ${
                    result === 'authentic'
                      ? 'bg-amber-50 text-[#B8860B] border-amber-200'
                      : result === 'fake'
                      ? 'bg-red-50 text-red-700 border-red-200'
                      : 'bg-neutral-100 text-neutral-700 border-neutral-200'
                  }`}>
                    {result === 'authentic' ? 'AUTHENTIC (แท้)' : result === 'fake' ? 'FAKE (ปลอม)' : 'PENDING REVIEW'}
                  </span>
                </div>

                {/* Photo Gallery Grid */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black text-neutral-400 uppercase tracking-wider block">
                      รูปภาพถ่ายตรวจชิ้นงาน ({selectedJob.photos?.length || 0} ภาพ) - คลิกเพื่อขยายดูจุดตรวจ
                    </span>
                  </div>
                  {selectedJob.photos && selectedJob.photos.length > 0 ? (
                    <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5 bg-neutral-50 p-3 rounded-2xl border border-neutral-200/80">
                      {selectedJob.photos.map((photoObj: any, pIdx: number) => {
                        const fullUrl = resolvePhotoUrl(photoObj.photo);
                        return (
                          <div
                            key={photoObj.id || pIdx}
                            onClick={() => openLightbox(fullUrl)}
                            className="w-full aspect-square rounded-xl bg-white border border-neutral-200 overflow-hidden cursor-pointer hover:border-black transition-all hover:scale-105 shadow-xs relative group"
                          >
                            <img
                              src={fullUrl}
                              alt={`Inspection Photo ${pIdx + 1}`}
                              className="w-full h-full object-cover"
                            />
                            <span className="absolute bottom-1 left-1 bg-black/70 text-white text-[8px] font-bold px-1 rounded uppercase">
                              {photoObj.photo_type || 'photo'}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="bg-neutral-50 border border-neutral-200/80 rounded-2xl p-4 text-center text-xs text-neutral-400 font-medium">
                      ไม่มีรูปภาพแนบในใบงานนี้ สามารถอัปโหลดรูปถ่ายไมโครสโคปเพิ่มเติมด้านล่างได้ครับ
                    </div>
                  )}
                </div>

                {/* Details Breakdown */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-neutral-50 p-4 rounded-2xl border border-neutral-200/80 text-xs">
                  <div>
                    <span className="text-[9px] font-bold text-neutral-400 uppercase block">ประเภทสินค้า</span>
                    <span className="text-neutral-900 font-bold">{selectedJob.category_name || selectedJob.category || '-'}</span>
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-neutral-400 uppercase block">วัสดุ & สี</span>
                    <span className="text-neutral-900 font-bold">{selectedJob.material || '-'} / {selectedJob.color || '-'}</span>
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-neutral-400 uppercase block">อุปกรณ์ที่มาด้วย</span>
                    <span className="text-neutral-900 font-bold">{selectedJob.accessories || '-'}</span>
                  </div>
                  <div className="col-span-2 sm:col-span-3 border-t border-neutral-200/60 pt-2">
                    <span className="text-[9px] font-bold text-neutral-400 uppercase block">หมายเหตุจากหน้าร้าน</span>
                    <span className="text-neutral-800 font-medium">{selectedJob.notes || 'ไม่มีหมายเหตุเพิ่มเติม'}</span>
                  </div>
                </div>

                {/* Form Action */}
                <form onSubmit={handleSubmitResult} className="space-y-5">
              <div className="grid gap-3 p-4 md:grid-cols-2"><label className="text-sm">เลขแท็ก (งานตรวจจริงที่ผ่าน)<input className="w-full rounded-lg border p-2" value={tagCode} onChange={e => setTagCode(e.target.value)} /></label><label className="text-sm">ผู้ให้ผลตรวจ / แหล่งอ้างอิง<input className="w-full rounded-lg border p-2" value={expertSource} onChange={e => setExpertSource(e.target.value)} /></label></div>
                  
                  {/* Authenticity Result Selector */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-neutral-400 uppercase tracking-wider block">
                      ผลการตรวจวิเคราะห์ความแท้จริง (Authenticity Result) *
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      <button
                        type="button"
                        onClick={() => setResult('authentic')}
                        className={`p-3.5 rounded-2xl border text-center font-bold text-xs transition-all ${
                          result === 'authentic'
                            ? 'bg-amber-500 text-white border-amber-600 shadow-sm ring-2 ring-amber-500/20'
                            : 'bg-white text-neutral-700 border-neutral-200 hover:border-neutral-400'
                        }`}
                      >
                        <div className="text-sm font-black">AUTHENTIC</div>
                        <div className="text-[9px] font-normal opacity-90 mt-0.5">ยืนยันเป็นของแท้</div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setResult('fake')}
                        className={`p-3.5 rounded-2xl border text-center font-bold text-xs transition-all ${
                          result === 'fake'
                            ? 'bg-red-600 text-white border-red-700 shadow-sm ring-2 ring-red-600/20'
                            : 'bg-white text-neutral-700 border-neutral-200 hover:border-neutral-400'
                        }`}
                      >
                        <div className="text-sm font-black">FAKE / REPLICA</div>
                        <div className="text-[9px] font-normal opacity-90 mt-0.5">ยืนยันเป็นของปลอม</div>
                      </button>

                      <button
                        type="button"
                        onClick={() => { window.location.href = '/authenzs/administator/booking'; }}
                        className={`p-3.5 rounded-2xl border text-center font-bold text-xs transition-all ${
                          result === 'inconclusive'
                            ? 'bg-neutral-800 text-white border-black shadow-sm ring-2 ring-black/20'
                            : 'bg-white text-neutral-700 border-neutral-200 hover:border-neutral-400'
                        }`}
                      >
                        <div className="text-sm font-black">INCONCLUSIVE</div>
                        <div className="text-[9px] font-normal opacity-90 mt-0.5">ไม่สามารถระบุได้</div>
                      </button>
                    </div>
                  </div>

                  {/* Status & Staff Photo Upload */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-neutral-400 uppercase tracking-wider block">
                        สถานะใบงานในระบบ (Job Status)
                      </label>
                      <select
                        value={jobStatus}
                        onChange={(e) => setJobStatus(e.target.value)}
                        className="w-full bg-white border border-neutral-200 rounded-xl h-11 px-4 text-xs text-neutral-900 focus:outline-none focus:border-black font-medium"
                      >
                        <option value="in_progress">กำลังตรวจวิเคราะห์ (In Progress)</option>
                        <option value="completed">เสร็จสิ้นสมบูรณ์ (Completed)</option>
                        <option value="pending">รอดำเนินการ (Pending)</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-neutral-400 uppercase tracking-wider block">
                        แนบภาพซูมไมโครสโคปเพิ่มเติม (Staff Detail Photo)
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-xs text-neutral-600 file:bg-black file:text-white file:border-0 file:rounded-lg file:px-3 file:py-1 file:text-xs file:font-bold file:mr-2 cursor-pointer"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-neutral-400 uppercase tracking-wider block">
                      บันทึกข้อสรุปการตรวจวิเคราะห์ของผู้เชี่ยวชาญ (Expert Inspection Notes)
                    </label>
                    <textarea
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="บันทึกรายละเอียดจุดตรวจ เช่น ฝีเข็มเย็บ, โลโก้ปั๊ม, Date Code, หัวซิป หรือวัสดุเพื่อลงบันทึกในระบบ..."
                      className="w-full bg-white border border-neutral-200 rounded-xl p-4 text-xs text-neutral-900 placeholder-neutral-400 focus:outline-none focus:border-black leading-relaxed"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-black hover:bg-neutral-800 disabled:bg-neutral-300 text-white py-4 rounded-2xl text-xs font-black uppercase tracking-widest transition-all shadow-md flex items-center justify-center gap-2"
                  >
                    {submitting ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                        <span>กำลังบันทึกผลการตรวจ...</span>
                      </>
                    ) : (
                      <span>บันทึกผลการตรวจ & ออกใบรับรอง</span>
                    )}
                  </button>
                </form>
              </div>
            ) : (
              <div className="bg-white border border-neutral-200/80 rounded-3xl p-16 text-center text-xs text-neutral-400 shadow-xs">
                เลือกรายการคิวงานตรวจทางด้านซ้ายเพื่อดำเนินการ
              </div>
            )}
          </div>
        </div>
      )}

      {/* Lightbox High-Res Photo Modal with Zoom & Rotate Controls */}
      {activePhotoUrl && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex flex-col items-center justify-between p-4 md:p-6 select-none overflow-hidden">
          {/* Top Control Toolbar */}
          <div className="w-full max-w-5xl flex flex-wrap items-center justify-between gap-3 bg-neutral-900/90 border border-neutral-700/80 px-4 py-2.5 rounded-2xl backdrop-blur-lg z-10 shadow-2xl">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-black text-amber-400 uppercase tracking-widest mr-2 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
                EXPERT PHOTO INSPECTOR
              </span>
              <span className="text-[10px] font-mono text-neutral-400 bg-neutral-800 px-2.5 py-1 rounded-lg border border-neutral-700">
                ZOOM: <strong className="text-white">{Math.round(zoomScale * 100)}%</strong>
              </span>
              <span className="text-[10px] font-mono text-neutral-400 bg-neutral-800 px-2.5 py-1 rounded-lg border border-neutral-700">
                ROTATE: <strong className="text-white">{((rotationDeg % 360) + 360) % 360}°</strong>
              </span>
            </div>

            {/* Interactive Buttons */}
            <div className="flex items-center flex-wrap gap-1.5">
              <button
                type="button"
                onClick={handleZoomIn}
                className="px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 active:bg-neutral-600 text-white rounded-xl text-xs font-bold transition-all border border-neutral-700 flex items-center gap-1"
                title="ซูมเข้า (+25%)"
              >
                🔍+ ซูมเข้า
              </button>
              <button
                type="button"
                onClick={handleZoomOut}
                className="px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 active:bg-neutral-600 text-white rounded-xl text-xs font-bold transition-all border border-neutral-700 flex items-center gap-1"
                title="ซูมออก (-25%)"
              >
                🔍- ซูมออก
              </button>
              <button
                type="button"
                onClick={handleRotateLeft}
                className="px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 active:bg-neutral-600 text-white rounded-xl text-xs font-bold transition-all border border-neutral-700 flex items-center gap-1"
                title="หมุนซ้าย 90°"
              >
                ↺ หมุนซ้าย -90°
              </button>
              <button
                type="button"
                onClick={handleRotateRight}
                className="px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 active:bg-neutral-600 text-white rounded-xl text-xs font-bold transition-all border border-neutral-700 flex items-center gap-1"
                title="หมุนขวา 90°"
              >
                ↻ หมุนขวา +90°
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-xl text-xs font-bold transition-all border border-neutral-700"
                title="รีเซ็ตตำแหน่งภาพ"
              >
                🔄 รีเซ็ต
              </button>
              <button
                type="button"
                onClick={() => setActivePhotoUrl(null)}
                className="px-3.5 py-1.5 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold transition-all ml-2 shadow-sm"
              >
                ✕ ปิด (Close)
              </button>
            </div>
          </div>

          {/* Image Display Area with Mouse Wheel Zooming */}
          <div
            onWheel={(e) => {
              if (e.deltaY < 0) handleZoomIn();
              else handleZoomOut();
            }}
            className="flex-1 w-full flex items-center justify-center overflow-hidden p-4 relative"
          >
            <img
              src={activePhotoUrl}
              alt="High-Res Inspection Photo"
              style={{
                transform: `scale(${zoomScale}) rotate(${rotationDeg}deg)`,
                transition: 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                transformOrigin: 'center center'
              }}
              className="max-w-[85vw] max-h-[75vh] object-contain rounded-2xl shadow-2xl border border-white/10 pointer-events-auto"
            />
          </div>

          {/* Bottom Help Bar */}
          <div className="text-[10px] text-neutral-400 font-mono tracking-wider bg-neutral-900/80 px-4 py-1.5 rounded-full border border-neutral-800 z-10">
            💡 ใช้ลูกกลิ้งเมาส์ (Scroll Wheel) ซูมเข้า-ออกได้อิสระ | กดปุ่มเพื่อหมุนภาพตรวจสอบจุดสำคัญ
          </div>
        </div>
      )}
    </div>
  );
}
