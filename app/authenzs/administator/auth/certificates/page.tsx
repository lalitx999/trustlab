// app/authenzs/administator/auth/certificates/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, Printer, Download, Send, Copy, Calendar, User,
  MapPin, Database, Award, ShieldCheck, CheckCircle2, History, AlertTriangle,
  Check, Eye, Trash2, Mail, MessageCircle, Link2, Plus, ArrowLeftRight, FileText, Ban, Loader2, X, ImageOff, Pencil
} from 'lucide-react';
import { api, API_BASE_URL } from '@/lib/api';
import { useToast } from '../../layout';

const serviceNames: Record<string, string> = {
  cert_15d: 'ตรวจสินค้า + ใบรับรอง 15 วัน + แท็ก',
  cert_90d: 'ตรวจสินค้า + ใบรับรอง 90 วัน + แท็ก',
  photo_review: 'Photo Review — ตรวจผ่านรูปภาพ'
};

function formatDateThai(dt: string | undefined | null) {
  if (!dt) return '-';
  try {
    const d = new Date(dt);
    if (isNaN(d.getTime())) return dt;
    const thaiMonths = [
      'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
      'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
    ];
    const day = String(d.getDate()).padStart(2, '0');
    const month = thaiMonths[d.getMonth()];
    const year = d.getFullYear() + 543;
    const hour = String(d.getHours()).padStart(2, '0');
    const min = String(d.getMinutes()).padStart(2, '0');
    return `${day} ${month} ${year} ${hour}:${min}`;
  } catch {
    return dt;
  }
}

