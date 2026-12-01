// app/trustlabcam/jobs/[jobId]/page.tsx
'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { api } from '@/lib/api';
import { readPhoto } from '@/lib/workflow-api';
import { useCamToast } from '../../CamToastContext';
import { ChevronLeft, Camera, RefreshCw, X, Loader2, Play, Circle, Image, User, Package, ArrowUp } from 'lucide-react';

interface JobDetail {
  booking_id: string;
  status: string;
  model: string | null;
  brand: string | null;
  customer_name: string | null;
  category: string | null;
}

export default function TrustLabCamWorkspacePage() {
  const router = useRouter();
  const params = useParams();
  const { showToast } = useCamToast();
  const jobId = params.jobId as string;

  const [job, setJob] = useState<JobDetail | null>(null);
  const [existingPhotosCount, setExistingPhotosCount] = useState(0);
  const [capturedPhotos, setCapturedPhotos] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const loadJobData = async () => {
    setLoading(true);
    try {
      const jobRes = await api.get(`bookings/${jobId}`);
      if (jobRes.data) {
        const j = jobRes.data;
        setJob({
          booking_id: j.booking_id,
          status: j.status,
          model: j.model,
          brand: j.brand_name || j.brand,
          customer_name: j.customer_name || (j.customer ? j.customer.full_name : 'ลูกค้าทั่วไป'),
          category: j.category_name || j.category
        });
      }

      const photosRes = await api.get(`bookings/${jobId}/photos`);
      // Cap only counts staff (TrustLabCam) photos — this tool never touches the customer's own upload
      setExistingPhotosCount(Array.isArray(photosRes.data?.staff) ? photosRes.data.staff.length : 0);
    } catch (err: any) {
      showToast('ไม่สามารถโหลดข้อมูลของงานตรวจนี้ได้', 'error');
      router.push('/trustlabcam/jobs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/trustlabcam');
      return;
    }
    loadJobData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobId]);

  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, []);



  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const startCameraStream = async () => {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setCameraActive(true);
    } catch (err: any) {
      setCameraError(
        err.name === 'NotAllowedError' ? 'กรุณาอนุญาตให้เข้าถึงกล้อง'
          : err.name === 'NotFoundError' ? 'ไม่พบกล้องบนอุปกรณ์นี้'
            : `เกิดข้อผิดพลาด: ${err.message}`
      );
      setCameraActive(false);
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const totalCurrent = existingPhotosCount + capturedPhotos.length;
    if (totalCurrent >= 30) {
      showToast('งานตรวจนี้มีรูปครบ 30 ภาพแล้ว', 'error');
      return;
    }

    const video = videoRef.current;
    
    // Limit max resolution to avoid OOM crash on mobile browsers
    const maxDimension = 1280; 
    let width = video.videoWidth || 1280;
    let height = video.videoHeight || 720;
    
    if (width > maxDimension || height > maxDimension) {
      if (width > height) {
        height = Math.round((height * maxDimension) / width);
        width = maxDimension;
      } else {
        width = Math.round((width * maxDimension) / height);
        height = maxDimension;
      }
    }
    
    // Create temporary canvas dynamically to prevent Safari WebKit context reuse crash
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, width, height);

    const base64 = canvas.toDataURL('image/jpeg', 0.80);
    
    // Release canvas context memory immediately
    canvas.width = 0;
    canvas.height = 0;

    setCapturedPhotos(prev => [...prev, base64]);
    showToast(`ถ่ายรูปที่ ${totalCurrent + 1} เรียบร้อย`, 'success');
  };

  const deleteCapturedPhoto = (idx: number) => {
    setCapturedPhotos(prev => prev.filter((_, i) => i !== idx));
  };

  const handleUploadAll = async () => {
    if (capturedPhotos.length === 0) return;
    setSubmitting(true);
    try {
      const res = await api.post(`bookings/${jobId}/photos`, {
        photos: capturedPhotos
      });

      if (res.data) {
        showToast(`อัปโหลดรูปภาพสำเร็จ ${res.data.added} ภาพ`, 'success');
        setCapturedPhotos([]);
        stopCameraStream();
        loadJobData();
      }
    } catch (err: any) {
      showToast(err.message || 'อัปโหลดรูปภาพล้มเหลว', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const totalPhotosCount = existingPhotosCount + capturedPhotos.length;

  return (
    <div className="flex-1 flex flex-col h-screen text-gray-800 overflow-hidden bg-gray-50">

      {/* Top sticky header */}
      <header className="px-4 py-4 bg-white border-b border-gray-100 flex justify-between items-center z-10 flex-shrink-0">
        <button
          type="button"
          onClick={() => {
            stopCameraStream();
            router.push('/trustlabcam/jobs');
          }}
          className="p-2 -ml-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="text-center">
          <span className="text-[10px] text-blue-600 font-mono font-semibold tracking-wider">{jobId}</span>
          <h1 className="text-xs font-medium tracking-wide text-gray-600 mt-0.5">กล้องตรวจสภาพ</h1>
        </div>

        <div className="text-right">
          <span className="text-[9px] font-medium text-gray-400">รูปภาพ</span>
          <span className={`block text-xs font-semibold font-mono ${totalPhotosCount >= 30 ? 'text-red-500' : 'text-blue-600'}`}>
            {totalPhotosCount}/30
          </span>
        </div>
      </header>

      {loading ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-3">
          <RefreshCw className="w-8 h-8 animate-spin text-blue-500" />
          <span className="text-xs font-medium text-gray-400">กำลังโหลดข้อมูล...</span>
        </div>
      ) : (
        <div className="flex-1 flex flex-col min-h-0">

          {/* Info Banner */}
          <div className="px-4 py-3 bg-white border-b border-gray-100 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-gray-400" />
              <div>
                <span className="text-[9px] text-gray-400 font-medium block">ลูกค้า</span>
                <span className="text-sm font-semibold text-gray-800">{job?.customer_name || 'ลูกค้าทั่วไป'}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 text-right">
              <Package className="w-4 h-4 text-gray-400" />
              <div>
                <span className="text-[9px] text-gray-400 font-medium block">สินค้า</span>
                <span className="text-sm font-semibold text-blue-600">{job?.brand} {job?.model && `• ${job?.model}`}</span>
              </div>
            </div>
          </div>

          {/* Viewfinder area / Camera Controls */}
          <div className="flex-1 bg-gray-900 relative flex items-center justify-center overflow-hidden min-h-0">

            {/* Video always in DOM to prevent unmount/remount crash on Safari */}
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
              style={{ display: cameraActive ? 'block' : 'none' }}
            />

            {/* Grid Overlay — only visible when camera active */}
            {cameraActive && (
              <>
                <div className="absolute inset-0 pointer-events-none"
                  style={{
                    backgroundImage: 'linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)',
                    backgroundSize: '33.33% 33.33%'
                  }}
                />

                {/* Center target cross */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-8 h-px bg-blue-400/30"></div>
                  <div className="absolute w-px h-8 bg-blue-400/30"></div>
                </div>

                {/* Live Shutter floating overlay */}
                <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex items-center gap-4 z-20">
                  <button
                    type="button"
                    onClick={stopCameraStream}
                    className="px-4 py-2 rounded-lg bg-white/10 backdrop-blur-sm border border-white/20 text-white text-xs font-medium hover:bg-white/20 transition-colors"
                  >
                    ปิดกล้อง
                  </button>
                  <button
                    type="button"
                    onClick={capturePhoto}
                    disabled={totalPhotosCount >= 30}
                    className="w-16 h-16 rounded-full bg-white border-4 border-white/30 active:scale-95 transition-all flex items-center justify-center shadow-2xl disabled:opacity-40"
                  >
                    <Circle className="w-12 h-12 text-white fill-white" />
                  </button>
                  <span className="text-[10px] font-medium text-white bg-black/40 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-white/10">
                    +{capturedPhotos.length}
                  </span>
                </div>
              </>
            )}

            {/* "Camera Off" prompt — only when NOT active */}
            {!cameraActive && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center p-8 space-y-6 max-w-xs">
                  {cameraError ? (
                    <div className="space-y-3">
                      <span className="text-3xl text-gray-400">📷</span>
                      <p className="text-sm text-red-400 font-medium">{cameraError}</p>
                      <p className="text-xs text-gray-500 leading-relaxed">
                        ตรวจสอบสิทธิ์การเข้าถึงกล้องของเบราว์เซอร์
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="w-16 h-16 rounded-full bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center mx-auto">
                        <Camera className="w-8 h-8" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-sm font-semibold text-white">กล้องปิดอยู่</h3>
                        <p className="text-xs text-gray-400 leading-relaxed max-w-xs">
                          {totalPhotosCount >= 30
                            ? 'ครบโควตา 30 ภาพแล้ว ไม่สามารถถ่ายเพิ่มได้'
                            : 'กดเปิดกล้องเพื่อเริ่มถ่ายรูปตรวจสภาพสินค้า'}
                        </p>
                      </div>
                    </div>
                  )}

                  {totalPhotosCount < 30 && (
                    <button
                      type="button"
                      onClick={startCameraStream}
                      className="px-6 py-3 bg-blue-600 text-white font-medium text-sm rounded-xl shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all active:scale-[0.98] inline-flex items-center gap-2"
                    >
                      <Play className="w-4 h-4" />
                      <span>เปิดกล้อง</span>
                    </button>
                  )}
                </div>
              </div>
            )}

          </div>

          <label className="block border-t bg-white p-4 text-sm font-medium">
            เลือกรูปจากเครื่อง / มือถือ (JPG, PNG, WebP ไม่เกิน 8 MB ต่อภาพ)
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={submitting} className="mt-2 block w-full"
              onChange={async e => {
                const files = Array.from(e.target.files || []); e.target.value = '';
                if (files.length + existingPhotosCount + capturedPhotos.length > 30) { showToast('สูงสุด 30 ภาพต่อชุดเจ้าหน้าที่', 'error'); return; }
                try { const images = await Promise.all(files.map(readPhoto)); setCapturedPhotos(prev => [...prev, ...images]); }
                catch (error) { showToast(error instanceof Error ? error.message : 'อ่านภาพไม่สำเร็จ', 'error'); }
              }} />
          </label>
          {/* Captured Photos Strip */}
          {capturedPhotos.length > 0 && (
            <div className="bg-white border-t border-gray-100 px-4 py-3 flex-shrink-0 flex flex-col gap-2">
              <span className="text-[10px] font-medium text-blue-600 flex items-center gap-1.5">
                <Image className="w-3 h-3" />
                รูปถ่ายใหม่รออัปโหลด ({capturedPhotos.length} รูป)
              </span>
              <div className="flex gap-2 overflow-x-auto pb-1" style={{ maxHeight: '80px' }}>
                {capturedPhotos.map((url, idx) => (
                  <div key={idx} className="relative flex-shrink-0 w-16 h-14 rounded-lg overflow-hidden border border-gray-200 bg-gray-50 group">
                    <img src={url} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover" />
                    <span className="absolute bottom-0 left-0 right-0 text-[7px] font-medium text-white bg-black/50 text-center py-0.5">
                      {idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => deleteCapturedPhoto(idx)}
                      className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-white/90 text-gray-600 text-xs flex items-center justify-center hover:bg-red-50 hover:text-red-500 shadow-sm transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Upload Bar */}
          {capturedPhotos.length > 0 && (
            <div className="px-4 py-4 bg-white border-t border-gray-100 flex-shrink-0 z-10">
              <button
                type="button"
                onClick={handleUploadAll}
                disabled={submitting}
                className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-300 text-white h-12 rounded-xl font-medium text-sm tracking-wide transition-all shadow-sm shadow-green-200 active:scale-[0.98] flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>กำลังอัปโหลด...</span>
                  </>
                ) : (
                  <>
                    <ArrowUp className="w-4 h-4" />
                    <span>อัปโหลดรูปภาพ ({capturedPhotos.length} รูป)</span>
                  </>
                )}
              </button>
            </div>
          )}

        </div>
      )}

      {/* Footer */}
      <footer className="py-2.5 text-center bg-white border-t border-gray-100 flex-shrink-0">
        <p className="text-[8px] text-gray-300 font-medium tracking-wider">
          TrustLab Studio • Live Photo Sync
        </p>
      </footer>

    </div>
  );
}