// app/authenzs/administator/contacts/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { useToast } from '../layout';
import { 
  Mail, Users, Check, Trash2, X, Eye, 
  MessageSquare, Building2, Calendar, Phone, Globe, Info, Loader2 
} from 'lucide-react';

export default function AdminContactsPage() {
  const { showToast } = useToast();
  
  const [activeTab, setActiveTab] = useState<'contacts' | 'partners'>('contacts');
  const [contacts, setContacts] = useState<any[]>([]);
  const [partners, setPartners] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modals for full message viewing
  const [selectedContact, setSelectedContact] = useState<any | null>(null);
  const [selectedPartner, setSelectedPartner] = useState<any | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');
      const resContacts = await api.get('contacts');
      const resPartners = await api.get('partners');
      setContacts(resContacts.data || []);
      setPartners(resPartners.data || []);
    } catch (err: any) {
      setError(err.message || 'ไม่สามารถดึงข้อมูลพาร์ทเนอร์และผู้ติดต่อได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // --- Contacts Actions ---
  const handleMarkContactRead = async (id: number) => {
    try {
      await api.put(`contacts/${id}`, { status: 'read' });
      showToast('ทำเครื่องหมายอ่านแล้วสำเร็จ', 'success');
      if (selectedContact && selectedContact.contact_id === id) {
        setSelectedContact({ ...selectedContact, status: 'read' });
      }
      fetchData();
    } catch (err: any) {
      showToast(`ทำรายการไม่สำเร็จ: ${err.message}`, 'error');
    }
  };

  const handleDeleteContact = async (id: number) => {
    if (!confirm('ยืนยันที่จะลบข้อความติดต่อนี้นออกจากระบบถาวร?')) return;
    try {
      await api.delete(`contacts/${id}`);
      showToast('ลบข้อความเรียบร้อย', 'success');
      setSelectedContact(null);
      fetchData();
    } catch (err: any) {
      showToast(`ลบไม่สำเร็จ: ${err.message}`, 'error');
    }
  };

  // --- Partners Actions ---
  const handleUpdatePartnerStatus = async (id: number, status: 'approved' | 'rejected') => {
    try {
      await api.put(`partners/${id}`, { status });
      showToast(`ปรับปรุงสถานะเป็น ${status === 'approved' ? 'อนุมัติ' : 'ปฏิเสธ'} เรียบร้อย`, 'success');
      if (selectedPartner && selectedPartner.partner_id === id) {
        setSelectedPartner({ ...selectedPartner, status });
      }
      fetchData();
    } catch (err: any) {
      showToast(`ปรับปรุงสถานะไม่สำเร็จ: ${err.message}`, 'error');
    }
  };

  const handleDeletePartner = async (id: number) => {
    if (!confirm('ยืนยันที่จะลบใบสมัครพาร์ทเนอร์นี้ออกจากระบบถาวร?')) return;
    try {
      await api.delete(`partners/${id}`);
      showToast('ลบใบสมัครเรียบร้อย', 'success');
      setSelectedPartner(null);
      fetchData();
    } catch (err: any) {
      showToast(`ลบไม่สำเร็จ: ${err.message}`, 'error');
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div className="flex items-center justify-between select-none">
        <div>
          <h1 className="text-2xl font-black text-neutral-900 tracking-tight uppercase">Inquiries & Applications</h1>
          <p className="text-xs text-neutral-400 font-bold">ข้อมูลการติดต่อทั่วไปและใบสมัครเข้าร่วมเป็นพาร์ทเนอร์ร้านค้า</p>
        </div>
        <button
          onClick={fetchData}
          className="px-4 py-2 border border-neutral-200 hover:border-black text-neutral-700 hover:text-black rounded-xl text-xs font-bold bg-white transition-all shadow-sm"
        >
          🔄 รีเฟรชข้อมูล
        </button>
      </div>

      {/* Tabs Selector */}
      <div className="flex border-b border-neutral-200 text-xs font-bold uppercase select-none">
        <button
          onClick={() => setActiveTab('contacts')}
          className={`px-6 py-3 border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'contacts' 
              ? 'border-black text-black' 
              : 'border-transparent text-neutral-400 hover:text-black'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>ข้อความติดต่อทั่วไป ({contacts.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('partners')}
          className={`px-6 py-3 border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'partners' 
              ? 'border-black text-black' 
              : 'border-transparent text-neutral-400 hover:text-black'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>ใบสมัครพาร์ทเนอร์ ({partners.length})</span>
        </button>
      </div>

      {loading ? (
        <div className="bg-white border border-neutral-200 rounded-3xl p-16 text-center select-none shadow-sm flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 text-black animate-spin" />
          <p className="text-xs text-neutral-400 font-bold tracking-widest uppercase">กำลังดึงข้อมูล...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-750 p-6 rounded-2xl text-xs font-bold">
          ⚠ เกิดข้อผิดพลาด: {error}
        </div>
      ) : activeTab === 'contacts' ? (
        /* TAB 1: Contacts list */
        <div className="bg-white border border-neutral-200/80 rounded-2xl overflow-hidden shadow-sm">
          {contacts.length === 0 ? (
            <div className="p-12 text-center text-neutral-400 select-none font-bold">
              <Mail className="w-8 h-8 text-neutral-300 mx-auto mb-2" />
              <p className="text-xs">ไม่มีข้อความติดต่อเข้ามาในขณะนี้</p>
            </div>
          ) : (
            <table className="w-full text-left text-xs divide-y divide-neutral-200/80">
              <thead className="bg-neutral-50 text-[10px] font-bold text-neutral-450 uppercase tracking-wider select-none">
                <tr>
                  <th className="px-6 py-4">สถานะ</th>
                  <th className="px-6 py-4">ผู้ติดต่อ</th>
                  <th className="px-6 py-4">ช่องทางติดต่อ</th>
                  <th className="px-6 py-4">หัวข้อ</th>
                  <th className="px-6 py-4">ส่งเมื่อ</th>
                  <th className="px-6 py-4 text-right">การจัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 font-bold text-neutral-800">
                {contacts.map((c) => (
                  <tr key={c.contact_id} className={`hover:bg-neutral-50/55 transition-colors ${c.status === 'unread' ? 'bg-amber-50/20' : ''}`}>
                    <td className="px-6 py-4">
                      {c.status === 'unread' ? (
                        <span className="px-2 py-0.5 rounded-full text-[9px] bg-amber-50 text-amber-800 border border-amber-200 font-black">UNREAD</span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[9px] bg-neutral-100 text-neutral-500 border border-neutral-200 font-black">READ</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-neutral-900">{c.name}</td>
                    <td className="px-6 py-4 text-neutral-500 font-semibold font-mono">
                      {c.email} {c.phone && <span className="block text-[10px] text-neutral-400">{c.phone}</span>}
                    </td>
                    <td className="px-6 py-4 text-neutral-850 truncate max-w-[200px]">{c.subject}</td>
                    <td className="px-6 py-4 text-neutral-455 font-normal">{new Date(c.created_at).toLocaleString('th-TH')}</td>
                    <td className="px-6 py-4 text-right space-x-1.5">
                      <button
                        onClick={() => setSelectedContact(c)}
                        className="bg-neutral-100 hover:bg-neutral-250 text-black px-2.5 py-1.5 rounded-lg text-[10px] transition-colors"
                      >
                        เปิดอ่าน
                      </button>
                      <button
                        onClick={() => handleDeleteContact(c.contact_id)}
                        className="text-neutral-400 hover:text-red-650 px-2.5 py-1.5 transition-colors"
                      >
                        ลบ
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      ) : (
        /* TAB 2: Partners list */
        <div className="bg-white border border-neutral-200/80 rounded-2xl overflow-hidden shadow-sm">
          {partners.length === 0 ? (
            <div className="p-12 text-center text-neutral-400 select-none font-bold">
              <Building2 className="w-8 h-8 text-neutral-300 mx-auto mb-2" />
              <p className="text-xs">ไม่มีใบสมัครพาร์ทเนอร์ส่งเข้ามาในขณะนี้</p>
            </div>
          ) : (
            <table className="w-full text-left text-xs divide-y divide-neutral-200/80">
              <thead className="bg-neutral-50 text-[10px] font-bold text-neutral-450 uppercase tracking-wider select-none">
                <tr>
                  <th className="px-6 py-4">สถานะ</th>
                  <th className="px-6 py-4">ชื่อธุรกิจ / ร้านค้า</th>
                  <th className="px-6 py-4">ผู้ติดต่อ</th>
                  <th className="px-6 py-4">ช่องทางติดต่อ</th>
                  <th className="px-6 py-4">ส่งเมื่อ</th>
                  <th className="px-6 py-4 text-right">การจัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 font-bold text-neutral-800">
                {partners.map((p) => (
                  <tr key={p.partner_id} className="hover:bg-neutral-50/55 transition-colors">
                    <td className="px-6 py-4">
                      {p.status === 'pending' ? (
                        <span className="px-2 py-0.5 rounded-full text-[9px] bg-amber-50 text-amber-800 border border-amber-200 font-black">PENDING</span>
                      ) : p.status === 'approved' ? (
                        <span className="px-2 py-0.5 rounded-full text-[9px] bg-emerald-50 text-emerald-800 border border-emerald-200 font-black">APPROVED</span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[9px] bg-red-50 text-red-800 border border-red-200 font-black">REJECTED</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-neutral-900 font-extrabold uppercase tracking-wide">{p.company_name}</td>
                    <td className="px-6 py-4 text-neutral-850">{p.contact_name}</td>
                    <td className="px-6 py-4 text-neutral-500 font-semibold font-mono">
                      {p.email} <span className="block text-[10px] text-neutral-400">{p.phone}</span>
                    </td>
                    <td className="px-6 py-4 text-neutral-455 font-normal">{new Date(p.created_at).toLocaleString('th-TH')}</td>
                    <td className="px-6 py-4 text-right space-x-1.5">
                      <button
                        onClick={() => setSelectedPartner(p)}
                        className="bg-neutral-100 hover:bg-neutral-250 text-black px-2.5 py-1.5 rounded-lg text-[10px] transition-colors"
                      >
                        ตรวจสอบ
                      </button>
                      <button
                        onClick={() => handleDeletePartner(p.partner_id)}
                        className="text-neutral-400 hover:text-red-650 px-2.5 py-1.5 transition-colors"
                      >
                        ลบ
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* MODAL 1: Contact Message Details */}
      {selectedContact && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white border border-neutral-200 rounded-3xl p-6 md:p-8 max-w-lg w-full shadow-2xl relative animate-fade-in text-xs font-bold text-neutral-800">
            <button
              onClick={() => setSelectedContact(null)}
              className="absolute top-4 right-4 text-neutral-400 hover:text-black border border-neutral-200 rounded-lg w-6 h-6 flex items-center justify-center text-xs"
            >
              ✕
            </button>
            <h3 className="text-sm font-black text-neutral-900 uppercase tracking-widest mb-6 flex items-center gap-2">
              <Mail className="w-4 h-4 text-neutral-600" />
              <span>รายละเอียดการติดต่อ</span>
            </h3>

            <div className="space-y-4 leading-relaxed divide-y divide-neutral-100">
              <div className="pt-2 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[9px] text-neutral-400 uppercase tracking-wider">ชื่อผู้ส่งติดต่อ</p>
                  <p className="text-neutral-900 text-sm mt-0.5">{selectedContact.name}</p>
                </div>
                <div>
                  <p className="text-[9px] text-neutral-400 uppercase tracking-wider">สถานะเรื่อง</p>
                  <p className="mt-1">
                    {selectedContact.status === 'unread' ? (
                      <span className="px-2 py-0.5 rounded-full text-[9px] bg-amber-50 text-amber-800 border border-amber-200">ยังไม่ได้อ่าน</span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[9px] bg-neutral-100 text-neutral-500 border border-neutral-200">เปิดอ่านแล้ว</span>
                    )}
                  </p>
                </div>
              </div>

              <div className="pt-3 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[9px] text-neutral-400 uppercase tracking-wider">อีเมลติดต่อ</p>
                  <p className="text-neutral-900 font-mono mt-0.5">{selectedContact.email}</p>
                </div>
                <div>
                  <p className="text-[9px] text-neutral-400 uppercase tracking-wider">เบอร์โทรศัพท์</p>
                  <p className="text-neutral-900 font-mono mt-0.5">{selectedContact.phone || '-'}</p>
                </div>
              </div>

              <div className="pt-3">
                <p className="text-[9px] text-neutral-400 uppercase tracking-wider">หัวข้อการติดต่อ</p>
                <p className="text-neutral-900 font-black mt-0.5 text-sm">{selectedContact.subject}</p>
              </div>

              <div className="pt-3">
                <p className="text-[9px] text-neutral-400 uppercase tracking-wider">ข้อความ / รายละเอียด</p>
                <div className="bg-neutral-50 border border-neutral-100 rounded-xl p-4 text-neutral-750 font-normal leading-relaxed mt-1 whitespace-pre-wrap">
                  {selectedContact.message}
                </div>
              </div>

              <div className="pt-4 flex gap-2 justify-end">
                {selectedContact.status === 'unread' && (
                  <button
                    onClick={() => handleMarkContactRead(selectedContact.contact_id)}
                    className="bg-black hover:bg-neutral-850 text-white px-4 py-2 rounded-xl text-[10px] font-bold uppercase transition-colors"
                  >
                    ทำเครื่องหมายอ่านแล้ว
                  </button>
                )}
                <button
                  onClick={() => handleDeleteContact(selectedContact.contact_id)}
                  className="border border-neutral-200 hover:border-red-300 text-neutral-500 hover:text-red-650 px-4 py-2 rounded-xl text-[10px] font-bold uppercase transition-colors"
                >
                  ลบข้อความนี้
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: Partner Inquiry Details */}
      {selectedPartner && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white border border-neutral-200 rounded-3xl p-6 md:p-8 max-w-lg w-full shadow-2xl relative animate-fade-in text-xs font-bold text-neutral-800">
            <button
              onClick={() => setSelectedPartner(null)}
              className="absolute top-4 right-4 text-neutral-400 hover:text-black border border-neutral-200 rounded-lg w-6 h-6 flex items-center justify-center text-xs"
            >
              ✕
            </button>
            <h3 className="text-sm font-black text-neutral-900 uppercase tracking-widest mb-6 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-neutral-600" />
              <span>รายละเอียดคำสมัครพาร์ทเนอร์</span>
            </h3>

            <div className="space-y-4 leading-relaxed divide-y divide-neutral-100">
              <div className="pt-2 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[9px] text-neutral-400 uppercase tracking-wider">ชื่อร้านค้า / ธุรกิจ</p>
                  <p className="text-neutral-900 text-sm mt-0.5 uppercase font-black">{selectedPartner.company_name}</p>
                </div>
                <div>
                  <p className="text-[9px] text-neutral-400 uppercase tracking-wider">สถานะใบสมัคร</p>
                  <p className="mt-1">
                    {selectedPartner.status === 'pending' ? (
                      <span className="px-2 py-0.5 rounded-full text-[9px] bg-amber-50 text-amber-800 border border-amber-200">กำลังรอการตรวจสอบ</span>
                    ) : selectedPartner.status === 'approved' ? (
                      <span className="px-2 py-0.5 rounded-full text-[9px] bg-emerald-50 text-emerald-800 border border-emerald-200">อนุมัติเข้าร่วม</span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[9px] bg-red-50 text-red-800 border border-red-200">ปฏิเสธใบสมัคร</span>
                    )}
                  </p>
                </div>
              </div>

              <div className="pt-3 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[9px] text-neutral-400 uppercase tracking-wider">ผู้ติดต่อประสานงาน</p>
                  <p className="text-neutral-900 mt-0.5">{selectedPartner.contact_name}</p>
                </div>
                <div>
                  <p className="text-[9px] text-neutral-400 uppercase tracking-wider">เบอร์โทรศัพท์ติดต่อ</p>
                  <p className="text-neutral-900 font-mono mt-0.5">{selectedPartner.phone}</p>
                </div>
              </div>

              <div className="pt-3 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[9px] text-neutral-400 uppercase tracking-wider">อีเมลสำหรับพาร์ทเนอร์</p>
                  <p className="text-neutral-900 font-mono mt-0.5">{selectedPartner.email}</p>
                </div>
                <div>
                  <p className="text-[9px] text-neutral-400 uppercase tracking-wider">ลิงก์เว็บไซต์ / เพจร้านค้า</p>
                  <p className="text-neutral-900 font-mono mt-0.5 truncate max-w-[150px]">
                    {selectedPartner.business_type ? (
                      <a href={selectedPartner.business_type} target="_blank" rel="noopener noreferrer" className="text-amber-600 underline flex items-center gap-1">
                        <Globe className="w-3 h-3 inline-block" />
                        <span>เปิดเพจร้านค้า</span>
                      </a>
                    ) : '-'}
                  </p>
                </div>
              </div>

              <div className="pt-3">
                <p className="text-[9px] text-neutral-400 uppercase tracking-wider">ข้อเสนอหรือความต้องการอื่นเพิ่มเติม</p>
                <div className="bg-neutral-50 border border-neutral-100 rounded-xl p-4 text-neutral-750 font-normal leading-relaxed mt-1 whitespace-pre-wrap">
                  {selectedPartner.message || 'ไม่มีโน้ตเพิ่มเติม'}
                </div>
              </div>

              <div className="pt-4 flex gap-2 justify-end">
                {selectedPartner.status === 'pending' && (
                  <>
                    <button
                      onClick={() => handleUpdatePartnerStatus(selectedPartner.partner_id, 'approved')}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-[10px] font-bold uppercase transition-colors"
                    >
                      อนุมัติพาร์ทเนอร์
                    </button>
                    <button
                      onClick={() => handleUpdatePartnerStatus(selectedPartner.partner_id, 'rejected')}
                      className="border border-neutral-200 hover:border-red-200 text-red-650 px-4 py-2 rounded-xl text-[10px] font-bold uppercase transition-colors"
                    >
                      ปฏิเสธใบสมัคร
                    </button>
                  </>
                )}
                <button
                  onClick={() => handleDeletePartner(selectedPartner.partner_id)}
                  className="text-neutral-400 hover:text-red-650 px-4 py-2 text-[10px] font-bold uppercase transition-colors"
                >
                  ลบใบสมัครนี้
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
