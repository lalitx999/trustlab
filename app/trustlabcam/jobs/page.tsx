// app/trustlabcam/jobs/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useCamToast } from '../CamToastContext';
import { LogOut, RefreshCw, ChevronRight, Camera, Search, User, Calendar, FolderOpen } from 'lucide-react';

interface JobToday {
  booking_id: string;
  status: string;
  model: string | null;
  color: string | null;
  created_at: string;
  customer_name: string | null;
  customer_phone: string | null;
  category: string | null;
  brand: string | null;
  photo_count: number;
}

export default function TrustLabCamJobsPage() {
  const router = useRouter();
  const { showToast } = useCamToast();
  const [jobs, setJobs] = useState<JobToday[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [staffName, setStaffName] = useState('');

  const todayStr = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState(todayStr);

  const checkAuthAndLoad = () => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/trustlabcam');
      return;
    }

    try {
      const uStr = localStorage.getItem('user');
      if (uStr) {
        const uObj = JSON.parse(uStr);
        setStaffName(uObj.full_name || uObj.username || 'พนักงาน');
      }
    } catch (e) {
      console.error(e);
    }

    fetchTodayJobs(selectedDate);
  };

  const fetchTodayJobs = async (targetDate: string = selectedDate) => {
    setLoading(true);
    try {
      const endpoint = targetDate ? `bookings/today?date=${targetDate}` : 'bookings/today';
      const res = await api.get(endpoint);
      setJobs(res.data || []);
    } catch (err: any) {
      showToast(err.message || 'ไม่สามารถดึงข้อมูลรายการได้', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuthAndLoad();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (selectedDate) {
      fetchTodayJobs(selectedDate);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    showToast('ออกจากระบบเรียบร้อย', 'info');
    router.push('/trustlabcam');
  };

  const filteredJobs = jobs.filter(job => {
    const query = searchTerm.toLowerCase();
    return (
      (job.booking_id || '').toLowerCase().includes(query) ||
      (job.customer_name || '').toLowerCase().includes(query) ||
      (job.brand || '').toLowerCase().includes(query) ||
      (job.model || '').toLowerCase().includes(query)
    );
  });

  const isToday = selectedDate === todayStr;

  const formattedSelectedDate = (() => {
    try {
      if (!selectedDate) return '';
      const [y, m, d] = selectedDate.split('-').map(Number);
      const dateObj = new Date(y, m - 1, d);
      return dateObj.toLocaleDateString('th-TH', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch {
      return selectedDate;
    }
  })();

  return (
    <div className="flex-1 flex flex-col h-screen text-gray-800 overflow-hidden bg-gray-50">
      {/* Top sticky header */}
      <header className="px-4 py-4 bg-white border-b border-gray-100 flex justify-between items-center z-10 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-semibold text-sm border border-blue-100">
            <Camera className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-sm font-semibold tracking-tight text-gray-800">TrustLab Cam</h1>
            <div className="flex items-center gap-1.5">
              <User className="w-3 h-3 text-gray-400" />
              <span className="text-[10px] text-gray-400 font-medium">{staffName}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => fetchTodayJobs(selectedDate)}
            disabled={loading}
            className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-50 transition-colors"
            title="รีเฟรชรายการ"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
            title="ออกจากระบบ"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Search Bar */}
      <div className="px-4 py-3 bg-white border-b border-gray-100 flex-shrink-0">
        <div className="relative">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="ค้นหารหัสจอง, ชื่อลูกค้า, แบรนด์..."
            className="w-full bg-gray-50 border border-gray-200 rounded-xl h-10 pl-9 pr-4 text-sm text-gray-700 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all placeholder-gray-400"
          />
        </div>
      </div>

      {/* Main Jobs Scroll Area */}
      <main className="flex-1 overflow-y-auto px-4 py-4 pb-8 bg-gray-50">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-gray-500">
              {isToday ? `รายการคิวจองวันนี้ (${filteredJobs.length})` : `รายการคิวจองวันที่ ${formattedSelectedDate} (${filteredJobs.length})`}
            </span>
            {!isToday && (
              <button
                type="button"
                onClick={() => setSelectedDate(todayStr)}
                className="text-[10px] font-bold text-blue-600 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-md hover:bg-blue-100 transition-colors"
              >
                กลับมาวันนี้
              </button>
            )}
          </div>

          <label
            className="relative text-[10px] text-gray-600 bg-white border border-gray-200 hover:border-blue-400 px-3 py-1.5 rounded-xl font-medium flex items-center gap-1.5 cursor-pointer shadow-sm transition-all active:scale-95"
            onClick={(e) => {
              const dateInput = e.currentTarget.querySelector('input[type="date"]') as HTMLInputElement | null;
              if (dateInput && typeof dateInput.showPicker === 'function') {
                try {
                  dateInput.showPicker();
                } catch (err) {
                  // Fallback for browsers that handle native clicks
                }
              }
            }}
          >
            <Calendar className="w-3.5 h-3.5 text-blue-600" />
            <span className="font-semibold text-gray-800">{formattedSelectedDate}</span>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => {
                if (e.target.value) {
                  setSelectedDate(e.target.value);
                }
              }}
              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
            />
          </label>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3 text-gray-400">
            <RefreshCw className="w-6 h-6 animate-spin text-blue-500" />
            <span className="text-xs font-medium">กำลังโหลดรายการ...</span>
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="text-center py-20 space-y-3 bg-white rounded-2xl border border-gray-100 p-8">
            <div className="text-4xl text-gray-300">📋</div>
            <p className="text-gray-500 font-medium text-sm">
              {isToday ? 'ไม่พบรายการงานตรวจของวันนี้' : `ไม่พบรายการงานตรวจของวันที่ ${formattedSelectedDate}`}
            </p>
            <p className="text-gray-400 text-xs leading-relaxed max-w-xs mx-auto">
              ไม่มีการบันทึกคิวงานเข้ามาในวันที่เลือก หรือลองค้นหาด้วยคำอื่นที่เจาะจงขึ้น
            </p>
            {!isToday && (
              <button
                type="button"
                onClick={() => setSelectedDate(todayStr)}
                className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-4 py-2 rounded-xl transition-all"
              >
                ดูรายการของวันนี้
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredJobs.map((job) => {
              const maxReached = job.photo_count >= 30;
              return (
                <div
                  key={job.booking_id}
                  onClick={() => router.push(`/trustlabcam/jobs/${job.booking_id}`)}
                  className="bg-white border border-gray-100 hover:border-blue-200 rounded-2xl p-4 flex justify-between items-center cursor-pointer transition-all shadow-sm hover:shadow-md active:scale-[0.99]"
                >
                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-mono font-semibold text-gray-800">
                        {job.booking_id}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
                      <div className="text-gray-500 truncate">
                        <span className="font-medium text-gray-400">ลูกค้า:</span>{' '}
                        <span className="font-medium text-gray-700">{job.customer_name || 'ลูกค้าทั่วไป'}</span>
                      </div>
                      <div className="text-gray-500 text-right truncate">
                        <span className="font-medium text-gray-400">ประเภท:</span>{' '}
                        <span className="font-medium text-gray-700">{job.category || 'กระเป๋า'}</span>
                      </div>
                      <div className="col-span-2 text-gray-600 font-medium truncate">
                        {job.brand} {job.model && `• ${job.model}`}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 pl-4 flex-shrink-0">
                    <div className="flex flex-col items-end gap-1.5">
                      <span className={`px-2.5 py-1 rounded-lg text-[10px] font-medium flex items-center gap-1.5 ${maxReached
                          ? 'bg-red-50 text-red-600 border border-red-100'
                          : job.photo_count > 0
                            ? 'bg-green-50 text-green-600 border border-green-100'
                            : 'bg-gray-50 text-gray-400 border border-gray-200'
                        }`}>
                        <Camera className="w-3 h-3" />
                        <span>{job.photo_count}/30</span>
                      </span>

                      <span className={`text-[9px] font-medium px-2.5 py-0.5 rounded-full ${job.status === 'pending' ? 'bg-amber-50 text-amber-600 border border-amber-100'
                          : job.status === 'completed' ? 'bg-green-50 text-green-600 border border-green-100'
                            : 'bg-gray-50 text-gray-400 border border-gray-200'
                        }`}>
                        {job.status === 'pending' ? 'รอตรวจ' : job.status === 'completed' ? 'ตรวจเสร็จ' : job.status}
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-300" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}