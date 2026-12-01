'use client';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { workflow } from '@/lib/workflow-api';
type Receipt = { booking_id: number; status: string; payment_status: string; result: string | null; total: string; service_package: string; shipping_status: string | null };
const status: Record<string, string> = { pending: 'รอดำเนินการ', confirmed: 'ยืนยันแล้ว', completed: 'ตรวจเสร็จ', cancelled: 'ยกเลิก', unpaid: 'รอชำระ', paid: 'ชำระแล้ว', pending_review: 'รอตรวจสลิป', rejected: 'หลักฐานไม่ผ่าน กรุณาติดต่อเจ้าหน้าที่', pending_return: 'รอส่งคืน', ready_to_ship: 'เตรียมส่ง', shipped: 'ส่งคืนแล้ว', delivered: 'รับคืนแล้ว', not_applicable: 'มารับเอง' };
function ReceiptView() {
  const params = useSearchParams(); const token = params.get('token') || '';
  const [receipt, setReceipt] = useState<Receipt | null>(null); const [error, setError] = useState('');
  useEffect(() => { workflow<Receipt>(`booking-receipt?token=${encodeURIComponent(token)}`).then(setReceipt).catch(e => setError(e.message)); }, [token]);
  return <main className="mx-auto my-16 max-w-xl space-y-5 rounded-2xl border p-8"><p className="text-xs tracking-widest">TRUST LAB</p><h1 className="text-2xl font-semibold">ติดตามรายการและผลตรวจ</h1>{error && <p role="alert" className="text-red-700">{error}</p>}{receipt && <><p>รายการ #{receipt.booking_id} · {receipt.total} บาท</p><p>สถานะงาน: {status[receipt.status] || receipt.status}</p><p>ชำระเงิน: {status[receipt.payment_status] || receipt.payment_status}</p><p className="rounded-xl bg-neutral-50 p-5 text-xl">ผลตรวจ: {receipt.result === 'authentic' ? 'แท้' : receipt.result === 'fake' ? 'ปลอม' : 'รอผลตรวจ'}</p>{receipt.service_package === 'photo_review' ? <p className="text-sm text-neutral-500">Photo Review ไม่มีใบรับรองและเลขค้นหาใบรับรอง</p> : receipt.shipping_status && <p>รับคืน: {status[receipt.shipping_status]}</p>}</>}<p className="text-xs text-neutral-500">เก็บลิงก์นี้ไว้เป็นส่วนตัวและโหลดหน้าใหม่เพื่อตรวจสถานะล่าสุด</p></main>;
}
export default function ReceiptPage() { return <Suspense fallback={<p className="p-8">กำลังโหลด…</p>}><ReceiptView /></Suspense>; }
