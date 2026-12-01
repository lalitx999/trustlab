// app/authenzs/administator/membership/page.tsx
'use client';

import CustomerDates from '@/components/workflow/CustomerDates';
import TopupReview from '@/components/workflow/TopupReview';
import React, { useState, useEffect, useRef } from 'react';
import { api } from '@/lib/api';

export default function AdminMembershipPage() {
  const adjustmentKey = useRef('');
  const [members, setMembers] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Top-up Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [searchPhone, setSearchPhone] = useState('');
  const [selectedCust, setSelectedCust] = useState<any | null>(null);
  const [searching, setSearching] = useState(false);

  const [formData, setFormData] = useState({
    amount: 4000,
    description: 'เติมเงินเครดิตสะสมหน้าร้าน'
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const resMembers = await api.get('members');
      const resTx = await api.get('members/transactions');
      setMembers((resMembers.data || []).map((member: any) => ({ ...member, phone: member.phone_number, tier: member.membership_level_name || 'ทั่วไป' })));
      setTransactions(resTx.data || []);
    } catch (err: any) {
      setError(err.message || 'ไม่สามารถดึงข้อมูลเครดิตสมาชิกได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCustomerLookup = async () => {
    const cleanPhone = searchPhone.trim();
    if (!cleanPhone) return;

    setSearching(true);
    try {
      const response = await api.get('customers/search', { phone: cleanPhone });
      const rows = response.data || [];
      if (!Array.isArray(rows) || !rows.length) throw new Error('ไม่พบลูกค้า');
      setSelectedCust({ ...rows[0], customer_id: rows[0].id });
    } catch (err: any) {
      alert('ไม่พบรายชื่อลูกค้ารายนี้ กรุณากรอกเบอร์โทรที่ถูกต้อง');
      setSelectedCust(null);
    } finally {
      setSearching(false);
    }
  };

  const handleSubmitTopUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCust) {
      alert('กรุณาเลือกสมาชิกลูกค้าก่อนทำรายการ');
      return;
    }

    try {
      await api.post('members/credit', {
        request_key: adjustmentKey.current || (adjustmentKey.current = crypto.randomUUID()),
        reason: formData.description,
        customer_id: selectedCust.customer_id,
        amount: formData.amount,
        type: 'add',
        description: formData.description
      });
      adjustmentKey.current = '';
      alert('เติมเครดิตสะสมให้ลูกค้าสำเร็จ!');
      setModalOpen(false);
      fetchData();
    } catch (err: any) {
      alert(`เติมเงินไม่สำเร็จ: ${err.message}`);
    }
  };

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div className="flex items-center justify-between select-none">
        <div>
          <h1 className="text-2xl font-black text-neutral-900 tracking-tight uppercase">Membership & Credits</h1>
          <p className="text-xs text-neutral-400 font-light font-bold">ข้อมูลยอดเงินเครดิตคงเหลือและประวัติธุรกรรมสมาชิกทั้งหมดใน SQL</p>
        </div>
        <button
          onClick={() => {
            setSelectedCust(null);
            setSearchPhone('');
            setModalOpen(true);
          }}
          className="bg-black hover:bg-neutral-800 text-white px-4 py-2 rounded-xl text-xs font-bold uppercase transition-colors"
        >
          + เติมเงินเครดิตสะสม
        </button>
      </div>

      <TopupReview />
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
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          
          {/* Members credits balances */}
          <div className="xl:col-span-7 space-y-4">
            <h3 className="text-xs font-bold text-neutral-400 tracking-widest uppercase">รายชื่อยอดเงินสะสมสมาชิก ({members.length} รายการ)</h3>
            <div className="bg-white border border-neutral-200/80 rounded-2xl overflow-x-auto shadow-sm">
              <table className="w-full text-left text-xs divide-y divide-neutral-200/80">
                <thead className="bg-neutral-50 text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-4">ลูกค้า</th>
                    <th className="px-6 py-4">เบอร์โทรศัพท์</th>
                    <th className="px-6 py-4">ระดับสมาชิก</th>
                    <th className="px-6 py-4">วันที่ลูกค้า / สมาชิก</th><th className="px-6 py-4 text-right">ยอดเครดิตคงเหลือ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 font-bold text-neutral-800">
                  {members.map((member, index) => (
                    <tr key={member.membership_id || member.customer_id || member.id || `member-${index}`} className="hover:bg-neutral-50/50 transition-colors">
                      <td className="px-6 py-4 text-neutral-950 font-black">{member.full_name}</td>
                      <td className="px-6 py-4 text-neutral-550 font-medium">{member.phone}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase border ${
                          member.tier === 'Platinum' 
                            ? 'bg-blue-50 text-blue-800 border-blue-200' 
                            : member.tier === 'Gold'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-neutral-100 text-neutral-800 border-neutral-300'
                        }`}>
                          {member.tier}
                        </span>
                      </td>
                      <td className="px-6 py-4"><CustomerDates customer={member} /></td><td className="px-6 py-4 text-right text-neutral-950 font-extrabold font-mono">
                        ฿{Number(member.credit_balance).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Transactions Log lists */}
          <div className="xl:col-span-5 space-y-4">
            <h3 className="text-xs font-bold text-neutral-400 tracking-widest uppercase">ประวัติการใช้/เติมเครดิตล่าสุด</h3>
            <div className="bg-white border border-neutral-200/80 rounded-2xl p-4 shadow-sm space-y-3 max-h-[500px] overflow-y-auto">
              {transactions.length === 0 ? (
                <p className="text-xs text-neutral-400 font-medium text-center py-6">ไม่มีประวัติการทำธุรกรรมเครดิต</p>
              ) : (
                transactions.map((tx, index) => (
                  <div key={tx.transaction_id || tx.id || `tx-${index}`} className="border border-neutral-100 p-3.5 rounded-xl hover:border-black transition-colors flex justify-between items-start text-xs font-bold">
                    <div className="space-y-1">
                      <span className="text-neutral-900 block">{tx.full_name} ({tx.phone})</span>
                      <p className="text-[10px] text-neutral-400 font-light leading-normal">{tx.description} | {tx.created_at}</p>
                    </div>
                    <span className={`font-mono text-sm ${tx.type === 'add' ? 'text-emerald-600' : 'text-red-600'}`}>
                      {tx.type === 'add' ? '+' : '-'}฿{Number(tx.amount).toLocaleString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      )}

      {/* Top-up Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-neutral-200 rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl relative">
            <button onClick={() => setModalOpen(false)} className="absolute top-4 right-4 text-neutral-400 hover:text-black border border-neutral-200 rounded-lg w-6 h-6 flex items-center justify-center text-xs">
              ✕
            </button>
            <h2 className="text-sm font-black text-neutral-900 uppercase tracking-widest mb-6">
              เติมเครดิตสะสมพรีเมียม
            </h2>
            <form onSubmit={handleSubmitTopUp} className="space-y-4 text-xs font-bold">
              {/* Lookup by Phone */}
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-neutral-400 uppercase block">ค้นหาเบอร์สมาชิกลูกค้า *</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={searchPhone}
                    onChange={(e) => setSearchPhone(e.target.value)}
                    className="flex-1 bg-white border border-neutral-200 rounded-xl h-10 px-4 focus:outline-none focus:border-black text-neutral-800"
                    placeholder="ป้อนเบอร์โทรศัพท์ลูกค้า..."
                  />
                  <button
                    type="button"
                    disabled={searching}
                    onClick={handleCustomerLookup}
                    className="bg-black hover:bg-neutral-850 text-white rounded-xl h-10 px-4 transition-colors"
                  >
                    {searching ? '⏳' : 'ค้นหา'}
                  </button>
                </div>
              </div>

              {selectedCust && (
                <div className="p-3.5 bg-neutral-50 border border-neutral-200 rounded-xl text-[11px] leading-relaxed">
                  <span className="font-extrabold text-neutral-900 block">✓ ลูกค้าที่เลือก: คุณ {selectedCust.full_name}</span>
                  <span className="text-neutral-500 font-medium block">เบอร์ติดต่อ: {selectedCust.phone_number} | ระดับสมาชิก: {selectedCust.membership_level_name || 'ทั่วไป'}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-neutral-400 uppercase">ยอดซื้อเครดิตสะสม (บาท) *</label>
                  <input
                    type="number"
                    required
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
                    className="w-full bg-white border border-neutral-200 rounded-xl h-10 px-4 focus:outline-none focus:border-black text-neutral-800 font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-neutral-400 uppercase">หมายเหตุบิล</label>
                  <input
                    type="text"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full bg-white border border-neutral-200 rounded-xl h-10 px-4 focus:outline-none focus:border-black text-neutral-800"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={!selectedCust}
                className="w-full bg-black hover:bg-neutral-800 text-white py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors mt-6 disabled:bg-neutral-350"
              >
                ยืนยันการเติมเงิน
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
