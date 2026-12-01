'use client';

import { useEffect, useState } from 'react';
import { workflow } from '@/lib/workflow-api';
import { Tag, Plus, Edit2, Trash2, CheckCircle2, XCircle, AlertCircle, RefreshCw } from 'lucide-react';

type PromoCodeItem = {
  id: number;
  code: string;
  description: string;
  discount_type: 'fixed' | 'percentage';
  discount_value: string;
  min_spend: string;
  max_discount: string | null;
  valid_from: string | null;
  valid_to: string | null;
  usage_limit: number | null;
  used_count: number;
  is_active: boolean;
  created_at: string;
};

const inputClass = 'w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-black';
const btnPrimary = 'rounded-xl bg-neutral-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-black transition-all disabled:opacity-50';

const emptyPromo = {
  code: '',
  description: '',
  discount_type: 'fixed',
  discount_value: '',
  min_spend: '0.00',
  max_discount: '',
  valid_from: '',
  valid_to: '',
  usage_limit: '',
  is_active: true,
};

export default function AdminPromoCodesPage() {
  const [promos, setPromos] = useState<PromoCodeItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyPromo);

  const loadPromos = async () => {
    setBusy(true);
    setError('');
    try {
      const data = await workflow<PromoCodeItem[]>('promo-codes');
      setPromos(data || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'ไม่สามารถดึงข้อมูลโค้ดส่วนลดได้');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    loadPromos();
  }, []);

  const handleCreateOrUpdate = async () => {
    if (!form.code.trim()) {
      setError('กรุณาระบุรหัสโค้ดส่วนลด');
      return;
    }
    if (!form.discount_value || parseFloat(form.discount_value) <= 0) {
      setError('กรุณาระบูลดราคา/มูลค่าส่วนลดให้ถูกต้อง');
      return;
    }

    setBusy(true);
    setError('');
    setNotice('');

    const payload = {
      ...form,
      code: form.code.trim().toUpperCase(),
      discount_value: parseFloat(form.discount_value),
      min_spend: form.min_spend ? parseFloat(form.min_spend) : 0,
      max_discount: form.max_discount ? parseFloat(form.max_discount) : null,
      usage_limit: form.usage_limit ? parseInt(form.usage_limit) : null,
      valid_from: form.valid_from ? new Date(form.valid_from).toISOString() : null,
      valid_to: form.valid_to ? new Date(form.valid_to).toISOString() : null,
    };

    try {
      if (editingId) {
        await workflow(`promo-codes/${editingId}`, payload, 'PUT');
        setNotice(`อัปเดตโค้ดส่วนลด ${payload.code} สำเร็จ`);
      } else {
        await workflow('promo-codes', payload, 'POST');
        setNotice(`สร้างโค้ดส่วนลด ${payload.code} ใหม่เรียบร้อยแล้ว`);
      }
      setShowForm(false);
      setEditingId(null);
      setForm(emptyPromo);
      await loadPromos();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'บันทึกข้อมูลไม่สำเร็จ');
    } finally {
      setBusy(false);
    }
  };

  const handleEdit = (p: PromoCodeItem) => {
    setEditingId(p.id);
    setForm({
      code: p.code,
      description: p.description || '',
      discount_type: p.discount_type,
      discount_value: p.discount_value,
      min_spend: p.min_spend || '0.00',
      max_discount: p.max_discount || '',
      valid_from: p.valid_from ? p.valid_from.substring(0, 16) : '',
      valid_to: p.valid_to ? p.valid_to.substring(0, 16) : '',
      usage_limit: p.usage_limit !== null ? String(p.usage_limit) : '',
      is_active: p.is_active,
    });
    setShowForm(true);
  };

  const handleDeleteOrDeactivate = async (p: PromoCodeItem) => {
    const actionStr = p.used_count > 0 ? 'ยกเลิกการใช้งาน (Deactivate)' : 'ลบรายการ';
    if (!window.confirm(`คุณต้องการ${actionStr} โค้ดส่วนลด "${p.code}" หรือไม่?`)) return;

    setBusy(true);
    setError('');
    setNotice('');
    try {
      const res = await workflow<{ message: string }>(`promo-codes/${p.id}`, undefined, 'DELETE');
      setNotice(res.message || 'ดำเนินการเรียบร้อย');
      await loadPromos();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'เกิดข้อผิดพลาดในการลบโค้ดส่วนลด');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleActive = async (p: PromoCodeItem) => {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await workflow(`promo-codes/${p.id}`, { is_active: !p.is_active }, 'PUT');
      setNotice(`เปลี่ยนสถานะโค้ดส่วนลด ${p.code} เป็น ${!p.is_active ? 'เปิดใช้งาน' : 'ปิดใช้งาน'} แล้ว`);
      await loadPromos();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'เกิดข้อผิดพลาดในการเปลี่ยนสถานะ');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-6xl space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Tag className="h-6 w-6 text-neutral-900" />
            <h1 className="text-2xl font-black text-neutral-950">จัดการโค้ดส่วนลด / Promo Codes</h1>
          </div>
          <p className="mt-1 text-xs text-neutral-500">
            ระบบจัดการคูปองและโค้ดส่วนลด (Vouchers) สำหรับการจองคิวออนไลน์และบริการ Walk-in
          </p>
        </div>
        <button
          onClick={() => {
            setEditingId(null);
            setForm(emptyPromo);
            setShowForm(true);
          }}
          className={btnPrimary + ' flex items-center gap-2'}
        >
          <Plus size={16} />
          <span>สร้างโค้ดส่วนลดใหม่</span>
        </button>
      </header>

      {error && (
        <div className="flex items-center gap-2 rounded-xl bg-red-50 p-4 text-xs font-bold text-red-800 border border-red-200">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-4 text-xs font-bold text-emerald-800 border border-emerald-200">
          <CheckCircle2 size={18} />
          <span>{notice}</span>
        </div>
      )}

      {/* CREATE / EDIT FORM MODAL */}
      {showForm && (
        <div className="rounded-2xl border border-neutral-300 bg-neutral-50 p-6 space-y-5 shadow-lg">
          <div className="flex items-center justify-between border-b pb-3">
            <h3 className="font-extrabold text-base text-neutral-900">
              {editingId ? `แก้ไขโค้ดส่วนลด: ${form.code}` : 'สร้างโค้ดส่วนลดใหม่ (Create Promo Code)'}
            </h3>
            <button
              onClick={() => setShowForm(false)}
              className="text-neutral-400 hover:text-black font-bold text-sm"
            >
              ✕ ปิด
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="text-xs font-bold text-neutral-700 space-y-1">
              <span>รหัสส่วนลด (Promo Code) *</span>
              <input
                type="text"
                placeholder="เช่น PROMO1000, WELCOME100"
                value={form.code}
                onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })}
                className={inputClass + ' font-mono uppercase font-bold'}
              />
            </label>

            <label className="text-xs font-bold text-neutral-700 space-y-1">
              <span>ประเภทส่วนลด (Discount Type) *</span>
              <select
                value={form.discount_type}
                onChange={e => setForm({ ...form, discount_type: e.target.value as 'fixed' | 'percentage' })}
                className={inputClass}
              >
                <option value="fixed">จำนวนเงินคงที่ (Fixed THB)</option>
                <option value="percentage">เปอร์เซ็นต์ (Percentage %)</option>
              </select>
            </label>

            <label className="text-xs font-bold text-neutral-700 space-y-1">
              <span>มูลค่าส่วนลด ({form.discount_type === 'fixed' ? 'บาท' : '%'}) *</span>
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder={form.discount_type === 'fixed' ? '1000' : '15'}
                value={form.discount_value}
                onChange={e => setForm({ ...form, discount_value: e.target.value })}
                className={inputClass}
              />
            </label>

            <label className="text-xs font-bold text-neutral-700 space-y-1">
              <span>ยอดขั้นต่ำที่ใช้ได้ (Min Spend THB)</span>
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                value={form.min_spend}
                onChange={e => setForm({ ...form, min_spend: e.target.value })}
                className={inputClass}
              />
            </label>

            {form.discount_type === 'percentage' && (
              <label className="text-xs font-bold text-neutral-700 space-y-1">
                <span>ส่วนลดสูงสุด (Max Discount THB)</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="เช่น 2000"
                  value={form.max_discount}
                  onChange={e => setForm({ ...form, max_discount: e.target.value })}
                  className={inputClass}
                />
              </label>
            )}

            <label className="text-xs font-bold text-neutral-700 space-y-1">
              <span>จำกัดจำนวนสิทธิ์รวม (Usage Limit)</span>
              <input
                type="number"
                min="1"
                placeholder="ไม่จำกัด (เว้นว่างไว้)"
                value={form.usage_limit}
                onChange={e => setForm({ ...form, usage_limit: e.target.value })}
                className={inputClass}
              />
            </label>

            <label className="text-xs font-bold text-neutral-700 space-y-1 sm:col-span-2 lg:col-span-3">
              <span>คำอธิบาย / รายละเอียดโปรโมชัน</span>
              <input
                type="text"
                placeholder="เช่น ส่วนลดพิเศษ 1,000 บาท สำหรับโปรออนไลน์"
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                className={inputClass}
              />
            </label>

            <label className="text-xs font-bold text-neutral-700 space-y-1">
              <span>เริ่มใช้งาน (Valid From)</span>
              <input
                type="datetime-local"
                value={form.valid_from}
                onChange={e => setForm({ ...form, valid_from: e.target.value })}
                className={inputClass}
              />
            </label>

            <label className="text-xs font-bold text-neutral-700 space-y-1">
              <span>หมดอายุ (Valid To)</span>
              <input
                type="datetime-local"
                value={form.valid_to}
                onChange={e => setForm({ ...form, valid_to: e.target.value })}
                className={inputClass}
              />
            </label>

            <label className="flex items-center gap-2 text-xs font-bold text-neutral-800 pt-6">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={e => setForm({ ...form, is_active: e.target.checked })}
                className="h-4 w-4 text-black border-neutral-300 focus:ring-black rounded cursor-pointer"
              />
              <span>เปิดใช้งานโค้ดส่วนลดนี้ทันที (Active)</span>
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-5 py-2.5 rounded-xl border border-neutral-300 text-xs font-bold text-neutral-700 hover:bg-neutral-100"
            >
              ยกเลิก
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={handleCreateOrUpdate}
              className={btnPrimary}
            >
              {busy ? 'กำลังบันทึก...' : editingId ? 'บันทึกการแก้ไข' : 'สร้างโค้ดส่วนลด'}
            </button>
          </div>
        </div>
      )}

      {/* PROMO CODES TABLE */}
      <section className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-4 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="font-extrabold text-base text-neutral-900">รายการโค้ดส่วนลดทั้งหมด ({promos.length})</h2>
          <button
            onClick={loadPromos}
            disabled={busy}
            className="flex items-center gap-1.5 text-xs font-semibold text-neutral-600 hover:text-black"
          >
            <RefreshCw size={14} className={busy ? 'animate-spin' : ''} />
            <span>รีเฟรช</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b bg-neutral-50 text-neutral-500 font-bold uppercase tracking-wider">
                <th className="p-3">รหัสโค้ด</th>
                <th className="p-3">ประเภท</th>
                <th className="p-3">มูลค่าส่วนลด</th>
                <th className="p-3">ยอดขั้นต่ำ</th>
                <th className="p-3">การใช้งาน (ใช้แล้ว / จำกัด)</th>
                <th className="p-3">สถานะ</th>
                <th className="p-3 text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {promos.map(p => {
                const isExpired = p.valid_to && new Date(p.valid_to) < new Date();
                return (
                  <tr key={p.id} className="hover:bg-neutral-50/80 transition-colors">
                    <td className="p-3 font-mono font-black text-sm text-neutral-900">
                      <div>
                        <span>{p.code}</span>
                        {p.description && (
                          <p className="font-sans font-normal text-[11px] text-neutral-500 line-clamp-1">{p.description}</p>
                        )}
                      </div>
                    </td>
                    <td className="p-3 font-semibold text-neutral-700">
                      {p.discount_type === 'fixed' ? 'บาท (Fixed)' : 'เปอร์เซ็นต์ (%)'}
                    </td>
                    <td className="p-3 font-bold text-neutral-950 text-sm">
                      {p.discount_type === 'fixed'
                        ? `฿${parseFloat(p.discount_value).toLocaleString('th-TH', { minimumFractionDigits: 2 })}`
                        : `${p.discount_value}% ${p.max_discount ? `(สูงสุด ฿${parseFloat(p.max_discount).toLocaleString()})` : ''}`}
                    </td>
                    <td className="p-3 text-neutral-600">
                      {parseFloat(p.min_spend) > 0 ? `฿${parseFloat(p.min_spend).toLocaleString()}` : 'ไม่มีขั้นต่ำ'}
                    </td>
                    <td className="p-3 font-medium text-neutral-700">
                      <span className="font-bold text-neutral-900">{p.used_count}</span>
                      <span> / {p.usage_limit !== null ? p.usage_limit : '∞'}</span>
                    </td>
                    <td className="p-3">
                      {isExpired ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-neutral-100 text-neutral-500 px-2.5 py-0.5 text-[10px] font-bold">
                          <XCircle size={12} /> หมดอายุ
                        </span>
                      ) : p.is_active ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-[10px] font-bold">
                          <CheckCircle2 size={12} /> เปิดใช้งาน
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-800 px-2.5 py-0.5 text-[10px] font-bold">
                          <XCircle size={12} /> ปิดใช้งาน
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-right space-x-2">
                      <button
                        onClick={() => handleToggleActive(p)}
                        className="text-[11px] font-bold text-neutral-600 hover:text-black underline"
                      >
                        {p.is_active ? 'ปิด' : 'เปิด'}
                      </button>
                      <button
                        onClick={() => handleEdit(p)}
                        className="text-[11px] font-bold text-blue-600 hover:underline"
                      >
                        แก้ไข
                      </button>
                      <button
                        onClick={() => handleDeleteOrDeactivate(p)}
                        className="text-[11px] font-bold text-red-600 hover:underline"
                      >
                        ลบ
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {!promos.length && !busy && (
            <div className="py-12 text-center text-xs text-neutral-500 space-y-2">
              <Tag className="mx-auto h-8 w-8 text-neutral-300" />
              <p>ยังไม่มีรายการโค้ดส่วนลดในระบบ</p>
              <button
                onClick={() => setShowForm(true)}
                className="text-xs font-bold text-black underline"
              >
                + สร้างโค้ดส่วนลดแรก
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
