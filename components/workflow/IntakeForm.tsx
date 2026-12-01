'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { workflow, readPhoto } from '@/lib/workflow-api';

type Package = { code: string; name: string; validity_days: number };
type Customer = { id: number; full_name: string; phone_number: string };
type Quote = { quote_token: string; subtotal: string; vat_amount: string; shipping_fee: string; total: string; service_amount: string; prices_include_vat: boolean };
const input = 'w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900';
const button = 'rounded-xl bg-neutral-950 px-5 py-3 text-sm font-semibold text-white disabled:opacity-40';
const label = 'block space-y-1 text-sm text-neutral-700';
const empty = { service_package: 'cert_15d', category: 'Bag', brand: '', model: '', branch_id: '', date: '', timeSlot: '11:30', customerName: '', phone: '', email: '', customer_id: '', delivery_method: 'self_pickup', return_address_name: '', return_phone: '', return_address_detail: '', return_subdistrict: '', return_district: '', return_province: '', return_postal_code: '', note: '' };

export default function IntakeForm({ staff = false }: { staff?: boolean }) {
  const [form, setForm] = useState(empty);
  const [packages, setPackages] = useState<Package[]>([]);
  const [branches, setBranches] = useState<{ id: number; name: string }[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [payment, setPayment] = useState('shop');
  const [photos, setPhotos] = useState<string[]>([]);
  const [slip, setSlip] = useState('');
  const [qr, setQr] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{ booking_id: number; payment_status: string; receipt_token: string } | null>(null);
  const requestKey = useRef('');
  const displaySnapshot = useRef<unknown>(null);
  useEffect(() => {
    if (!staff) return;
    const channel = new BroadcastChannel('trustlab_checkout_v2');
    channel.onmessage = event => { if (event.data.type === 'request_snapshot') channel.postMessage({ type: 'snapshot', value: displaySnapshot.current }); };
    return () => { channel.postMessage({ type: 'snapshot', value: null }); channel.close(); };
  }, [staff]);
  useEffect(() => {
    if (!staff) return;
    const value = quote ? { version: 2, customerName: form.customerName, brand: form.brand, model: form.model,
      serviceName: packages.find(p => p.code === form.service_package)?.name || '', qr, quote,
      paymentStatus: result?.payment_status || 'unpaid' } : null;
    displaySnapshot.current = value;
    const channel = new BroadcastChannel('trustlab_checkout_v2'); channel.postMessage({ type: 'snapshot', value }); channel.close();
  }, [staff, quote, form, packages, qr, result]);

  useEffect(() => {
    requestKey.current = crypto.randomUUID();
    Promise.all([workflow<Package[]>('service-packages'), workflow<{ id: number; name: string }[]>('branches')])
      .then(([p, b]) => { setPackages(p); setBranches(b); }).catch(e => setError(e.message));
    if (staff) workflow<Customer[]>('customers/search').then(setCustomers).catch(e => setError(e.message));
  }, [staff]);
  const update = (key: keyof typeof empty, value: string) => {
    setForm(prev => ({ ...prev, [key]: value, ...(key === 'service_package' && value === 'photo_review' ? { delivery_method: 'self_pickup' } : {}) }));
    setQuote(null); setQr(''); setSlip('');
  };
  const run = async (fn: () => Promise<void>) => {
    setBusy(true); setError(''); try { await fn(); } catch (e) { setError(e instanceof Error ? e.message : 'เกิดข้อผิดพลาด'); } finally { setBusy(false); }
  };
  const calculate = () => run(async () => {
    const next = await workflow<Quote>('checkout/quote', form); setQuote(next);
    if (payment === 'promptpay') { const q = await workflow<{ qr_image: string }>('payments/promptpay/generate', { quote_token: next.quote_token }); setQr(q.qr_image); }
  });
  const submit = () => run(async () => {
    if (!quote) throw new Error('กรุณาคำนวณยอดก่อนยืนยัน');
    const next = await workflow<{ booking_id: number; payment_status: string; receipt_token: string }>('bookings', { ...form, request_key: requestKey.current, quote_token: quote.quote_token, payment_method: payment, photos, slip_base64: slip });
    setResult(next);
  });
  if (result) return <div className="rounded-3xl border bg-white p-8 space-y-5"><h2 className="text-2xl font-semibold">รับรายการ #{result.booking_id} แล้ว</h2><p>{result.payment_status === 'paid' ? 'รับชำระด้วยเครดิตแล้ว' : result.payment_status === 'pending_review' ? 'รอตรวจสอบสลิปก่อนยืนยันการชำระ' : 'รอรับชำระที่หน้าร้าน'}</p><Link className="block text-sm underline" href={`/booking/result?token=${encodeURIComponent(result.receipt_token)}`}>บันทึกลิงก์ติดตามสถานะและผลตรวจ</Link>{staff && <Link className={button} href={`/authenzs/administator/walk-in?bookingId=${result.booking_id}`}>รับเข้าคิวและจัดการรายการ</Link>}<button className="block text-sm underline" onClick={() => { setResult(null); setForm(empty); setQuote(null); setPhotos([]); setSlip(''); setQr(''); requestKey.current = crypto.randomUUID(); }}>สร้างรายการใหม่</button></div>;
  const fields: [keyof typeof empty, string, string?][] = [['customerName', 'ชื่อลูกค้า'], ['phone', 'เบอร์โทร', 'tel'], ['email', 'อีเมล', 'email']];
  const address: [keyof typeof empty, string][] = [['return_address_name', 'ชื่อผู้รับ'], ['return_phone', 'โทรศัพท์ผู้รับ'], ['return_address_detail', 'บ้านเลขที่ / ถนน'], ['return_subdistrict', 'ตำบล / แขวง'], ['return_district', 'อำเภอ / เขต'], ['return_province', 'จังหวัด'], ['return_postal_code', 'รหัสไปรษณีย์']];
  return <div className="mx-auto max-w-4xl space-y-6">
    <div><p className="text-xs uppercase tracking-[.25em] text-neutral-500">TRUST LAB / {staff ? 'WALK-IN' : 'BOOKING'}</p><h1 className="mt-3 text-3xl font-semibold">{staff ? 'รับงานตรวจสินค้า' : 'จองตรวจสินค้า'}</h1><p className="mt-2 text-sm text-neutral-500">ตรวจสินค้า พร้อมแท็กและใบรับรอง หรือเลือกตรวจผ่านรูปภาพ</p></div>
    {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</p>}
    <fieldset disabled={busy} className="space-y-6 disabled:opacity-60">
    <section className="rounded-2xl border bg-white p-6 space-y-4"><h2 className="font-semibold">1. เลือกบริการ</h2><div className="grid gap-3 md:grid-cols-3">{packages.map(p => <label key={p.code} className={`cursor-pointer rounded-xl border p-4 ${form.service_package === p.code ? 'border-black bg-neutral-50' : 'border-neutral-200'}`}><input type="radio" name="package" checked={form.service_package === p.code} onChange={() => update('service_package', p.code)} /><span className="ml-2 text-sm">{p.name}</span></label>)}</div><p className="text-xs text-neutral-500">ต่ออายุต้องส่งสินค้ามาตรวจใหม่ • Photo Review ไม่มีใบรับรองหรือเลขค้นหาบนเว็บ</p></section>
    <section className="rounded-2xl border bg-white p-6 space-y-4"><h2 className="font-semibold">2. ลูกค้าและสินค้า</h2>{!staff && <p className="text-sm"><Link className="underline" href="/member/login">เข้าสู่ระบบสมาชิก</Link> เพื่อใช้ราคาสมาชิกและเครดิตสะสม</p>}
    {staff && <label className={label}>ลูกค้าเดิม<select className={input} value={form.customer_id} onChange={e => update('customer_id', e.target.value)}><option value="">ลูกค้าใหม่</option>{customers.map(c => <option key={c.id} value={c.id}>{c.full_name} • {c.phone_number}</option>)}</select></label>}
    {!form.customer_id && <div className="grid gap-4 md:grid-cols-3">{fields.map(([key, name, type]) => <label key={key} className={label}>{name}<input type={type || 'text'} className={input} value={form[key]} onChange={e => update(key, e.target.value)} /></label>)}</div>}
    <div className="grid gap-4 md:grid-cols-3"><label className={label}>ประเภท<select className={input} value={form.category} onChange={e => update('category', e.target.value)}>{['Bag', 'Watch', 'Clothes', 'Shoes', 'Accessories'].map(c => <option key={c}>{c}</option>)}</select></label>{(['brand', 'model'] as const).map(key => <label className={label} key={key}>{key === 'brand' ? 'แบรนด์ (ตามตารางราคา)' : 'รุ่น'}<input className={input} value={form[key]} onChange={e => update(key, e.target.value)} /></label>)}</div>
    <label className={label}>หมายเหตุ<textarea className={input} value={form.note} onChange={e => update('note', e.target.value)} /></label>
    <label className={label}>ภาพสินค้า (สูงสุด 20 ภาพ)<input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={e => { const files = Array.from(e.target.files || []); e.target.value = ''; void run(async () => { if (photos.length + files.length > 20) throw new Error('สูงสุด 20 ภาพ'); const next = await Promise.all(files.map(readPhoto)); setPhotos(prev => [...prev, ...next]); }); }} /></label>
    <div className="flex flex-wrap gap-2">{photos.map((p, i) => <button title="ลบภาพ" type="button" key={i} onClick={() => setPhotos(prev => prev.filter((_, j) => i !== j))}><Image unoptimized width={256} height={256} src={p} alt={`สินค้า ${i + 1} กดเพื่อลบ`} className="h-20 w-20 rounded-lg object-cover" /></button>)}</div></section>
    <section className="rounded-2xl border bg-white p-6 space-y-4"><h2 className="font-semibold">3. นัดหมายและรับคืน</h2><div className="grid gap-4 md:grid-cols-3"><label className={label}>สาขา<select className={input} value={form.branch_id} onChange={e => update('branch_id', e.target.value)}><option value="">เลือกสาขา</option>{branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label><label className={label}>วันที่<input type="date" className={input} value={form.date} onChange={e => update('date', e.target.value)} /></label><label className={label}>เวลา<input type="time" className={input} value={form.timeSlot} onChange={e => update('timeSlot', e.target.value)} /></label></div>
    {form.service_package !== 'photo_review' && <><label className={label}>วิธีรับคืน<select className={input} value={form.delivery_method} onChange={e => update('delivery_method', e.target.value)}><option value="self_pickup">มารับเอง — ไม่มีค่าจัดส่ง</option><option value="shipping">จัดส่งคืน</option></select></label>{form.delivery_method === 'shipping' && <div className="grid gap-4 md:grid-cols-2">{address.map(([key, name]) => <label key={key} className={label}>{name}<input className={input} value={form[key]} onChange={e => update(key, e.target.value)} /></label>)}</div>}</>}</section>
    <section className="rounded-2xl border bg-white p-6 space-y-4"><h2 className="font-semibold">4. ตรวจสอบยอดและชำระเงิน</h2>{staff && <Link className="text-sm underline" href="/pos-display" target="_blank" rel="noopener">เปิดจอแสดงยอดสำหรับลูกค้า</Link>}<label className={label}>ช่องทาง<select className={input} value={payment} onChange={e => { setPayment(e.target.value); setQuote(null); setQr(''); setSlip(''); }}><option value="shop">ชำระที่หน้าร้าน (เงินสด / EDC)</option><option value="promptpay">QR โอนเงินและแนบสลิป</option><option value="wallet">เครดิตสะสม (ต้องเข้าสู่ระบบ)</option></select></label><button type="button" className={button} onClick={calculate}>คำนวณยอด</button>
    {quote && <div className="space-y-3 rounded-xl bg-neutral-50 p-5 text-sm"><p className="flex justify-between"><span>ค่าบริการ{quote.prices_include_vat ? ' (รวม VAT)' : ''}</span><b>{quote.service_amount} บาท</b></p><p className="flex justify-between"><span>ค่าจัดส่ง</span><b>{quote.shipping_fee} บาท</b></p><p className="flex justify-between"><span>ยอดก่อน VAT</span><b>{quote.subtotal} บาท</b></p><p className="flex justify-between"><span>VAT 7%</span><b>{quote.vat_amount} บาท</b></p><p className="flex justify-between border-t pt-3 text-lg"><span>ยอดชำระทั้งหมด</span><b>{quote.total} บาท</b></p></div>}
    {qr && <div className="space-y-3"><Image unoptimized width={256} height={256} src={qr} alt="QR ชำระตามยอดรวม" className="h-64 w-64" /><label className={label}>สลิปการโอน<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => { const f = e.target.files?.[0]; if (f) void run(async () => setSlip(await readPhoto(f))); }} /></label><p className="text-xs text-neutral-500">เจ้าหน้าที่จะตรวจสอบยอดก่อนยืนยันการชำระ</p>{slip && <Image unoptimized width={256} height={256} className="h-32 rounded-lg" src={slip} alt="สลิปรอตรวจสอบ" />}</div>}
    <button type="button" disabled={!quote || busy || (payment === 'promptpay' && !slip)} className={button} onClick={submit}>{busy ? 'กำลังบันทึก…' : 'ยืนยันรายการ'}</button></section>
    </fieldset>
  </div>;
}
