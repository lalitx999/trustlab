// app/authenzs/administator/settings/users/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { api } from '@/lib/api';

export default function AdminUsersSettingsPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [modalOpen, setModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    username: '',
    password: '',
    full_name: '',
    email: '',
    phone: '',
    role: 'front' as 'admin' | 'manager' | 'expert' | 'front'
  });

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await api.get('users');
      setUsers(res.data || []);
    } catch (err: any) {
      setError(err.message || 'ไม่สามารถดึงข้อมูลพนักงานขายได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleOpenAdd = () => {
    setEditMode(false);
    setSelectedUserId(null);
    setFormData({
      username: '',
      password: '',
      full_name: '',
      email: '',
      phone: '',
      role: 'front'
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (user: any) => {
    setEditMode(true);
    setSelectedUserId(user.user_id);
    setFormData({
      username: user.username,
      password: '', // blank means no password update
      full_name: user.full_name,
      email: user.email || '',
      phone: user.phone || '',
      role: user.role
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editMode && selectedUserId) {
        await api.put(`users/${selectedUserId}`, formData);
        alert('แก้ไขข้อมูลพนักงานสำเร็จ!');
      } else {
        await api.post('users', formData);
        alert('เพิ่มพนักงานสำเร็จ!');
      }
      setModalOpen(false);
      fetchUsers();
    } catch (err: any) {
      alert(`ทำรายการไม่สำเร็จ: ${err.message}`);
    }
  };

  const handleDelete = async (userId: number) => {
    if (!confirm('คุณแน่ใจว่าต้องการลบพนักงานรายนี้ออกจากระบบ?')) return;
    try {
      await api.delete(`users/${userId}`);
      alert('ลบข้อมูลเรียบร้อย!');
      fetchUsers();
    } catch (err: any) {
      alert(`ลบไม่สำเร็จ: ${err.message}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between select-none">
        <div>
          <h1 className="text-2xl font-black text-neutral-900 tracking-tight uppercase">User Management</h1>
          <p className="text-xs text-neutral-400 font-light font-bold">จัดการข้อมูลพนักงานขายและเจ้าหน้าที่วิเคราะห์ระบบหน้าร้าน</p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="bg-black hover:bg-neutral-800 text-white px-4 py-2 rounded-xl text-xs font-bold uppercase transition-colors"
        >
          + เพิ่มพนักงาน
        </button>
      </div>

      {loading ? (
        <div className="bg-white border border-neutral-200 rounded-2xl p-12 text-center select-none shadow-sm">
          <span className="w-8 h-8 border-2 border-black border-t-transparent rounded-full animate-spin inline-block"></span>
          <p className="text-xs text-neutral-400 mt-2 font-bold">กำลังดึงข้อมูล...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-2xl text-xs font-bold">
          ⚠ เกิดข้อผิดพลาด: {error}
        </div>
      ) : (
        <div className="bg-white border border-neutral-200/80 rounded-2xl overflow-hidden shadow-sm">
          <table className="w-full text-left text-xs divide-y divide-neutral-200/80">
            <thead className="bg-neutral-50 text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">ID</th>
                <th className="px-6 py-4">ชื่อพนักงาน</th>
                <th className="px-6 py-4">ตำแหน่ง</th>
                <th className="px-6 py-4">Username</th>
                <th className="px-6 py-4">อีเมล</th>
                <th className="px-6 py-4">สถานะ</th>
                <th className="px-6 py-4 text-right">การกระทำ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 font-bold text-neutral-800">
              {users.map((member) => (
                <tr key={member.user_id} className="hover:bg-neutral-50/50 transition-colors">
                  <td className="px-6 py-4 text-neutral-950">#{member.user_id}</td>
                  <td className="px-6 py-4">{member.full_name}</td>
                  <td className="px-6 py-4 font-medium text-neutral-500 capitalize">{member.role}</td>
                  <td className="px-6 py-4">{member.username}</td>
                  <td className="px-6 py-4 font-mono">{member.email || '-'}</td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase border bg-emerald-50 text-emerald-800 border-emerald-200">
                      {member.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-1.5">
                    <button
                      onClick={() => handleOpenEdit(member)}
                      className="bg-neutral-100 hover:bg-neutral-200 text-black px-2.5 py-1.5 rounded-lg text-[10px] font-bold transition-colors"
                    >
                      แก้ไข
                    </button>
                    <button
                      onClick={() => handleDelete(member.user_id)}
                      className="border border-neutral-200 hover:border-red-300 text-neutral-500 hover:text-red-600 px-2.5 py-1.5 rounded-lg text-[10px] font-bold transition-colors"
                    >
                      ลบ
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal CRUD Form */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-neutral-200 rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl relative">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 text-neutral-400 hover:text-black border border-neutral-200 rounded-lg w-6 h-6 flex items-center justify-center text-xs"
            >
              ✕
            </button>
            <h2 className="text-sm font-black text-neutral-900 uppercase tracking-widest mb-6">
              {editMode ? 'แก้ไขพนักงาน' : 'เพิ่มพนักงานใหม่'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4 text-xs font-bold">
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-neutral-400 uppercase">ชื่อ-นามสกุล *</label>
                <input
                  type="text"
                  required
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  className="w-full bg-white border border-neutral-200 rounded-xl h-10 px-4 focus:outline-none focus:border-black text-neutral-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-neutral-400 uppercase">Username *</label>
                  <input
                    type="text"
                    required
                    disabled={editMode}
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    className="w-full bg-white border border-neutral-200 rounded-xl h-10 px-4 focus:outline-none focus:border-black text-neutral-800 disabled:bg-neutral-50"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-neutral-400 uppercase">
                    {editMode ? 'รหัสผ่านใหม่ (ว่างไว้ถ้าไม่แก้)' : 'รหัสผ่าน *'}
                  </label>
                  <input
                    type="password"
                    required={!editMode}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full bg-white border border-neutral-200 rounded-xl h-10 px-4 focus:outline-none focus:border-black text-neutral-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-neutral-400 uppercase">อีเมล</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-white border border-neutral-200 rounded-xl h-10 px-4 focus:outline-none focus:border-black text-neutral-800"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-neutral-400 uppercase">ตำแหน่ง (Role)</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value as any })}
                    className="w-full bg-white border border-neutral-200 rounded-xl h-10 px-4 focus:outline-none focus:border-black text-neutral-800 font-bold"
                  >
                    <option value="front">Front Counter (ฝ่ายขาย)</option>
                    <option value="expert">Expert Specialist (นักตรวจ)</option>
                    <option value="manager">Manager (ผู้จัดการ)</option>
                    <option value="admin">System Admin (ผู้ดูแลระบบ)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-neutral-400 uppercase">เบอร์โทรศัพท์</label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full bg-white border border-neutral-200 rounded-xl h-10 px-4 focus:outline-none focus:border-black text-neutral-800"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-black hover:bg-neutral-800 text-white py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors mt-6"
              >
                {editMode ? 'บันทึกการแก้ไข' : 'สร้างบัญชีพนักงาน'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