export default function AdminCertificatesPage() {

  const { showToast } = useToast();
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Selected Certificate Detail state
  const [selectedCert, setSelectedCert] = useState<any | null>(null);

  // Modal State for Sending Email / LINE
  const [showSendModal, setShowSendModal] = useState(false);
  const [sendMethod, setSendMethod] = useState<'Email' | 'LINE'>('Email');
  const [customRecipient, setCustomRecipient] = useState('');

  // Modal State for Revoking Certificate
  const [showRevokeModal, setShowRevokeModal] = useState(false);
  const [revokeReason, setRevokeReason] = useState('Revoked by administrator');

  // Dynamic Sending logs array
  const [sendLogs, setSendLogs] = useState<any[]>([]);
  const [certPhotos, setCertPhotos] = useState<string[]>([]);
  const [allJobPhotos, setAllJobPhotos] = useState<any[]>([]);
  const [selectedPhotoIds, setSelectedPhotoIds] = useState<number[]>([]);
  const [savingPhotos, setSavingPhotos] = useState(false);

  // Edit Certificate Code State
  const [editingCertCode, setEditingCertCode] = useState(false);
  const [newCertCode, setNewCertCode] = useState('');
  const [savingCertCode, setSavingCertCode] = useState(false);

  const handleUpdateCertCode = async () => {
    if (!selectedCert || !selectedCert.cert_id) return;
    const trimmed = newCertCode.trim();
    if (!trimmed) {
      showToast('กรุณาระบุเลขใบเซอร์', 'error');
      return;
    }
    if (trimmed === selectedCert.cert_id) {
      setEditingCertCode(false);
      return;
    }
    try {
      setSavingCertCode(true);
      await api.put(`certificates/${selectedCert.cert_id}`, { cert_code: trimmed });
      showToast('แก้ไขเลขใบเซอร์เรียบร้อยแล้ว', 'success');
      const updatedCode = trimmed;
      setEditingCertCode(false);
      setSelectedCert((prev: any) => prev ? { ...prev, cert_id: updatedCode } : null);
      await fetchCerts();
    } catch (err: any) {
      const msg = err.response?.data?.error || err.message || 'ไม่สามารถแก้ไขเลขใบเซอร์ได้';
      showToast(msg, 'error');
    } finally {
      setSavingCertCode(false);
    }
  };

  const fetchCerts = async () => {
    try {
      setLoading(true);
      const res = await api.get('jobs');
      // Only jobs that finished the authenticity approval step (Job List modal Approve
      // action sets status: 'completed' + a result) are eligible to show a certificate —
      // skipping that step must mean no data appears here.
      const filtered = (res.data || [])
        .filter((j: any) => j.status === 'completed' && !!j.result)
        .map((j: any) => {
        let formattedDate = '';
        const dt = j.updated_at || j.created_at;
        if (dt) {
          try {
            const dateObj = new Date(dt);
            const thaiMonths = [
              'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
              'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
            ];
            const day = String(dateObj.getDate()).padStart(2, '0');
            const month = thaiMonths[dateObj.getMonth()];
            const year = dateObj.getFullYear() + 543;
            const hour = String(dateObj.getHours()).padStart(2, '0');
            const min = String(dateObj.getMinutes()).padStart(2, '0');
            formattedDate = `${day} ${month} ${year} ${hour}:${min}`;
          } catch (e) {
            formattedDate = dt;
          }
        }

        return {
          ...j,
          cert_id: j.certificate_id || null,
          booking_id: j.booking_id || '',
          queue_no: j.queue_no || '',
          issue_date: formattedDate || '-',
          material: j.material || '',
          color: j.color || '',
          accessories: j.accessories || '',
          expert_name: j.expert_name || 'สถาบันตรวจวิเคราะห์ TRUST LAB (Senior Specialist)',
          location: j.branch_name || 'สาขาหลัก (Headquarters - Bangkok)',
          status: j.cert_status === 'revoked' ? 'revoked' : (j.cert_status === 'expired' ? 'expired' : 'issued'),
          customer_name: j.customer_name || '',
          customer_phone: j.customer_phone || '',
          customer_email: j.customer_email || '',
          customer_line: j.customer_line || ''
        };
      });
      setJobs(filtered);
      
      // Update selectedCert with the fresh dynamic backend data on reload/revoke
      if (selectedCert) {
        const freshCert = filtered.find((c: any) => c.job_id === selectedCert.job_id);
        if (freshCert) {
          setSelectedCert(freshCert);
        }
      } else if (filtered.length > 0) {
        // Default select first item
        setSelectedCert(filtered[0]);
      }
    } catch (err: any) {
      showToast(`ไม่สามารถโหลดรายการใบรับรอง: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCerts();
  }, []);

  useEffect(() => {
    const fetchCertData = async () => {
      if (!selectedCert || !selectedCert.cert_id) {
        setSendLogs([]);
        setCertPhotos([]);
        setAllJobPhotos([]);
        setSelectedPhotoIds([]);
        return;
      }
      try {
        // Fetch send logs
        const resLogs = await api.get(`certificates/${selectedCert.cert_id}/send-logs`);
        const rawLogs = resLogs.data || [];
        const formattedLogs = rawLogs.map((l: any) => ({
          type: (l.method || 'email').toUpperCase() === 'LINE' ? 'LINE' : 'Email',
          recipient: l.recipient,
          time: formatDateThai(l.sent_at),
          status: l.status
        }));
        setSendLogs(formattedLogs);

        // Fetch details from the authenticated certificates endpoint
        const resCert = await api.get(`certificates/${selectedCert.cert_id}`);
        const certDetail = resCert.data || {};
        
        const resolvePhotoUrl = (url: string) => {
          if (!url) return '';
          if (url.includes('/public/uploads/')) {
            const relativePart = url.substring(url.indexOf('/public/uploads/'));
            return `${API_BASE_URL}${relativePart}`;
          }
          if (url.startsWith('/media/')) {
            const domain = API_BASE_URL.replace(/\/api\/?$/, '');
            return `${domain}${url}`;
          }
          return url;
        };

        const rawPhotos: string[] = certDetail.photos || [];
        setCertPhotos(rawPhotos.filter(Boolean).map(resolvePhotoUrl));

        const resolvedPhotos = certDetail.all_photos || [];
        setAllJobPhotos(resolvedPhotos);

        // Extract selected photo IDs
        const selected = resolvedPhotos
          .filter((p: any) => p.selected_for_cert === 1)
          .sort((a: any, b: any) => (a.display_order || 0) - (b.display_order || 0))
          .map((p: any) => p.photo_id);

        if (selected.length > 0) {
          setSelectedPhotoIds(selected);
        } else {
          // Fallback to first 3 staff-sourced photos
          const fallback = resolvedPhotos
            .filter((p: any) => p.source === 'staff')
            .slice(0, 3)
            .map((p: any) => p.photo_id);
          setSelectedPhotoIds(fallback);
        }
      } catch (err) {
        console.error('Failed to fetch certificate details:', err);
        setSendLogs([]);
        setCertPhotos([]);
        setAllJobPhotos([]);
        setSelectedPhotoIds([]);
      }
    };
    fetchCertData();
  }, [selectedCert?.cert_id]);

  const handleTogglePhoto = (photoId: number) => {
    setSelectedPhotoIds(prev => {
      if (prev.includes(photoId)) {
        return prev.filter(id => id !== photoId);
      } else {
        if (prev.length >= 3) {
          showToast('สามารถเลือกรูปภาพได้สูงสุด 3 ภาพเท่านั้น', 'error');
          return prev;
        }
        return [...prev, photoId];
      }
    });
  };

  const handleUploadNewPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const filesArray = Array.from(e.target.files);
      const base64s: string[] = [];
      
      const readAsBase64 = (file: File): Promise<string> => {
        return new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.readAsDataURL(file);
        });
      };
      
      try {
        setSavingPhotos(true);
        for (const file of filesArray) {
          const b64 = await readAsBase64(file);
          base64s.push(b64);
        }
        
        await api.post(`jobs/${selectedCert.job_id}/photos`, {
          photos: base64s,
          stage: 'inspecting'
        });
        
        showToast('อัปโหลดรูปภาพใหม่สำเร็จ', 'success');
        
        // Re-fetch certificate details to refresh the gallery
        const resCert = await api.get(`certificates/${selectedCert.cert_id}`);
        const certDetail = resCert.data || {};
        setAllJobPhotos(certDetail.all_photos || []);
      } catch (err: any) {
        showToast(`อัปโหลดรูปภาพไม่สำเร็จ: ${err.message || err}`, 'error');
      } finally {
        setSavingPhotos(false);
      }
    }
  };

  const handleSavePhotoArrangement = async () => {
    if (selectedPhotoIds.length === 0) {
      showToast('กรุณาเลือกรูปภาพอย่างน้อย 1 ภาพ', 'error');
      return;
    }
    
    try {
      setSavingPhotos(true);
      await api.post(`certificates/${selectedCert.cert_id}/photos`, {
        photo_ids: selectedPhotoIds
      });
      showToast('บันทึกการเลือกรูปภาพใบเสร็จเสร็จสมบูรณ์', 'success');
      
      // Update local state certPhotos to reflect the new layout
      const resCert = await api.get(`certificates/${selectedCert.cert_id}`);
      const certDetail = resCert.data || {};
      
      const resolvePhotoUrl = (url: string) => {
        if (!url) return '';
        if (url.includes('/public/uploads/')) {
          const relativePart = url.substring(url.indexOf('/public/uploads/'));
          return `${API_BASE_URL}${relativePart}`;
        }
        return url;
      };

      const rawPhotos: string[] = certDetail.photos || [];
      setCertPhotos(rawPhotos.filter(Boolean).map(resolvePhotoUrl));
    } catch (err: any) {
      showToast(`บันทึกไม่สำเร็จ: ${err.message || err}`, 'error');
    } finally {
      setSavingPhotos(false);
    }
  };

  // Action 1: Same-Origin Blob Printing (Resolves iframe CORS print error)
  const handlePrint = async (certId: string) => {
    try {
      showToast('กำลังจัดเตรียมและดาวน์โหลดหน้าใบเสร็จเพื่อพิมพ์...', 'info');
      
      const response = await fetch(`${API_BASE_URL}/certificates/${encodeURIComponent(certId)}/pdf`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP Status ${response.status}`);
      }
      
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      
      let iframe = document.getElementById('print-iframe') as HTMLIFrameElement;
      if (!iframe) {
        iframe = document.createElement('iframe');
        iframe.id = 'print-iframe';
        iframe.style.display = 'none';
        document.body.appendChild(iframe);
      }
      
      iframe.src = blobUrl;
      iframe.onload = () => {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
        showToast('ส่งออกคำสั่งพิมพ์สำเร็จ!', 'success');
        
        // Revoke the blob URL to free up memory
        setTimeout(() => URL.revokeObjectURL(blobUrl), 15000);
      };
    } catch (err: any) {
      showToast(`พิมพ์ใบงานไม่สำเร็จ: ${err.message}`, 'error');
      // Fallback: Open in new tab
      window.open(`${API_BASE_URL}/certificates/${encodeURIComponent(certId)}/pdf`, '_blank');
    }
  };

  // Action 2: Send to Client (Opens Custom Modal with Name/Phone/Email/LINE Info)
  const openSendModal = (method: 'Email' | 'LINE') => {
    setSendMethod(method);
    setCustomRecipient(method === 'Email' ? (selectedCert.customer_email || '') : (selectedCert.customer_line || ''));
    setShowSendModal(true);
  };

  const confirmSend = async () => {
    const cleanRecipient = customRecipient.trim();
    if (!cleanRecipient) {
      showToast('กรุณาระบุที่อยู่ผู้รับเพื่อดำเนินการส่ง', 'warning');
      return;
    }

    try {
      showToast('กำลังทำรายการส่งใบรับรอง...', 'info');
      
      const verifyId = selectedCert.cert_id;
        
      await api.post(`certificates/${encodeURIComponent(verifyId)}/send`, {
        method: sendMethod,
        recipient: cleanRecipient
      });

      // Refetch send logs from backend
      const resLogs = await api.get(`certificates/${selectedCert.cert_id}/send-logs`);
      setSendLogs(resLogs.data || []);

      setShowSendModal(false);
      showToast(`ส่งไฟล์ใบรับรองให้ลูกค้าผ่านช่องทาง ${sendMethod} สำเร็จ!`, 'success');
    } catch (err: any) {
      showToast(`เกิดข้อผิดพลาดในการส่ง: ${err.message}`, 'error');
    }
  };

  // Action 3: Copy Verification Link (Formatted as booking_id-queue_no, e.g. TL-B001-A001)
  const handleCopyLink = () => {
    const verifyId = selectedCert.cert_id;
    const url = `${window.location.origin}/verify?id=${verifyId}`;
    
    navigator.clipboard.writeText(url);
    showToast('คัดลอกลิงก์ตรวจสอบของแท้เรียบร้อยแล้ว!', 'success');
  };

  // Action 4: Revoke Certificate (Backend network query and local state update)
  const confirmRevoke = async () => {
    try {
      const certId = selectedCert.cert_id;
      await api.post(`certificates/${encodeURIComponent(certId)}/revoke`, {
        reason: revokeReason || 'Revoked by administrator'
      });
      showToast('ยกเลิกและระงับใบรับรองอิเล็กทรอนิกส์นี้สำเร็จแล้ว!', 'error');
      
      // Update selectedCert state status locally so it reflects in UI instantly
      if (selectedCert && selectedCert.cert_id === certId) {
        setSelectedCert({ ...selectedCert, status: 'revoked' });
      }
      setShowRevokeModal(false);
      fetchCerts();
    } catch (err: any) {
      showToast(`ทำรายการไม่สำเร็จ: ${err.message}`, 'error');
    }
  };

  const handleExpireCert = async () => {
    try {
      if (!selectedCert || !selectedCert.cert_id) return;
      const certId = selectedCert.cert_id;
      await api.post(`certificates/${encodeURIComponent(certId)}/expire`, {});
      showToast('ปรับปรุงสถานะใบรับรองเป็นหมดอายุ (Expired) เรียบร้อยแล้ว!', 'success');
      
      // Update local state status
      if (selectedCert && selectedCert.cert_id === certId) {
        setSelectedCert({ ...selectedCert, status: 'expired' });
      }
      fetchCerts();
    } catch (err: any) {
      showToast(`ทำรายการไม่สำเร็จ: ${err.message}`, 'error');
    }
  };

  const handleIssueRetrospectively = async () => {
    try {
      if (!selectedCert || !selectedCert.job_id) return;
      showToast('กำลังออกใบรับรองผลย้อนหลัง...', 'info');
      const res = await api.post('certificates', { job_id: selectedCert.job_id });
      const newCertId = res.data?.certificate_id || res?.certificate_id;
      showToast(`ออกใบรับรองผลย้อนหลังสำเร็จ! เลขที่ ${newCertId}`, 'success');
      
      // Refresh certificates list
      await fetchCerts();
    } catch (err: any) {
      showToast(`ไม่สามารถออกใบรับรองผลย้อนหลังได้: ${err.message}`, 'error');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    showToast('คัดลอกรหัสเข้าคลิปบอร์ดแล้ว!', 'success');
  };

  const verifyId = selectedCert ? selectedCert.cert_id : '';
  const verifyUrl = selectedCert ? `${typeof window !== 'undefined' ? window.location.origin : ''}/verify?id=${verifyId}` : '';

  // View 1: List View of Issued Certificates
  if (!selectedCert) {
    return (
      <div className="space-y-6 font-sans">
        <div className="select-none pb-2 border-b border-neutral-200/60">
          <h1 className="text-2xl font-black text-neutral-900 tracking-tight uppercase">Certificates Issued</h1>
          <p className="text-xs text-neutral-455 font-medium">รายการใบรับรองสินค้าของแท้ที่สถาบันความปลอดภัย TRUST LAB ออกให้</p>
        </div>

        {loading ? (
          <div className="bg-white border border-neutral-200 rounded-2xl p-12 text-center select-none shadow-sm flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 text-black animate-spin" />
            <p className="text-xs text-neutral-400 font-bold tracking-widest uppercase">กำลังดึงข้อมูลใบรับรอง...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-2xl text-xs font-bold flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            <span>เกิดข้อผิดพลาด: {error}</span>
          </div>
        ) : jobs.length === 0 ? (
          <div className="bg-white border border-neutral-200 rounded-2xl p-12 text-center select-none shadow-sm">
            <p className="text-xs text-neutral-455 font-bold">ไม่มีใบรับรองออกในขณะนี้</p>
          </div>
        ) : (
          <div className="bg-white border border-neutral-200/80 rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs divide-y divide-neutral-200/80">
                <thead className="bg-neutral-50 text-[10px] font-bold text-neutral-400 uppercase tracking-wider select-none">
                  <tr>
                    <th className="px-6 py-4">Certificate ID</th>
                    <th className="px-6 py-4">Job ID</th>
                    <th className="px-6 py-4">ยี่ห้อ / รุ่นสินค้า</th>
                    <th className="px-6 py-4">Serial Number</th>
                    <th className="px-6 py-4">ผู้รับตรวจ</th>
                    <th className="px-6 py-4">วันที่ออก</th>
                    <th className="px-6 py-4 text-right">การจัดการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 font-bold text-neutral-800">
                  {jobs.map((job) => (
                    <tr key={job.job_id} className="hover:bg-neutral-50/50 transition-colors">
                      <td className="px-6 py-4 font-black text-neutral-950 tracking-wider">
                        {job.cert_id ? (
                          <div className="flex items-center gap-1.5">
                            <span>{job.cert_id}</span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedCert(job);
                                setNewCertCode(job.cert_id);
                                setEditingCertCode(true);
                              }}
                              title="แก้ไขเลขใบเซอร์"
                              className="text-neutral-400 hover:text-black transition-colors p-1 rounded hover:bg-neutral-100"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <span className="text-neutral-400 font-medium italic select-none">ยังไม่ออกใบรับรอง</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-neutral-500 font-semibold">{job.job_id}</td>
                      <td className="px-6 py-4">
                        <span className="font-black text-neutral-950">{job.brand_name || 'Chanel'}</span> {job.model && `- ${job.model}`}
                      </td>
                      <td className="px-6 py-4 font-mono uppercase text-neutral-500">{job.serial_number || '-'}</td>
                      <td className="px-6 py-4">{job.customer_name || 'คุณอรทัย จันทร์สว่าง'}</td>
                      <td className="px-6 py-4 text-neutral-500">{job.issue_date}</td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => setSelectedCert(job)}
                          className="bg-neutral-100 hover:bg-neutral-250 text-black px-3.5 py-1.5 rounded-lg text-[10px] font-bold transition-colors flex items-center gap-1.5 ml-auto"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>เปิดดูใบเซอร์</span>
                        </button>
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

  // View 2: Certificate Detail page (Matches Screenshot 3)
  return (
    <div className="space-y-6 font-sans">
      
      {/* Send Email/LINE Modal Popup */}
      {showSendModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-md p-6 rounded-2xl shadow-xl border border-neutral-200/80 space-y-5 animate-scale-up text-neutral-850 text-xs font-bold">
            <div className="flex justify-between items-center pb-3 border-b border-neutral-100 select-none">
              <h3 className="text-sm font-black text-neutral-900 uppercase tracking-wide flex items-center gap-1.5">
                <Send className="w-4 h-4 text-black" />
                <span>ส่งใบรับรองให้ลูกค้า</span>
              </h3>
              <button 
                onClick={() => setShowSendModal(false)}
                className="text-neutral-400 hover:text-black hover:bg-neutral-50 p-1.5 rounded-lg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            {/* Customer Information Panel */}
            <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-200/60 space-y-2.5 font-bold">
              <p className="text-[9px] text-neutral-400 uppercase tracking-wider mb-1">ข้อมูลติดต่อลูกค้า (Customer Details)</p>
              <div className="flex justify-between">
                <span className="text-neutral-450 font-medium">ชื่อลูกค้า:</span>
                <span className="text-neutral-900">{selectedCert.customer_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-450 font-medium">เบอร์โทรศัพท์:</span>
                <span className="text-neutral-900">{selectedCert.customer_phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-450 font-medium">อีเมลลูกค้า:</span>
                <span className="text-neutral-900">{selectedCert.customer_email || '-'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-450 font-medium">Line ID:</span>
                <span className="text-neutral-900">{selectedCert.customer_line || '-'}</span>
              </div>
            </div>

            {/* Send Channel Tabs */}
            <div className="space-y-2 select-none">
              <label className="text-[9px] text-neutral-400 uppercase tracking-wider block font-bold">ช่องทางการจัดส่ง</label>
              <div className="grid grid-cols-2 gap-2 font-bold">
                <button
                  onClick={() => {
                    setSendMethod('Email');
                    setCustomRecipient(selectedCert.customer_email || '');
                  }}
                  className={`py-2 px-3 border rounded-xl flex items-center justify-center gap-2 transition-all ${
                    sendMethod === 'Email' 
                      ? 'bg-black text-white border-black' 
                      : 'bg-white border-neutral-200 text-neutral-600 hover:border-black'
                  }`}
                >
                  <Mail className="w-4 h-4" />
                  <span>Email</span>
                </button>
                <button
                  onClick={() => {
                    setSendMethod('LINE');
                    setCustomRecipient(selectedCert.customer_line || '');
                  }}
                  className={`py-2 px-3 border rounded-xl flex items-center justify-center gap-2 transition-all ${
                    sendMethod === 'LINE' 
                      ? 'bg-black text-white border-black' 
                      : 'bg-white border-neutral-200 text-neutral-600 hover:border-black'
                  }`}
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>LINE</span>
                </button>
              </div>
            </div>

            {/* Input Recipient Field */}
            <div className="space-y-1.5">
              <label className="text-[9px] text-neutral-400 uppercase tracking-wider block font-bold">
                {sendMethod === 'Email' ? 'ระบุอีเมลผู้รับ' : 'ระบุ Line ID หรือเบอร์ติดต่อ LINE'}
              </label>
              <input
                type="text"
                value={customRecipient}
                onChange={(e) => setCustomRecipient(e.target.value)}
                placeholder={sendMethod === 'Email' ? 'name@example.com' : 'Line ID / Phone Number'}
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl h-10 px-4 text-xs text-black font-bold focus:outline-none focus:border-black transition-colors"
              />
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-2 select-none font-bold">
              <button
                onClick={() => setShowSendModal(false)}
                className="flex-1 py-2.5 border border-neutral-200 hover:border-black text-neutral-600 hover:text-black rounded-xl bg-white transition-colors"
              >
                ยกเลิก
              </button>
              <button
                onClick={confirmSend}
                className="flex-1 py-2.5 bg-black hover:bg-neutral-850 text-white rounded-xl transition-colors flex items-center justify-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>ส่งใบรับรอง</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Revoke Certificate Warning Modal Popup */}
      {showRevokeModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-md p-6 rounded-2xl shadow-xl border border-neutral-200/80 space-y-5 animate-scale-up text-neutral-850 text-xs font-bold">
            <div className="flex justify-between items-center pb-3 border-b border-neutral-100 select-none">
              <h3 className="text-sm font-black text-red-600 uppercase tracking-wide flex items-center gap-1.5">
                <AlertTriangle className="w-4.5 h-4.5 text-red-600" />
                <span>ระงับใบรับรองอิเล็กทรอนิกส์</span>
              </h3>
              <button 
                onClick={() => setShowRevokeModal(false)}
                className="text-neutral-400 hover:text-black hover:bg-neutral-50 p-1.5 rounded-lg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-red-50/50 p-4 rounded-xl border border-red-150 space-y-3">
              <p className="text-red-700 text-[11px] leading-relaxed">
                คุณกำลังจะดำเนินการ <strong>ยกเลิกและระงับสิทธิ์การใช้งาน</strong> ของใบรับรองสินค้าของแท้รหัสย่อย:
              </p>
              <div className="bg-white p-2.5 rounded-lg border border-red-200/60 font-black text-center text-sm text-neutral-900 tracking-wider">
                {selectedCert.cert_id}
              </div>
              <p className="text-red-650 text-[10px] font-medium leading-relaxed">
                การระงับใบรับรองนี้จะส่งผลให้หน้าตรวจสอบความน่าเชื่อถือสาธารณะ (QR verification) ขึ้นสถานะ "REVOKED / CANCELLED" และตัวไฟล์ PDF จะถือเป็นโมฆะทันที
              </p>
            </div>

            {/* Input Revoke Reason */}
            <div className="space-y-1.5">
              <label className="text-[9px] text-neutral-400 uppercase tracking-wider block font-bold">เหตุผลในการยกเลิกระงับสิทธิ์</label>
              <textarea
                value={revokeReason}
                onChange={(e) => setRevokeReason(e.target.value)}
                placeholder="ระบุเหตุผล เช่น ข้อมูลลูกค้าผิดพลาด หรือพบข้อพิพาทด้านลิขสิทธิ์"
                rows={3}
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-3 text-xs text-black font-bold focus:outline-none focus:border-black transition-colors resize-none leading-relaxed"
              />
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-2 select-none font-bold">
              <button
                onClick={() => setShowRevokeModal(false)}
                className="flex-1 py-2.5 border border-neutral-200 hover:border-black text-neutral-600 hover:text-black rounded-xl bg-white transition-colors"
              >
                ยกเลิก
              </button>
              <button
                onClick={confirmRevoke}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl transition-colors flex items-center justify-center gap-1.5 shadow-sm"
              >
                <Ban className="w-3.5 h-3.5" />
                <span>ยืนยันระงับใบรับรอง</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Header Bar / Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 select-none pb-2 border-b border-neutral-200/60">
        <div className="space-y-1">
          <h1 className="text-2xl font-black text-neutral-900 tracking-tight uppercase">Certificate Detail</h1>
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-neutral-400">
            <button
              onClick={() => setSelectedCert(null)}
              className="hover:text-black transition-colors"
            >
              Certificate
            </button>
            <span>&gt;</span>
            <span className="text-neutral-600 font-black">{selectedCert.cert_id}</span>
          </div>
        </div>
        <div className="flex gap-2 text-xs font-bold uppercase select-none">
          <button 
            onClick={() => handlePrint(selectedCert.cert_id)} 
            className="px-4 py-2 border border-neutral-200 hover:border-black text-neutral-600 hover:text-black rounded-xl bg-white transition-all flex items-center gap-1.5 shadow-sm"
          >
            <Printer className="w-3.5 h-3.5 text-neutral-500" />
            <span>พิมพ์ใบเซอร์</span>
          </button>
          <button
            onClick={() => window.open(`${API_BASE_URL}/certificates/${selectedCert.cert_id}/pdf`, '_blank')}
            className="px-4 py-2 border border-neutral-200 hover:border-black text-neutral-600 hover:text-black rounded-xl bg-white transition-all flex items-center gap-1.5 shadow-sm"
          >
            <Download className="w-3.5 h-3.5 text-neutral-500" />
            <span>ดาวน์โหลด PDF</span>
          </button>
          <button 
            onClick={() => openSendModal('Email')} 
            className="px-4 py-2 bg-black hover:bg-neutral-850 text-white rounded-xl transition-all flex items-center gap-1.5 shadow-sm"
          >
            <Send className="w-3.5 h-3.5" />
            <span>ส่งให้ลูกค้า</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start text-xs font-bold">
        
        {/* Left Column (8 cols) */}
        <div className="xl:col-span-8 space-y-6">
          
          {/* Certificate Metadata Card */}
          <div className="bg-white border border-neutral-200/80 p-6 rounded-2xl shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-5 w-full md:w-auto">
              {/* Luxury Circle certified badge */}
              {!selectedCert.cert_id ? (
                <div className="w-16 h-16 rounded-full bg-neutral-200 flex flex-col items-center justify-center text-neutral-400 border-2 border-double border-white ring-4 ring-neutral-100 select-none shrink-0">
                  <Ban className="w-5 h-5 text-neutral-400 mb-0.5" />
                  <span className="text-[5px] tracking-[0.2em] font-black uppercase text-neutral-400">NO CERT</span>
                </div>
              ) : (
                <div className="w-16 h-16 rounded-full bg-black flex flex-col items-center justify-center text-white border-2 border-double border-white ring-4 ring-neutral-100 select-none shrink-0">
                  <Check className="w-5 h-5 text-white mb-0.5" />
                  <span className="text-[5px] tracking-[0.2em] font-black uppercase text-neutral-350">CERTIFIED</span>
                </div>
              )}
              <div className="space-y-1">
                <div className="flex items-center gap-2 select-none">
                  <span className="text-[10px] text-neutral-400 uppercase font-bold">Certificate ID</span>
                  {!selectedCert.cert_id ? (
                    <span className="px-2.5 py-0.5 bg-neutral-100 text-neutral-500 rounded-full text-[9px] font-black uppercase tracking-wider border border-neutral-200">
                      ยังไม่ออกใบรับรอง
                    </span>
                  ) : selectedCert.status === 'revoked' ? (
                    <span className="px-2.5 py-0.5 bg-red-50 text-red-650 rounded-full text-[9px] font-black uppercase tracking-wider border border-red-100">
                      ระงับใช้งาน
                    </span>
                  ) : selectedCert.status === 'expired' ? (
                    <span className="px-2.5 py-0.5 bg-amber-50 text-amber-600 rounded-full text-[9px] font-black uppercase tracking-wider border border-amber-100">
                      หมดอายุ
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 bg-[#e6f7ed] text-[#10b981] rounded-full text-[9px] font-black uppercase tracking-wider border border-emerald-100">
                      ออกใบแล้ว
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {!selectedCert.cert_id ? (
                    <h2 className="text-xl font-bold text-neutral-400 italic">ยังไม่ออกใบเซอร์</h2>
                  ) : editingCertCode ? (
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <input
                        type="text"
                        value={newCertCode}
                        onChange={(e) => setNewCertCode(e.target.value)}
                        className="rounded-lg border border-neutral-300 px-2.5 py-1 text-sm font-black text-neutral-900 tracking-wider outline-none focus:border-black uppercase min-w-[200px]"
                        placeholder="ระบุเลขใบเซอร์ใหม่"
                        autoFocus
                      />
                      <button
                        type="button"
                        onClick={handleUpdateCertCode}
                        disabled={savingCertCode}
                        className="inline-flex items-center gap-1 rounded-lg bg-black px-3 py-1.5 text-xs font-bold text-white hover:bg-neutral-800 disabled:opacity-50"
                      >
                        {savingCertCode ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                        <span>บันทึก</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingCertCode(false)}
                        disabled={savingCertCode}
                        className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs font-semibold text-neutral-600 hover:bg-neutral-100 disabled:opacity-50"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>ยกเลิก</span>
                      </button>
                    </div>
                  ) : (
                    <>
                      <h2 className="text-xl font-black text-neutral-900 tracking-wider">{selectedCert.cert_id}</h2>
                      <button 
                        type="button" 
                        onClick={() => copyToClipboard(selectedCert.cert_id)}
                        title="คัดลอกเลขใบเซอร์"
                        className="text-neutral-400 hover:text-black transition-colors p-1 rounded hover:bg-neutral-50"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        type="button" 
                        onClick={() => {
                          setNewCertCode(selectedCert.cert_id);
                          setEditingCertCode(true);
                        }}
                        title="แก้ไขเลขใบเซอร์"
                        className="text-neutral-400 hover:text-black transition-colors p-1 rounded hover:bg-neutral-100"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
                <div className="flex items-center gap-1 text-[11px] pt-1">
                  <span className="text-neutral-450 font-medium">Status</span>
                  {!selectedCert.cert_id ? (
                    <span className="px-2 py-0.5 bg-neutral-50 text-neutral-400 rounded-lg text-[9px] font-black uppercase border border-neutral-200/50">
                      ไม่มีข้อมูล
                    </span>
                  ) : selectedCert.status === 'revoked' ? (
                    <span className="px-2 py-0.5 bg-red-50 text-red-650 rounded-lg text-[9px] font-black uppercase border border-red-50">
                      ระงับ (Revoked)
                    </span>
                  ) : selectedCert.status === 'expired' ? (
                    <span className="px-2 py-0.5 bg-amber-50 text-amber-650 rounded-lg text-[9px] font-black uppercase border border-amber-50">
                      หมดอายุ (Expired)
                    </span>
                  ) : selectedCert.result === 'fake' ? (
                    <span className="px-2 py-0.5 bg-red-50 text-red-650 rounded-lg text-[9px] font-black uppercase border border-red-50">
                      ปลอม (Fake)
                    </span>
                  ) : selectedCert.result === 'inconclusive' ? (
                    <span className="px-2 py-0.5 bg-amber-50 text-amber-650 rounded-lg text-[9px] font-black uppercase border border-amber-50">
                      ตรวจสอบไม่ได้ (Inconclusive)
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 bg-[#e6f7ed] text-[#10b981] rounded-lg text-[9px] font-black uppercase border border-emerald-50">
                      แท้ (Authentic)
                    </span>
                  )}
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-x-8 gap-y-3.5 text-[11px] text-neutral-500 font-semibold w-full md:w-auto border-t md:border-t-0 border-neutral-100 pt-4 md:pt-0">
              <div className="flex items-center gap-2">
                <Database className="w-3.5 h-3.5 text-neutral-400" />
                <div>
                  <p className="text-[8px] text-neutral-400 font-bold uppercase tracking-wider leading-none mb-0.5">Job ID</p>
                  <p className="text-neutral-850 font-black">{selectedCert.job_id}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                <div>
                  <p className="text-[8px] text-neutral-400 font-bold uppercase tracking-wider leading-none mb-0.5">วันที่ออกใบเซอร์</p>
                  <p className="text-neutral-850 font-black">{selectedCert.issue_date}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <User className="w-3.5 h-3.5 text-neutral-400" />
                <div>
                  <p className="text-[8px] text-neutral-400 font-bold uppercase tracking-wider leading-none mb-0.5">ผู้เชี่ยวชาญผู้ตรวจ</p>
                  <p className="text-neutral-850 font-black">{selectedCert.expert_name}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-neutral-400" />
                <div>
                  <p className="text-[8px] text-neutral-400 font-bold uppercase tracking-wider leading-none mb-0.5">สาขาที่ตรวจ</p>
                  <p className="text-neutral-850 font-black">{selectedCert.location}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Product details */}
          <div className="bg-white border border-neutral-200/80 p-6 rounded-2xl shadow-sm space-y-6">
            <h3 className="text-xs font-black text-neutral-900 uppercase tracking-widest pb-2 border-b border-neutral-100">ข้อมูลสินค้า</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              {/* Product main photo */}
              <div className="md:col-span-4 relative aspect-[4/3] bg-neutral-900 rounded-2xl overflow-hidden border border-neutral-100 shadow-sm shrink-0">
                {certPhotos.length > 0 && certPhotos[0] ? (
                  <img
                    src={certPhotos[0] || undefined}
                    alt="Product detail"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-neutral-500">
                    <ImageOff className="w-6 h-6" />
                    <span className="text-[9px] font-bold uppercase tracking-wider">ยังไม่มีรูปถ่ายสินค้า</span>
                  </div>
                )}
              </div>

              {/* Product details table columns */}
              <div className="md:col-span-8 grid grid-cols-2 gap-x-8 gap-y-3.5 text-xs font-bold text-neutral-850 leading-relaxed">
                <div className="flex justify-between border-b border-neutral-50 pb-1.5">
                  <span className="text-neutral-450 font-medium">ประเภทสินค้า</span>
                  <span className="text-neutral-900">{selectedCert.category_name || 'กระเป๋า'}</span>
                </div>
                <div className="flex justify-between border-b border-neutral-50 pb-1.5">
                  <span className="text-neutral-450 font-medium">Serial Number</span>
                  <span className="text-neutral-900 font-mono tracking-wider">{selectedCert.serial_number || '-'}</span>
                </div>
                <div className="flex justify-between border-b border-neutral-50 pb-1.5">
                  <span className="text-neutral-455 font-medium">แบรนด์</span>
                  <span className="text-neutral-900 uppercase font-black">{selectedCert.brand_name || 'Chanel'}</span>
                </div>
                <div className="flex justify-between border-b border-neutral-50 pb-1.5">
                  <span className="text-neutral-450 font-medium">Date Code</span>
                  <span className="text-neutral-900 font-mono tracking-wider">{selectedCert.date_code || '-'}</span>
                </div>
                <div className="flex justify-between border-b border-neutral-50 pb-1.5">
                  <span className="text-neutral-450 font-medium">รุ่น / Model</span>
                  <span className="text-neutral-900 font-black">{selectedCert.model || 'Classic Flap Medium'}</span>
                </div>
                <div className="flex justify-between border-b border-neutral-50 pb-1.5">
                  <span className="text-neutral-450 font-medium">อุปกรณ์ที่มี (ถ้ามี)</span>
                  <span className="text-neutral-900">{selectedCert.accessories}</span>
                </div>
                <div className="flex justify-between border-b border-neutral-50 pb-1.5">
                  <span className="text-neutral-455 font-medium">สี</span>
                  <span className="text-neutral-900">{selectedCert.color}</span>
                </div>
                <div className="flex justify-between border-b border-neutral-50 pb-1.5">
                  <span className="text-neutral-455 font-medium">หมายเหตุเพิ่มเติม</span>
                  <span className="text-neutral-900">-</span>
                </div>
                <div className="flex justify-between border-b border-neutral-50 pb-1.5 col-span-2">
                  <span className="text-neutral-455 font-medium">วัสดุ</span>
                  <span className="text-neutral-900">{selectedCert.material}</span>
                </div>
              </div>
            </div>

            {/* Thumbnail Closeups */}
            <div className="space-y-3.5 select-none pt-2 border-t border-neutral-100 mt-4">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-black text-neutral-400 uppercase tracking-wider block">
                  รูปภาพสินค้าใบรับรอง (เลือกเรียงลำดับได้สูงสุด 3 ภาพ)
                </label>
                <button
                  type="button"
                  onClick={handleSavePhotoArrangement}
                  disabled={savingPhotos || selectedPhotoIds.length === 0}
                  className="px-3 py-1 bg-black hover:bg-neutral-850 disabled:bg-neutral-100 disabled:text-neutral-400 text-white text-[10px] uppercase font-black rounded-lg transition-all flex items-center gap-1 shadow-sm"
                >
                  {savingPhotos ? <Loader2 className="w-2.5 h-2.5 animate-spin" /> : null}
                  <span>บันทึกการจัดเรียงรูปภาพใบรับรอง</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-3">
                {allJobPhotos.length === 0 && (
                  <div className="w-24 h-20 border border-neutral-200 rounded-xl overflow-hidden bg-neutral-100 shadow-sm flex items-center justify-center">
                    <ImageOff className="w-4 h-4 text-neutral-400" />
                  </div>
                )}
                {allJobPhotos.map((p) => {
                  const resolvePhotoUrl = (url: string | undefined) => {
                    if (!url) return undefined;
                    if (url.includes('/public/uploads/')) {
                      const relativePart = url.substring(url.indexOf('/public/uploads/'));
                      return `${API_BASE_URL}${relativePart}`;
                    }
                    if (url.startsWith('/media/')) {
                      const domain = API_BASE_URL.replace(/\/api\/?$/, '');
                      return `${domain}${url}`;
                    }
                    return url;
                  };
                  const url = resolvePhotoUrl(p.url || p.photo_url);
                  const isSelected = selectedPhotoIds.includes(p.photo_id);
                  const selectIndex = selectedPhotoIds.indexOf(p.photo_id);

                  return (
                    <div
                      key={p.photo_id}
                      onClick={() => handleTogglePhoto(p.photo_id)}
                      className={`relative w-24 h-20 border-2 rounded-xl overflow-hidden bg-neutral-100 shadow-sm cursor-pointer transition-all ${
                        isSelected ? 'border-neutral-900 ring-2 ring-neutral-900/10' : 'border-neutral-200 hover:border-neutral-400'
                      }`}
                    >
                      {url && url !== "" ? (
                        <img src={url || undefined} alt="closeup" className="w-full h-full object-cover select-none" />
                      ) : (
                        <div className="w-full h-full bg-neutral-200" />
                      )}

                      {/* Source badge (C = Customer, S = Staff) */}
                      <span className="absolute bottom-1 left-1 px-1 py-0.5 bg-black/60 text-white rounded text-[7px] font-black uppercase tracking-wider">
                        {p.source === 'customer' ? 'C' : 'S'}
                      </span>

                      {/* Selection order badge */}
                      {isSelected && (
                        <span className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black text-white text-[9px] font-black flex items-center justify-center border border-white">
                          {selectIndex + 1}
                        </span>
                      )}
                    </div>
                  );
                })}

                {/* Upload button inside selector */}
                <label className="w-24 h-20 border border-dashed border-neutral-300 rounded-xl flex flex-col items-center justify-center text-center cursor-pointer hover:border-black hover:bg-neutral-50 transition-colors">
                  <Plus className="w-4 h-4 text-neutral-455 mb-0.5" />
                  <span className="text-[8px] text-neutral-455 uppercase font-black">เพิ่มรูป</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={handleUploadNewPhoto}
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Verification result and service summary side-by-side */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Results Alert Box */}
            {selectedCert.status === 'revoked' ? (
              <div className="bg-red-50 border border-red-150 p-6 rounded-2xl space-y-4 shadow-sm h-full">
                <h3 className="text-xs font-black text-neutral-900 uppercase tracking-widest border-b border-red-200/50 pb-2">ผลการตรวจสอบ</h3>
                <div className="flex gap-4 items-start">
                  <div className="w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center shrink-0">
                    <X className="w-4 h-4 text-white" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-sm font-black text-red-800 uppercase tracking-wide">ถูกระงับ (Revoked)</h4>
                    <p className="text-[11px] text-red-655 font-medium leading-relaxed">ใบรับรองฉบับนี้ได้รับการระงับและขอยกเลิกสิทธิ์การรับรองโดยผู้ดูแลระบบ</p>
                  </div>
                </div>
              </div>
            ) : selectedCert.result === 'fake' || selectedCert.cert_status === 'unauthentic' ? (
              <div className="bg-red-50 border border-red-150 p-6 rounded-2xl space-y-4 shadow-sm h-full">
                <h3 className="text-xs font-black text-neutral-900 uppercase tracking-widest border-b border-red-200/50 pb-2">ผลการตรวจสอบ</h3>
                <div className="flex gap-4 items-start">
                  <div className="w-8 h-8 rounded-full bg-red-600 text-white flex items-center justify-center shrink-0">
                    <X className="w-4 h-4 text-white" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-sm font-black text-red-800 uppercase tracking-wide">NOT AUTHENTICATED — ไม่ผ่านเกณฑ์การรับรองว่าเป็นของแท้</h4>
                    <p className="text-[11px] text-red-655 font-medium leading-relaxed">ไม่ผ่านเกณฑ์การรับรองความแท้ตามมาตรฐานของแบรนด์</p>
                  </div>
                </div>
              </div>
            ) : selectedCert.result === 'inconclusive' ? (
              <div className="bg-amber-50 border border-amber-150 p-6 rounded-2xl space-y-4 shadow-sm h-full">
                <h3 className="text-xs font-black text-neutral-900 uppercase tracking-widest border-b border-amber-200/50 pb-2">ผลการตรวจสอบ</h3>
                <div className="flex gap-4 items-start">
                  <div className="w-8 h-8 rounded-full bg-amber-500 text-white flex items-center justify-center shrink-0">
                    <AlertTriangle className="w-4 h-4 text-white" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-sm font-black text-amber-800 uppercase tracking-wide">UNABLE TO AUTHENTICATE — ยังสรุปผลจากภาพที่ส่งมาไม่ได้</h4>
                    <p className="text-[11px] text-amber-700 font-medium leading-relaxed">รายละเอียดหรือภาพถ่ายที่ได้รับยังไม่เพียงพอต่อการยืนยันผลความแท้ได้อย่างชัดเจน</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-[#e6f7ed] border border-emerald-100 p-6 rounded-2xl space-y-4 shadow-sm h-full">
                <h3 className="text-xs font-black text-neutral-900 uppercase tracking-widest border-b border-emerald-200/50 pb-2">ผลการตรวจสอบ</h3>
                <div className="flex gap-4 items-start">
                  <div className="w-8 h-8 rounded-full bg-[#10b981] text-white flex items-center justify-center shrink-0">
                    <Check className="w-4 h-4 text-white" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-sm font-black text-emerald-800 uppercase tracking-wide">AUTHENTIC — ประเมินจากภาพว่าเป็นของแท้</h4>
                    <p className="text-[11px] text-emerald-600 font-medium leading-relaxed">จากการตรวจวิเคราะห์และเปรียบเทียบกับข้อมูลของแท้ พบว่ารายละเอียดทั้งหมดตรงตามมาตรฐานของแบรนด์</p>
                  </div>
                </div>
              </div>
            )}

            {/* Service Pricing Breakdown */}
            {(() => {
              const ps = selectedCert.price_snapshot || {};
              const pkgCode = selectedCert.service_package || ps.service_package || 'cert_90d';
              const pkgName = serviceNames[pkgCode] || 'บริการตรวจสอบสินค้า + ใบรับรอง';

              const beforeDiscount = Number(ps.service_amount_before_discount || ps.service_amount || selectedCert.price || 0);
              const promoDiscount = Number(ps.promo_discount_amount || 0);
              const memberDiscount = Number(ps.member_discount_amount || 0);
              const promoCode = ps.promo_code || '';
              const shippingFee = Number(ps.shipping_fee || 0);
              const totalAmount = Number(ps.total || selectedCert.price || (beforeDiscount - promoDiscount - memberDiscount + shippingFee));

              return (
                <div className="bg-white border border-neutral-200/80 p-6 rounded-2xl shadow-sm space-y-4 h-full">
                  <h3 className="text-xs font-black text-neutral-900 uppercase tracking-widest border-b border-neutral-100 pb-2">รายการบริการ</h3>
                  <div className="divide-y divide-neutral-100 text-xs font-semibold">
                    <div className="py-2 flex justify-between text-neutral-500">
                      <span className="font-medium">{pkgName}</span>
                      <span className="text-neutral-900 font-mono">{beforeDiscount.toLocaleString('th-TH', { minimumFractionDigits: 2 })} THB</span>
                    </div>
                    {promoDiscount > 0 && (
                      <div className="py-2 flex justify-between text-emerald-600 font-bold">
                        <span>ส่วนลดโปรโมชั่น {promoCode ? `(${promoCode})` : ''}</span>
                        <span className="font-mono">−{promoDiscount.toLocaleString('th-TH', { minimumFractionDigits: 2 })} THB</span>
                      </div>
                    )}
                    {memberDiscount > 0 && (
                      <div className="py-2 flex justify-between text-emerald-600 font-bold">
                        <span>ส่วนลดสมาชิก {ps.member_tier ? `(${ps.member_tier})` : ''}</span>
                        <span className="font-mono">−{memberDiscount.toLocaleString('th-TH', { minimumFractionDigits: 2 })} THB</span>
                      </div>
                    )}
                    {shippingFee > 0 && (
                      <div className="py-2 flex justify-between text-neutral-500">
                        <span>ค่าจัดส่งพัสดุคืน</span>
                        <span className="text-neutral-900 font-mono">{shippingFee.toLocaleString('th-TH', { minimumFractionDigits: 2 })} THB</span>
                      </div>
                    )}
                    <div className="py-2.5 flex justify-between font-black text-neutral-950 text-sm">
                      <span>รวมทั้งหมด</span>
                      <span className="font-mono text-[#10b981]">{totalAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 })} THB</span>
                    </div>
                  </div>
                </div>
              );
            })()}


          </div>

          {/* Timeline steps */}
          <div className="bg-white border border-neutral-200/80 p-6 rounded-2xl shadow-sm space-y-6">
            <h3 className="text-xs font-black text-neutral-900 uppercase tracking-widest">สถานะงาน</h3>
            
            {(() => {
              const createdDate = formatDateThai(selectedCert.created_at);
              const isPaid = selectedCert.payment_status === 'paid';
              const isInProgress = ['in_progress', 'completed'].includes(selectedCert.status);
              const isCompleted = selectedCert.status === 'completed';
              const isCertIssued = !!selectedCert.cert_id;
              const certDate = selectedCert.issue_date && selectedCert.issue_date !== '-'
                ? selectedCert.issue_date
                : formatDateThai(selectedCert.certificate_created_at || selectedCert.updated_at);

              const steps = [
                { label: 'สร้างงาน', date: createdDate, done: true },
                { label: 'รอการชำระเงิน', date: createdDate, done: true },
                { label: 'ชำระเงินแล้ว', date: isPaid ? formatDateThai(selectedCert.updated_at || selectedCert.created_at) : '-', done: isPaid },
                { label: 'กำลังตรวจสอบ', date: isInProgress ? formatDateThai(selectedCert.updated_at || selectedCert.created_at) : '-', done: isInProgress },
                { label: 'ตรวจสอบเสร็จสิ้น', date: isCompleted ? formatDateThai(selectedCert.updated_at || selectedCert.created_at) : '-', done: isCompleted },
                { label: 'ออกใบเซอร์แล้ว', date: isCertIssued ? certDate : '-', done: isCertIssued, final: true }
              ];

              return (
                <div className="grid grid-cols-6 gap-2 text-center text-[10px] font-bold select-none relative pt-2">
                  <div className="absolute top-[18px] left-[8%] right-[8%] h-0.5 bg-neutral-100 -z-10" />
                  {steps.map((step, idx) => {
                    const isRevoked = selectedCert.status === 'revoked';
                    return (
                      <div key={idx} className="flex flex-col items-center gap-3">
                        {step.final ? (
                          isRevoked ? (
                            <div className="w-7 h-7 rounded-full bg-red-655 text-white flex items-center justify-center shadow-md shrink-0 border border-double border-white ring-2 ring-red-600/10">
                              <X className="w-3.5 h-3.5 text-white" />
                            </div>
                          ) : step.done ? (
                            <div className="w-7 h-7 rounded-full bg-black text-white flex items-center justify-center shadow-md shrink-0 border border-double border-white ring-2 ring-black/10">
                              <FileText className="w-3.5 h-3.5 text-white" />
                            </div>
                          ) : (
                            <div className="w-7 h-7 rounded-full bg-neutral-200 text-neutral-400 flex items-center justify-center shadow-sm shrink-0 border border-white">
                              <FileText className="w-3.5 h-3.5 text-neutral-400" />
                            </div>
                          )
                        ) : step.done ? (
                          <div className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-sm shrink-0 border border-white ring-2 ring-emerald-500/10">
                            <Check className="w-3 h-3 text-white" />
                          </div>
                        ) : (
                          <div className="w-5 h-5 rounded-full bg-neutral-200 text-neutral-400 flex items-center justify-center shadow-sm shrink-0 border border-white">
                            <span className="w-1.5 h-1.5 rounded-full bg-neutral-400" />
                          </div>
                        )}
                        <div>
                          <p className={`font-black ${step.done ? 'text-neutral-950' : 'text-neutral-400'}`}>
                            {step.final && isRevoked ? 'ใบรับรองถูกระงับ' : step.label}
                          </p>
                          <p className="text-[8px] text-neutral-400 font-light mt-0.5 leading-tight">{step.date}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>

        </div>

        {/* Right Column (4 cols) */}
        <div className="xl:col-span-4 space-y-6">
          
          {/* Certificate PDF Preview visual wrapper */}
          <div className="bg-white border border-neutral-200/80 p-5 rounded-2xl shadow-sm space-y-4">
            <h4 className="text-[10px] font-black text-neutral-400 uppercase tracking-widest border-b border-neutral-100 pb-2">ตัวอย่างใบเซอร์ (Preview)</h4>
            
            <div className="border border-neutral-250 rounded-2xl p-6 bg-white space-y-4 shadow-sm text-center font-bold relative overflow-hidden">
              {/* Luxury Frame Mock */}
              <div className="border-[3px] border-neutral-950 p-1.5 text-neutral-950 bg-[#FCFDFE]">
                <div className="border border-neutral-950 p-4 space-y-5 flex flex-col items-center relative">
                  
                  {/* Cancel stamp watermark if revoked */}
                  {selectedCert.status === 'revoked' && (
                    <div className="absolute inset-0 bg-white/70 backdrop-blur-[0.5px] z-10 flex items-center justify-center select-none rotate-[20deg] pointer-events-none">
                      <div className="border-4 border-dashed border-red-650 text-red-650 px-6 py-2 text-sm font-black tracking-widest uppercase rounded animate-pulse">
                        REVOKED / CANCELLED
                      </div>
                    </div>
                  )}

                  {/* Expired watermark if expired */}
                  {selectedCert.status === 'expired' && (
                    <div className="absolute inset-0 bg-white/70 backdrop-blur-[0.5px] z-10 flex items-center justify-center select-none rotate-[-20deg] pointer-events-none">
                      <div className="border-4 border-dashed border-amber-600 text-amber-600 px-6 py-2 text-sm font-black tracking-widest uppercase rounded animate-pulse">
                        EXPIRED
                      </div>
                    </div>
                  )}

                  <div className="text-center flex flex-col items-center">
                    <img src="/logo-trust-lab.png" alt="Trust Lab Logo" className="h-7 object-contain mb-1" />
                    <span className="text-[5px] tracking-widest text-neutral-400 block uppercase font-bold">VERIFY • INSPECT • ASSURE</span>
                  </div>
                  
                  <div className="border-t border-neutral-200 w-full pt-1.5" />
                  
                  <div className="text-center space-y-0.5">
                    <span className="text-[9px] text-neutral-900 font-black uppercase tracking-wider block">CERTIFICATE</span>
                    <span className="text-[7px] text-neutral-800 font-extrabold uppercase tracking-wider block">OF AUTHENTICITY</span>
                    <span className="text-[4.5px] text-neutral-400 font-semibold uppercase tracking-tight block">PROFESSIONAL LUXURY AUTHENTICATION LABORATORY</span>
                  </div>

                  {/* Tiny Product photo inside cert */}
                  <div className="relative w-28 h-20 rounded-lg overflow-hidden bg-neutral-50 border border-neutral-150 shadow-inner">
                    {certPhotos.length > 0 && certPhotos[0] ? (
                      <img
                        src={certPhotos[0] || undefined}
                        alt="product photo"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <ImageOff className="w-4 h-4 text-neutral-350" />
                      </div>
                    )}
                  </div>

                  {/* Cert Specs table */}
                  <div className="text-[7.5px] text-left leading-relaxed divide-y divide-neutral-100 w-full font-bold text-neutral-800">
                    <div className="py-0.5 flex justify-between">
                      <span className="text-neutral-400 font-semibold">CERTIFICATE ID</span>
                      <span className="text-neutral-900 font-black tracking-wider">{selectedCert.cert_id || '-'}</span>
                    </div>
                    <div className="py-0.5 flex justify-between">
                      <span className="text-neutral-400 font-semibold">BRAND</span>
                      <span className="text-neutral-900 font-black uppercase">{selectedCert.brand_name || 'Chanel'}</span>
                    </div>
                    <div className="py-0.5 flex justify-between">
                      <span className="text-neutral-400 font-semibold">MODEL</span>
                      <span className="text-neutral-900 font-bold">{selectedCert.model || 'Classic Flap Bag'}</span>
                    </div>
                    <div className="py-0.5 flex justify-between">
                      <span className="text-neutral-400 font-semibold">SERIAL NUMBER</span>
                      <span className="text-neutral-900 font-mono tracking-wider">{selectedCert.serial_number || '-'}</span>
                    </div>
                    <div className="py-0.5 flex justify-between">
                      <span className="text-neutral-400 font-semibold">CATEGORY</span>
                      <span className="text-neutral-900 font-bold">{selectedCert.category || 'Luxury Handbag'}</span>
                    </div>
                    <div className="py-0.5 flex justify-between">
                      <span className="text-neutral-400 font-semibold">INSPECTION DATE</span>
                      <span className="text-neutral-900 font-semibold">{selectedCert.issue_date || '-'}</span>
                    </div>
                  </div>

                  {/* Validity Cards Mock */}
                  <div className="grid grid-cols-2 gap-1.5 w-full text-left">
                    <div className="bg-neutral-50 border border-neutral-200 rounded p-1.5 space-y-0.5">
                      <span className="text-[6px] font-black text-neutral-900 block uppercase">VALID FOR 3 MONTHS</span>
                      <span className="text-[4.5px] text-neutral-400 leading-tight block">This certificate is valid for 3 months from inspection date.</span>
                    </div>
                    <div className="bg-neutral-50 border border-neutral-200 rounded p-1.5 space-y-0.5">
                      <span className="text-[5px] font-bold text-neutral-400 block uppercase">VALID UNTIL</span>
                      <span className="text-[8px] font-black text-neutral-900 block">{selectedCert.expires_at || '-'}</span>
                      <span className="text-[4px] text-neutral-400 leading-none block uppercase">(ONLINE VERIFICATION)</span>
                    </div>
                  </div>

                  {/* Footer declaration & Notice */}
                  <div className="text-[4.5px] text-neutral-400 leading-normal text-left space-y-0.5 w-full border-t border-neutral-100 pt-1">
                    <p className="font-bold text-neutral-700">IMPORTANT NOTICE</p>
                    <p>• This result is based on visual and laboratory inspection using current data and reference standards.</p>
                    <p>• This certificate confirms the authenticity of the item examined by TRUST LAB THAILAND.</p>
                  </div>

                  {/* Footer links & QR code */}
                  <div className="flex justify-between items-end w-full pt-1 border-t border-neutral-100 text-[4.5px] text-neutral-500 font-medium">
                    <div className="space-y-0.5 text-left">
                      <span>www.trustlabthailand.com</span>
                    </div>

                    {/* QR Code generator using verifyUrl */}
                    <div className="w-8 h-8 border border-neutral-100 p-0.5 bg-white rounded shrink-0 shadow-inner">
                      <img
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=60x60&data=${encodeURIComponent(verifyUrl)}`}
                        alt="QR Code"
                        className="w-full h-full object-contain"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Certificate Control Panel actions */}
          <div className="bg-white border border-neutral-200/80 p-5 rounded-2xl shadow-sm space-y-2 select-none">
            <h4 className="text-[10px] font-black text-neutral-455 uppercase tracking-widest mb-3 border-b border-neutral-50 pb-1.5">จัดการใบเซอร์</h4>
            
            {!selectedCert.cert_id ? (
              <div className="space-y-3 text-center py-2">
                <p className="text-[11px] text-neutral-400 font-medium leading-relaxed">คิวงานตรวจนี้ไม่มีการเลือกออกใบรับรองสถาบันในตอนเปิดบิลรับเครื่อง</p>
                <button
                  onClick={handleIssueRetrospectively}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition-all flex items-center justify-center gap-1.5 shadow-md text-xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>ออกใบรับรองผลย้อนหลัง</span>
                </button>
              </div>
            ) : (
              <>
                <button
                  onClick={() => handlePrint(selectedCert.cert_id)}
                  className="w-full py-2.5 border border-neutral-200 hover:border-black text-neutral-700 hover:text-black rounded-xl transition-all flex items-center justify-center gap-1.5 bg-white shadow-sm"
                >
                  <Printer className="w-3.5 h-3.5 text-neutral-455" />
                  <span>พิมพ์ใบเซอร์</span>
                </button>

                <button
                  onClick={() => window.open(`${API_BASE_URL}/certificates/${selectedCert.cert_id}/pdf`, '_blank')}
                  className="w-full py-2.5 border border-neutral-200 hover:border-black text-neutral-700 hover:text-black rounded-xl transition-all flex items-center justify-center gap-1.5 bg-white shadow-sm"
                >
                  <Download className="w-3.5 h-3.5 text-neutral-455" />
                  <span>ดาวน์โหลด PDF</span>
                </button>

                <button
                  onClick={() => openSendModal('Email')}
                  className="w-full py-2.5 border border-neutral-200 hover:border-black text-neutral-700 hover:text-black rounded-xl transition-all flex items-center justify-center gap-1.5 bg-white shadow-sm"
                >
                  <Send className="w-3.5 h-3.5 text-neutral-455" />
                  <span>ส่งให้ลูกค้า (Email / Line)</span>
                </button>

                <button
                  onClick={handleCopyLink}
                  className="w-full py-2.5 border border-neutral-200 hover:border-black text-neutral-700 hover:text-black rounded-xl transition-all flex items-center justify-center gap-1.5 bg-white shadow-sm"
                >
                  <Link2 className="w-3.5 h-3.5 text-neutral-455" />
                  <span>คัดลอกลิงก์ตรวจสอบ</span>
                </button>

                {selectedCert.status !== 'revoked' && selectedCert.status !== 'expired' && (
                  <button
                    onClick={handleExpireCert}
                    className="w-full py-2.5 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-xl transition-all border border-amber-200 hover:border-amber-300 flex items-center justify-center gap-1.5 mt-2 font-bold"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>เปลี่ยนสถานะเป็นหมดอายุ</span>
                  </button>
                )}

                {selectedCert.status !== 'revoked' && (
                  <button
                    onClick={() => {
                      setRevokeReason('Revoked by administrator');
                      setShowRevokeModal(true);
                    }}
                    className="w-full py-2.5 bg-red-50 hover:bg-red-100 text-red-650 rounded-xl transition-all border border-red-200 hover:border-red-300 flex items-center justify-center gap-1.5 mt-2 font-bold"
                  >
                    <Ban className="w-3.5 h-3.5" />
                    <span>ยกเลิกใบเซอร์</span>
                  </button>
                )}
              </>
            )}
          </div>

          {/* Sending logs */}
          <div className="bg-white border border-neutral-200/80 p-5 rounded-2xl shadow-sm space-y-3 font-bold text-xs select-none">
            <h4 className="text-[10px] font-black text-neutral-455 uppercase tracking-widest border-b border-neutral-50 pb-1.5">ประวัติการส่งใบเซอร์</h4>
            {sendLogs.length === 0 ? (
              <p className="text-[10px] text-neutral-400 font-normal py-2 text-center">ยังไม่มีประวัติการส่งใบเซอร์ให้ลูกค้า</p>
            ) : (
              <div className="space-y-3.5 leading-relaxed">
                {sendLogs.map((log, idx) => (
                  <div key={idx} className={`flex gap-2.5 items-start ${idx > 0 ? 'border-t border-neutral-50 pt-3' : ''}`}>
                    <div className="w-7 h-7 rounded-lg bg-neutral-50 border border-neutral-200/50 flex items-center justify-center shrink-0">
                      {log.type === 'Email' ? (
                        <Mail className="w-3.5 h-3.5 text-neutral-455" />
                      ) : (
                        <MessageCircle className="w-3.5 h-3.5 text-neutral-455" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between text-[11px] leading-tight">
                        <span className="text-neutral-550 font-bold">ส่งให้ลูกค้า ({log.type})</span>
                        <span className="text-neutral-900">{log.recipient}</span>
                      </div>
                      <p className="text-[9px] text-neutral-400 font-light mt-0.5">{log.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}