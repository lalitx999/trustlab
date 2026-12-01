'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Plus, History, Printer, Search, Check, Loader2, X, ExternalLink, Banknote, CreditCard, QrCode, Upload, Pencil, Truck, Camera, Award } from 'lucide-react';
import { API_BASE_URL, ApiError } from '@/lib/api';
import { workflow, readPhoto, downloadWorkflow } from '@/lib/workflow-api';

const field = 'w-full min-w-0 rounded-lg border border-neutral-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-neutral-600 disabled:bg-neutral-50';
const button = 'inline-flex items-center justify-center gap-2 rounded-lg border border-neutral-200 bg-white px-4 py-2.5 text-sm font-medium hover:bg-neutral-50 disabled:opacity-40';
const primary = `${button} !border-neutral-900 !bg-neutral-900 !text-white hover:!bg-black`;
const categories = ['Bag', 'Clothes', 'Shoes', 'Accessories', 'Watch'];
const brands = ['Hermes', 'Chanel', 'Dior', 'Louis Vuitton', 'Gucci', 'Prada', 'Celine', 'Loewe', 'Goyard', 'Fendi', 'Balenciaga', 'Rolex', 'Cartier'];
const serviceNames: Record<string, string> = { cert_15d: 'ตรวจสินค้า + ใบรับรอง 15 วัน + แท็ก', cert_90d: 'ตรวจสินค้า + ใบรับรอง 90 วัน + แท็ก', photo_review: 'Photo Review — ตรวจผ่านรูปภาพ' };
const paymentNames: Record<string, string> = { cash: 'เงินสด', credit_card: 'บัตรเครดิต / EDC', transfer: 'โอนเงิน', promptpay: 'QR PromptPay', wallet: 'เครดิตสะสม', shop: 'รอรับชำระ' };
const statuses: Record<string, string> = { pending: 'รอตรวจสอบ', confirmed: 'รับงานแล้ว', in_progress: 'กำลังตรวจสอบ', completed: 'ตรวจเสร็จแล้ว', cancelled: 'ยกเลิกแล้ว', unpaid: 'ยังไม่ชำระ', paid: 'ชำระแล้ว', pending_review: 'รอตรวจสอบสลิป', rejected: 'สลิปไม่ผ่าน', authentic: 'แท้', fake: 'ปลอม', pending_return: 'รอส่งคืน', ready_to_ship: 'พร้อมส่ง', shipped: 'ส่งแล้ว', delivered: 'ลูกค้ารับแล้ว', not_applicable: 'รับที่สาขา' };
const money = (n: string | number | undefined) => n === undefined ? '—' : Number(n).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const message = (error: unknown) => error instanceof Error ? error.message : 'ทำรายการไม่สำเร็จ';
type Quote = { member_tier?: string; service_amount_before_discount?: string; member_discount_percent?: string; member_discount_amount?: string; promo_code?: string; promo_discount_amount?: string; service_amount: string; shipping_fee: string; vat_amount: string; subtotal: string; total: string; prices_include_vat: boolean; quote_token?: string; service_package: string; price_reason?: string };
type Customer = { id: number; full_name: string; phone_number: string; email: string; line_id: string; membership_level_name: string; credit_balance: string; note: string };
type Booking = { id: number; booking_id: string; customer: number; customer_name: string; customer_phone: string; customer_email: string; customer_line: string; member_badge: string; customer_type?: string; brand: string; model: string; category: string; note: string; branch: number; branch_name: string; service_package: string; payment_method: string; payment_status: string; status: string; price_snapshot: Quote; promo_code?: string; promo_code_str?: string; delivery_method: string; created_at: string; return_address_name: string; return_phone: string; return_address_detail: string; return_subdistrict: string; return_district: string; return_province: string; return_postal_code: string; photos: { id?: number; photo: string }[] };
type Job = { id: number; job_id: string; queue_no: string; status: string; result: string | null; serial_number: string; color: string; material: string; accessories: string; expert_instruction: string; certificate_id: string | null; shipping_status: string; tracking_number: string; tag_code: string; expert_source: string; brand?: string; model?: string; category?: string };
type Sale = { booking: Booking; job: Job | null; cancellation?: { id: number; status: string; reason: string; refund_status: string; refund_amount: string } | null };
const initial = { customerName: '', phone: '', email: '', line_id: '', customer_note: '', category: 'Bag', brand: '', model: '', color: '', material: '', serial_number: '', tag_code: '', accessories: '', note: '', expert_instruction: '', service_package: 'cert_15d', branch_id: '', delivery_method: 'self_pickup', return_address_name: '', return_phone: '', return_address_detail: '', return_subdistrict: '', return_district: '', return_province: '', return_postal_code: '', manual_service_amount: '', price_reason: '', promo_code: '', membership_level: 'general' };

function Card({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-neutral-200 bg-white p-5 sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
function Summary({ quote }: { quote: Quote | null }) {
  const hasDiscountDetails = quote?.service_amount_before_discount != null && quote.member_discount_percent != null && quote.member_discount_amount != null;
  const tierName = ({ general: 'ทั่วไป', silver: 'Silver', gold: 'Gold', platinum: 'Platinum', partner: 'Partner', corporate: 'Corporate' } as Record<string, string>)[quote?.member_tier || ''] || quote?.member_tier || '';
  const memberDiscounted = Number(quote?.member_discount_amount || 0) > 0;
  const promoCodeStr = quote?.promo_code || '';
  const promoDiscounted = Number(quote?.promo_discount_amount || 0) > 0;
  const isCustomPrice = Boolean(quote?.price_reason);

  return <dl className="space-y-3 text-sm">
    {(isCustomPrice || promoCodeStr) && (
      <div className="rounded-lg bg-amber-50 p-2.5 text-xs text-amber-900 border border-amber-200">
        <span className="font-semibold">โค้ดส่วนลด / โปรโมชั่น:</span> {promoCodeStr ? `โค้ด "${promoCodeStr}"` : ''}{quote?.price_reason ? ` (${quote.price_reason})` : ''}
      </div>
    )}
    {hasDiscountDetails && <div className="flex justify-between gap-4 text-neutral-500"><dt>ค่าบริการก่อนส่วนลด{quote?.prices_include_vat ? ' (รวม VAT)' : ''}</dt><dd>{money(quote?.service_amount_before_discount)} บาท</dd></div>}
    {promoDiscounted && (
      <div className="flex justify-between gap-4 font-semibold text-emerald-700">
        <dt>ส่วนลดจากโปรโมชั่น ({promoCodeStr || 'PROMO'})</dt>
        <dd>−{money(quote?.promo_discount_amount)} บาท</dd>
      </div>
    )}
    <div className="flex justify-between gap-4"><dt>{hasDiscountDetails ? 'ค่าบริการสุทธิ' : 'ค่าบริการ'}{quote?.prices_include_vat ? ' (รวม VAT)' : ''}</dt><dd>{money(quote?.service_amount)} บาท</dd></div>
    {hasDiscountDetails && (
      <div className={`flex justify-between gap-4 ${memberDiscounted ? 'font-medium text-emerald-700' : 'text-neutral-500'}`}>
        <dt>ส่วนลดสมาชิก{tierName ? ` ${tierName}` : ''} ({Number(quote?.member_discount_percent)}%)</dt>
        <dd>{memberDiscounted ? '−' : ''}{money(quote?.member_discount_amount)} บาท</dd>
      </div>
    )}
    <div className="flex justify-between gap-4"><dt>ค่าจัดส่งคืน</dt><dd>{money(quote?.shipping_fee)} บาท</dd></div>
    <div className="flex justify-between gap-4 text-neutral-500"><dt>ยอดก่อน VAT</dt><dd>{money(quote?.subtotal)} บาท</dd></div>
    <div className="flex justify-between gap-4 text-neutral-500"><dt>VAT 7%{quote?.prices_include_vat ? ' (รวมในราคาแล้ว)' : ''}</dt><dd>{money(quote?.vat_amount)} บาท</dd></div>
    <div className="flex justify-between gap-4 border-t pt-4 text-lg font-semibold"><dt>รวมทั้งหมด</dt><dd>{money(quote?.total)} บาท</dd></div>
  </dl>;
}


export default function WalkInPage() {
  const [form, setForm] = useState(initial);
  const router = useRouter();
  const [printMode, setPrintMode] = useState<'a4' | 'thermal'>('a4');
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [customerMode, setCustomerMode] = useState('new');
  const [query, setQuery] = useState('');
  const [matches, setMatches] = useState<Customer[]>([]);
  const [branches, setBranches] = useState<{ id: number; name: string }[]>([]);
  const [brandOptions, setBrandOptions] = useState(brands);
  const [packages, setPackages] = useState<{ code: string; name: string }[]>([]);
  const [photos, setPhotos] = useState<string[]>([]);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [quoteError, setQuoteError] = useState('');
  const [quoting, setQuoting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [method, setMethod] = useState('cash');
  const [paid, setPaid] = useState(false);
  const [reference, setReference] = useState('');
  const [qr, setQr] = useState('');
  const [sale, setSale] = useState<Sale | null>(null);
  const [history, setHistory] = useState<Sale[] | null>(null);
  const [uncertain, setUncertain] = useState(false);
  const pending = useRef<Record<string, unknown> | null>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const [role, setRole] = useState('');
  const [tag, setTag] = useState('');
  const [source, setSource] = useState('');
  const [result, setResult] = useState('authentic');
  const [tracking, setTracking] = useState('');
  const [reason, setReason] = useState('');
  const [evidence, setEvidence] = useState('');
  const [refund, setRefund] = useState('0');
  const [customerTaxName, setCustomerTaxName] = useState('');
  const [customerTaxInvoiceNo, setCustomerTaxInvoiceNo] = useState('');
  const [customerTaxAddress, setCustomerTaxAddress] = useState('');
  const [customerTaxBranch, setCustomerTaxBranch] = useState('สำนักงานใหญ่');

  // Edit Modal State for loaded Booking/Job
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    customer_name: '', customer_phone: '', customer_email: '',
    brand: '', model: '', category: 'Bag', color: '', material: '',
    serial_number: '', tag_code: '', accessories: '', note: '', expert_instruction: '',
    service_package: 'cert_15d', delivery_method: 'self_pickup',
    return_address_name: '', return_phone: '', return_address_detail: '',
    return_subdistrict: '', return_district: '', return_province: '', return_postal_code: '',
    override_price: false,
    manual_service_amount: '',
    price_reason: '',
  });

  // Camera / TrustLab Cam Modal State
  const [camOpen, setCamOpen] = useState(false);
  const [camActive, setCamActive] = useState(false);
  const [camError, setCamError] = useState('');
  const [camPhotos, setCamPhotos] = useState<string[]>([]);
  const camVideoRef = useRef<HTMLVideoElement>(null);
  const camStreamRef = useRef<MediaStream | null>(null);

  const stopCamStream = () => {
    if (camStreamRef.current) {
      camStreamRef.current.getTracks().forEach(t => t.stop());
      camStreamRef.current = null;
    }
    setCamActive(false);
  };

  const startCamStream = async () => {
    setCamError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false
      });
      camStreamRef.current = stream;
      if (camVideoRef.current) {
        camVideoRef.current.srcObject = stream;
        camVideoRef.current.play();
      }
      setCamActive(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setCamError(msg.includes('Permission') || msg.includes('NotAllowed') ? 'กรุณาอนุญาตให้ระบบเข้าถึงกล้อง' : `เกิดข้อผิดพลาดในการเปิดกล้อง: ${msg}`);
      setCamActive(false);
    }
  };

  const openCamModal = () => {
    setCamPhotos([]);
    setCamOpen(true);
    setTimeout(() => { void startCamStream(); }, 100);
  };

  const closeCamModal = () => {
    stopCamStream();
    setCamOpen(false);
  };

  const snapCamPhoto = () => {
    if (!camVideoRef.current) return;
    const video = camVideoRef.current;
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
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, width, height);
    const base64 = canvas.toDataURL('image/jpeg', 0.85);
    canvas.width = 0; canvas.height = 0;

    if (photos.length + camPhotos.length >= 20) {
      setError('แนบรูปภาพได้สูงสุด 20 รูป');
      return;
    }
    setCamPhotos(prev => [...prev, base64]);
  };

  const saveCamPhotos = () => {
    if (camPhotos.length > 0) {
      if (sale) {
        // Upload directly to loaded booking
        void run(async () => {
          await workflow(`bookings/${sale.booking.id}/photos`, { photos: camPhotos });
          await refresh();
          setNotice(`อัปโหลดรูปภาพผ่าน TrustLab Cam สำเร็จ (${camPhotos.length} รูป)`);
        });
      } else {
        setPhotos(prev => [...prev, ...camPhotos]);
        setNotice(`เพิ่มรูปถ่ายด้วย TrustLab Cam เรียบร้อย (${camPhotos.length} รูป)`);
      }
    }
    closeCamModal();
  };

  const run = async (action: () => Promise<void>) => {
    setBusy(true); setError(''); setNotice('');
    try { await action(); } catch (e) { setError(message(e)); } finally { setBusy(false); }
  };
  const selectSale = useCallback((value: Sale) => {
    setSale(value); setHistory(null); setEvidence(''); setPaid(false); setQr(''); setReference('');
    setMethod(value.booking.payment_method === 'shop' ? 'cash' : value.booking.payment_method);
    setTag(value.job?.tag_code || ''); setSource(value.job?.expert_source || ''); setTracking(value.job?.tracking_number || '');
    setCustomerTaxName(value.booking.customer_name || '');
    setCustomerTaxInvoiceNo('');
    setCustomerTaxBranch('สำนักงานใหญ่');
    const fullAddr = [value.booking.return_address_detail, value.booking.return_subdistrict, value.booking.return_district, value.booking.return_province, value.booking.return_postal_code].filter(Boolean).join(' ');
    setCustomerTaxAddress(fullAddr || '');
  }, []);
  const loadHistory = () => run(async () => { setHistory(await workflow<Sale[]>('walk-in')); });
  const refresh = async () => { if (sale) selectSale(await workflow<Sale>(`walk-in?booking_id=${sale.booking.id}`)); };
  const handleDeleteBookingPhoto = async (photoId?: number, index?: number) => {
    if (!sale || !photoId) return;
    if (!window.confirm(`ยืนยันการลบรูปภาพที่ ${(index ?? 0) + 1} ออกจากรายการนี้?`)) return;
    await run(async () => {
      await workflow(`bookings/${sale.booking.id}/photos/${photoId}`, undefined, 'DELETE');
      await refresh();
      setNotice('ลบรูปภาพเรียบร้อยแล้ว');
    });
  };
  useEffect(() => {
    let active = true;
    Promise.all([workflow<{ id: number; name: string }[]>('branches'), workflow<{ code: string; name: string }[]>('service-packages')])
      .then(([b, p]) => { if (active) { setBranches(b); setPackages(p); setForm(f => ({ ...f, branch_id: f.branch_id || (b.length > 0 ? String(b[0].id) : '') })); } })
      .catch(e => { if (active) setError(message(e)); });
    try { setRole(JSON.parse(localStorage.getItem('user') || '{}').role || ''); } catch { /* backend enforces roles */ }
    workflow<{ brand_name?: string; brand?: string }[]>('brands').then(rows => {
      if (active && Array.isArray(rows)) {
        const names = rows.map(b => b.brand_name || b.brand || '').filter(Boolean);
        const merged = Array.from(new Set([...brands, ...names])).sort();
        setBrandOptions(merged);
      }
    }).catch(e => { if (active) setError(message(e)); });
    const params = new URLSearchParams(window.location.search);
    const id = params.get('bookingId') || params.get('bookingNo') || params.get('id');
    if (id) workflow<Sale>(`walk-in?booking_id=${encodeURIComponent(id)}`).then(v => { if (active) selectSale(v); }).catch(e => { if (active) setError(message(e)); });
    else if (params.has('history')) workflow<Sale[]>('walk-in').then(v => { if (active) setHistory(v); }).catch(e => { if (active) setError(message(e)); });
    return () => { active = false; };
  }, [selectSale]);

  const pricing = useMemo(() => ({
    service_package: form.service_package, category: form.category, brand: form.brand,
    membership_level: form.membership_level, customer_id: customer?.id, delivery_method: form.delivery_method,
    ...(form.promo_code?.trim() ? { promo_code: form.promo_code.trim() } : {}),
    ...(form.manual_service_amount !== '' ? { manual_service_amount: form.manual_service_amount, price_reason: form.price_reason } : {})
  }), [form.service_package, form.category, form.brand, form.membership_level, form.delivery_method, form.promo_code, form.manual_service_amount, form.price_reason, customer?.id]);

  useEffect(() => {
    let active = true; setQuote(null); setQr(''); setQuoteError('');
    if (sale || !pricing.brand.trim()) { setQuoting(false); return; }
    setQuoting(true);
    const timer = setTimeout(() => {
      workflow<Quote>('checkout/quote', pricing).then(q => { if (active) setQuote(q); }).catch(e => { if (active) setQuoteError(message(e)); }).finally(() => { if (active) setQuoting(false); });
    }, 300);
    return () => { active = false; clearTimeout(timer); };
  }, [pricing, sale]);
  useEffect(() => {
    const channel = new BroadcastChannel('trustlab_checkout_v2');
    const currentQuote = sale?.booking.price_snapshot || quote;
    const snapshot = currentQuote ? {
      version: Date.now(), customerName: sale?.booking.customer_name || form.customerName,
      brand: sale?.booking.brand || form.brand, model: sale?.booking.model || form.model,
      serviceName: serviceNames[sale?.booking.service_package || form.service_package], qr,
      paymentStatus: sale?.booking.payment_status || 'unpaid', quote: currentQuote
    } : null;
    const send = () => channel.postMessage({ type: 'snapshot', value: snapshot });
    channel.onmessage = e => { if (e.data.type === 'request_snapshot') send(); }; send();
    return () => channel.close();
  }, [quote, sale, qr, form.customerName, form.brand, form.model, form.service_package]);

  const set = (key: keyof typeof initial, value: string) => setForm(f => ({ ...f, [key]: value }));
  const input = (key: keyof typeof initial, label: string, required = false, type = 'text') => <label className="block min-w-0 space-y-1.5 text-sm"><span>{label}{required ? ' *' : ''}</span><input className={field} type={type} required={required} value={form[key]} onChange={e => set(key, e.target.value)} /></label>;
  const search = () => run(async () => { const rows = await workflow<Customer[]>(`customers/search?q=${encodeURIComponent(query)}`); setMatches(rows); if (!rows.length) setNotice('ไม่พบลูกค้า กรุณาเลือก “ลูกค้าใหม่” และกรอกข้อมูล'); });
  const chooseCustomer = (c: Customer) => { setCustomer(c); setMatches([]); setForm(f => ({ ...f, customerName: c.full_name, phone: c.phone_number, email: c.email || '', line_id: c.line_id || '', customer_note: c.note || '', membership_level: (c.membership_level_name || 'general').toLowerCase() })); };
  const reset = () => { setSale(null); setHistory(null); setForm({ ...initial, branch_id: branches.length === 1 ? String(branches[0].id) : '' }); setCustomer(null); setCustomerMode('new'); setPhotos([]); setQuote(null); setError(''); setNotice(''); setPaid(false); setReference(''); setMethod('cash'); setQr(''); setUncertain(false); pending.current = null; window.history.replaceState({}, '', window.location.pathname); };

  const openEditModal = () => {
    if (!sale) return;
    const hasCustomPrice = Boolean(sale.booking.price_snapshot?.price_reason);
    setEditForm({
      customer_name: sale.booking.customer_name || '',
      customer_phone: sale.booking.customer_phone || '',
      customer_email: sale.booking.customer_email || '',
      brand: sale.booking.brand || '',
      model: sale.booking.model || '',
      category: sale.booking.category || 'Bag',
      color: sale.job?.color || '',
      material: sale.job?.material || '',
      serial_number: sale.job?.serial_number || '',
      tag_code: sale.job?.tag_code || sale.job?.certificate_id || '',
      accessories: sale.job?.accessories || '',
      note: sale.booking.note || '',
      expert_instruction: sale.job?.expert_instruction || '',
      service_package: sale.booking.service_package || 'cert_15d',
      delivery_method: sale.booking.delivery_method || 'self_pickup',
      return_address_name: sale.booking.return_address_name || '',
      return_phone: sale.booking.return_phone || '',
      return_address_detail: sale.booking.return_address_detail || '',
      return_subdistrict: sale.booking.return_subdistrict || '',
      return_district: sale.booking.return_district || '',
      return_province: sale.booking.return_province || '',
      return_postal_code: sale.booking.return_postal_code || '',
      override_price: hasCustomPrice,
      manual_service_amount: hasCustomPrice ? String(sale.booking.price_snapshot?.service_amount || '') : '',
      price_reason: sale.booking.price_snapshot?.price_reason || '',
    });
    setEditModalOpen(true);
  };

  const saveBookingEdit = () => run(async () => {
    if (!sale) return;
    const updated = await workflow<Sale>('walk-in', {
      booking_id: sale.booking.id,
      action: 'update_only',
      ...editForm,
    });
    selectSale(updated);
    setEditModalOpen(false);
    setNotice('บันทึกการแก้ไขข้อมูลเรียบร้อยแล้ว');
  });

  const submit = () => run(async () => {
    if (!pending.current) {
      if (customerMode === 'existing' && !customer) throw new Error('กรุณาเลือกลูกค้าที่ค้นพบ');
      if (!form.customerName.trim() || !form.phone.trim()) throw new Error('กรุณากรอกชื่อและเบอร์โทรลูกค้าให้ครบถ้วน');
      if (!form.brand.trim()) throw new Error('กรุณาระบุหรือเลือกแบรนด์สินค้า');
      if (!form.model.trim()) throw new Error('กรุณาระบุรุ่น / Model ของสินค้า');
      if (!form.branch_id) throw new Error('กรุณาเลือกสาขารับงานในข้อ 3');
      if (!quote) throw new Error('กรุณาเลือกข้อมูลให้ครบเพื่อคำนวณยอดชำระก่อนยืนยัน');
      if (method === 'wallet' && (!customer || !paid)) throw new Error('เลือกสมาชิกและยืนยันชำระแล้วเพื่อหักเครดิต');
      if (paid && method !== 'cash' && method !== 'wallet' && !reference.trim()) throw new Error('กรุณากรอกเลขอ้างอิงการรับเงิน');
      if (form.service_package === 'photo_review' && !photos.length) throw new Error('กรุณาแนบภาพสินค้า');
      if (form.delivery_method === 'shipping' && (!form.return_address_detail || !form.return_subdistrict || !form.return_district || !form.return_province || !form.return_postal_code)) {
        throw new Error('กรุณากรอกที่อยู่สำหรับจัดส่งพัสดุคืนให้ครบถ้วน');
      }
      const now = new Date();
      pending.current = {
        ...form, ...pricing, customer_id: customer?.id, photos,
        return_address_name: form.return_address_name || form.customerName, return_phone: form.return_phone || form.phone,
        date: new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok' }).format(now),
        timeSlot: new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Bangkok', hour: '2-digit', minute: '2-digit', hour12: false }).format(now),
        request_key: crypto.randomUUID(), quote_token: quote.quote_token,
        payment_method: method, method, mark_paid: paid, amount: quote.total, reference: reference.trim() || (method === 'cash' ? 'รับเงินสดที่เคาน์เตอร์' : '')
      };
    }
    try {
      const value = await workflow<Sale>('walk-in', pending.current); selectSale(value); pending.current = null; setUncertain(false); setNotice('สร้างงานและรับเข้าคิวเรียบร้อยแล้ว');
      router.push('/authenzs/administator/jobs');
    } catch (e) {
      if (e instanceof ApiError && e.status >= 400 && e.status < 500) { pending.current = null; setUncertain(false); }
      else setUncertain(true);
      throw e;
    }
  });

  const receivePayment = () => run(async () => {
    if (!sale) return;
    await workflow(`bookings/${sale.booking.id}/counter-payment`, { method, amount: sale.booking.price_snapshot.total, reference: reference.trim() || (method === 'cash' ? 'รับเงินสดที่เคาน์เตอร์' : '') });
    await refresh();
    setNotice('บันทึกชำระแล้วเรียบร้อย');
  });

  const queueAndRedirect = () => run(async () => {
    if (!sale) return;
    const updated = await workflow<Sale>('walk-in', { booking_id: sale.booking.id });
    selectSale(updated);
    setNotice('รับเข้าคิวเรียบร้อยแล้ว กำลังพาไปหน้า Job Registry...');
    setTimeout(() => {
      router.push('/authenzs/administator/jobs');
    }, 500);
  });

  const createQr = () => run(async () => {
    const body = sale ? { booking_id: sale.booking.id } : { quote_token: quote?.quote_token };
    const data = await workflow<{ qr_image: string }>(sale ? 'walk-in/qr' : 'payments/promptpay/generate', body); setQr(data.qr_image);
  });

  const editButton = (
    <button
      type="button"
      onClick={openEditModal}
      className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold hover:bg-neutral-50 text-neutral-800 shadow-sm transition-all hover:border-black"
    >
      <Pencil size={13} /> แก้ไขข้อมูล
    </button>
  );

  const paymentControls = <div className="space-y-4"><div className="grid grid-cols-2 gap-2">{Object.entries(paymentNames).filter(([k]) => k !== 'shop' && (!sale || k !== 'wallet')).map(([key, label]) => <button type="button" key={key} className={`${button} ${method === key ? '!bg-neutral-900 !text-white' : ''}`} onClick={() => { setMethod(key); setQr(''); }}>{key === 'cash' ? <Banknote size={16} /> : key === 'promptpay' ? <QrCode size={16} /> : <CreditCard size={16} />}{label}</button>)}</div>
    {method === 'promptpay' && <div className="text-center"><button type="button" className={button} disabled={busy || (!quote && !sale)} onClick={createQr}>แสดง QR ตามยอดรายการ</button>{qr && <Image unoptimized src={qr} alt="QR PromptPay ตามยอดรายการ" width={220} height={220} className="mx-auto mt-3" />}</div>}
    {method !== 'cash' && method !== 'wallet' && <label className="block space-y-1 text-sm">เลขอ้างอิงสลิป / EDC<input className={field} value={reference} onChange={e => setReference(e.target.value)} /></label>}
    {!sale && <label className="flex items-start gap-2 rounded-lg bg-neutral-50 p-3 text-sm"><input type="checkbox" checked={paid} onChange={e => setPaid(e.target.checked)} className="mt-1" /><span>ชำระเงินแล้ว — ยืนยันว่าได้รับเงินจริง{method === 'wallet' ? ' (หักเครดิตเมื่อสร้างงาน)' : ''}</span></label>}
    {method === 'wallet' && <p className="text-sm text-neutral-500">เครดิตคงเหลือ {money(customer?.credit_balance)} บาท</p>}
  </div>;

  const confirmation = <Card title="5. ยืนยันการสร้างงาน"><p className="mb-4 text-sm text-neutral-500">ตรวจสอบรายการและยอดชำระ ระบบจะสร้างงานพร้อมเลขคิวทันที</p><button type="button" className={`${primary} w-full py-3`} disabled={!quote || quoting} onClick={submit}>{busy ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />}{paid ? 'สร้างงานและรับชำระเงิน' : 'สร้างงาน / รอชำระเงิน'}</button></Card>;

  return <div className="mx-auto max-w-7xl space-y-5 text-neutral-900" ref={formRef}>
    <header className="flex flex-wrap items-center justify-between gap-4 print:hidden"><div><h1 className="text-2xl font-semibold">Walk-in / New Sale</h1><p className="mt-1 text-sm text-neutral-500">สร้างงานตรวจสำหรับลูกค้าที่เข้ามาหน้าร้าน</p></div><div className="flex flex-wrap gap-2"><Link href="/authenzs/administator/operations" className={button}><Truck size={16} /> การส่งคืน & ยกเลิกรายการ</Link><button className={button} onClick={loadHistory} disabled={busy || uncertain}><History size={16} /> ประวัติการขายล่าสุด</button><button className={primary} onClick={reset} disabled={busy || uncertain}><Plus size={16} /> งานใหม่</button><Link href="/pos-display" target="_blank" className={button}><ExternalLink size={16} /> จอลูกค้า</Link></div></header>
    {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800 print:hidden">{error}</div>}
    {notice && <div role="status" className="rounded-lg bg-emerald-50 p-4 text-sm text-emerald-800 print:hidden">{notice}</div>}
    {uncertain && <p className="rounded-lg bg-amber-50 p-4 text-sm">ยังไม่ได้รับการยืนยันจากเซิร์ฟเวอร์ กด “ตรวจสอบ / ส่งซ้ำรายการเดิม” เพื่อใช้รหัสเดิมและป้องกันการสร้างงานซ้ำ</p>}
    {history !== null ? <Card title="ประวัติการขายล่าสุด"><div className="mb-4 flex justify-end"><button className={button} onClick={() => setHistory(null)}>กลับรายการปัจจุบัน</button></div>{!history.length && <p className="text-sm text-neutral-500">ยังไม่มีรายการ</p>}<div className="space-y-2">{history.map(row => <button key={row.booking.id} className="flex w-full flex-wrap justify-between gap-3 rounded-lg border p-4 text-left hover:bg-neutral-50" onClick={() => selectSale(row)}><span><b>{row.job?.job_id || row.booking.booking_id}</b><span className="mt-1 block text-sm">{row.booking.customer_name} · {row.booking.brand} {row.booking.model}</span></span><span className="text-right text-sm">{money(row.booking.price_snapshot?.total)} บาท<span className="block text-neutral-500">{statuses[row.booking.payment_status] || row.booking.payment_status} · {statuses[row.job?.status || row.booking.status]}</span></span></button>)}</div></Card>
      : sale ? <><fieldset disabled={busy} className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(340px,1fr)] print:hidden">
        <div className="space-y-5">
          <Card title="1. ข้อมูลลูกค้า" action={editButton}>
            <p className="font-medium">{sale.booking.customer_name}</p>
            <p className="mt-2 text-sm">{sale.booking.customer_phone} · {sale.booking.customer_email || '—'}</p>
            <p className="mt-2 text-sm text-neutral-500 flex flex-wrap items-center gap-2">
              <span>LINE: {sale.booking.customer_line || '—'}</span>
              <span>·</span>
              <span>ระดับสมาชิก:</span>
              <span className="inline-flex items-center rounded-md bg-neutral-900 px-2.5 py-0.5 text-xs font-bold text-white uppercase tracking-wider">
                {sale.booking.customer_type || sale.booking.member_badge || 'ทั่วไป'}
              </span>
            </p>
          </Card>

          <Card title="2. รายการตรวจสอบ" action={editButton}>
            <p className="font-medium">{sale.job?.brand || sale.booking.brand} · {sale.job?.model || sale.booking.model}</p>
            <p className="my-3 text-sm">{sale.job?.category || sale.booking.category} · {sale.job?.color || '—'} · {sale.job?.material || '—'}</p>
            <p className="text-sm font-semibold text-neutral-900">Serial Number: <span className="font-mono text-neutral-700">{sale.job?.serial_number || '—'}</span></p>
            <p className="mt-2 text-sm">อุปกรณ์ที่รับ: <span className="font-medium">{sale.job?.accessories || '—'}</span></p>
            <p className="mt-2 text-sm">หมายเหตุ: {sale.booking.note || '—'}</p>
            <p className="mt-2 text-sm font-semibold text-neutral-900">ถึงผู้เชี่ยวชาญ: <span className="font-normal text-neutral-700">{sale.job?.expert_instruction || '—'}</span></p>

            <div className="mt-4 border-t pt-3">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-semibold text-neutral-700"><Camera size={14} className="mr-1 inline-block" aria-hidden="true" /> รูปสินค้าที่แนบมา ({sale.booking.photos.length} รูป):</p>
                <button
                  type="button"
                  onClick={openCamModal}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-600 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition-all shadow-sm"
                >
                  <Camera size={14} className="text-emerald-700" /> ถ่ายรูปเพิ่มด้วย TrustLab Cam
                </button>
              </div>
              {sale.booking.photos.length === 0 ? (
                <p className="text-xs text-neutral-400 italic">ไม่มีรูปสินค้าแนบมาจากระบบจอง</p>
              ) : (
                <div className="flex flex-wrap gap-2.5">
                  {sale.booking.photos.map((p, i) => {
                    const url = p.photo.startsWith('/') ? API_BASE_URL.replace(/\/api$/, '') + p.photo : p.photo;
                    return (
                      <div key={p.id || i} className="relative group overflow-hidden rounded-xl border border-neutral-200 hover:border-black transition-all shadow-sm">
                        <a href={url} target="_blank" rel="noreferrer" className="block">
                          <Image src={url} unoptimized alt={`รูปสินค้า ${i + 1}`} width={100} height={100} className="h-20 w-20 object-cover group-hover:scale-105 transition-transform" />
                        </a>
                        {p.id && (
                          <button
                            type="button"
                            title={`ลบรูปที่ ${i + 1}`}
                            aria-label={`ลบรูปที่ ${i + 1}`}
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              void handleDeleteBookingPhoto(p.id, i);
                            }}
                            className="absolute top-1 right-1 h-5 w-5 rounded-full bg-red-600/90 text-white flex items-center justify-center hover:bg-red-700 hover:scale-110 transition-all shadow-md z-10"
                          >
                            <X size={12} strokeWidth={3} />
                          </button>
                        )}
                        <a href={url} target="_blank" rel="noreferrer" className="absolute inset-x-0 bottom-0 bg-black/60 py-0.5 text-center text-[9px] text-white opacity-0 group-hover:opacity-100 transition-opacity">
                          ขยายดู
                        </a>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </Card>

          <Card title="3. บริการและการส่งคืน" action={editButton}>
            <p className="font-semibold text-neutral-900">{serviceNames[sale.booking.service_package] || sale.booking.service_package}</p>
            <p className="mt-2 text-sm text-neutral-600">
              {sale.booking.delivery_method === 'shipping' ? `จัดส่งพัสดุคืน: ${sale.booking.return_address_name || sale.booking.customer_name} (${sale.booking.return_phone || sale.booking.customer_phone})` : 'ลูกค้ารับคืนที่สาขา'}
            </p>
            <div className="mt-4 pt-3 border-t flex items-center justify-between">
              <span className="text-xs text-neutral-500 font-medium">จัดการจัดส่ง คืนสินค้า พิมพ์ใบปะหน้า และคำขอยกเลิกได้ที่เมนู Operations</span>
              <Link href="/authenzs/administator/operations" className="text-xs font-bold underline text-neutral-900 hover:text-black">
                ไปที่หน้า Operations & Delivery →
              </Link>
            </div>
          </Card>
        </div>

        <div className="space-y-5">
          <Card title="4. สรุปรายการและการชำระเงิน">
            <Summary quote={((sale.job as any)?.price_snapshot && Number((sale.job as any).price_snapshot?.total) > 0) ? (sale.job as any).price_snapshot : sale.booking.price_snapshot} />
            <div className="my-5 flex items-center justify-between border-t pt-4 text-sm">
              <span>สถานะการชำระเงิน</span>
              <b className={`rounded-md px-3 py-1 ${sale.booking.payment_status === 'paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}`}>{statuses[sale.booking.payment_status] || sale.booking.payment_status}</b>
            </div>
            <p className="mb-4 text-sm">ช่องทาง: {paymentNames[sale.booking.payment_method] || sale.booking.payment_method}</p>
            {sale.booking.payment_status !== 'paid' && sale.booking.status !== 'cancelled' && <fieldset disabled={busy}>{paymentControls}<button className={`${primary} mt-4 w-full`} onClick={receivePayment}>ยืนยันได้รับเงินแล้ว</button>{role === 'admin' && ['promptpay', 'transfer'].includes(sale.booking.payment_method) && <div className="mt-3 space-y-3"><button className={button} onClick={() => run(async () => { const data = await workflow<{ evidence: string }>(`bookings/${sale.booking.id}/payment-review`); setEvidence(data.evidence); if (!data.evidence) setNotice('รายการนี้ยังไม่มีสลิปแนบ'); })}>ดูสลิปแนบ</button>{evidence && <Image unoptimized src={evidence} width={320} height={420} alt="สลิปของรายการนี้" className="h-auto max-w-full" />}<button className={button} disabled={!reference.trim()} onClick={() => run(async () => { await workflow(`bookings/${sale.booking.id}/payment-review`, { action: 'reject', reference }); await refresh(); })}>ปฏิเสธสลิป (ระบุเหตุผลในช่องอ้างอิง)</button></div>}{sale.booking.payment_status === 'pending_review' && <p className="mt-3 text-xs text-neutral-500">รายการออนไลน์ที่แนบสลิปต้องให้ผู้ดูแลตรวจสอบก่อน</p>}</fieldset>}
          </Card>

          <Card title="ข้อมูลงานที่สร้าง">
            <dl className="space-y-4 text-sm">{[['Job ID', sale.job?.job_id || 'ยังไม่ได้รับเข้าคิว'], ['Queue No.', sale.job?.queue_no || '—'], ['รหัสจอง', sale.booking.booking_id], ['สาขา', sale.booking.branch_name], ['วันที่สร้าง', new Date(sale.booking.created_at).toLocaleString('th-TH')], ['สถานะงาน', statuses[sale.job?.status || sale.booking.status]], ['ผลตรวจ', sale.job?.result ? statuses[sale.job.result] : 'รอผลตรวจ'], ['Certificate ID', sale.job?.certificate_id || 'ยังไม่ออกใบรับรอง']].map(([label, value]) => <div key={label} className="flex justify-between gap-4"><dt className="text-neutral-500">{label}</dt><dd className="text-right font-medium">{value}</dd></div>)}</dl>
            {!sale.job && <button className={`${primary} mt-4 w-full`} disabled={busy} onClick={queueAndRedirect}>รับเข้าคิวรายการนี้</button>}
            <div className="mt-6 space-y-3 border-t pt-5">
              <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 space-y-3">
                <div className="text-xs font-bold text-neutral-900 border-b border-neutral-200 pb-1.5 flex justify-between items-center">
                  <span>ข้อมูลออกใบกำกับภาษีเต็มรูป (Tax Invoice Details)</span>
                  <span className="text-[10px] text-neutral-500 font-normal">กรณีลูกค้าขอออกใบกำกับภาษี</span>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold text-neutral-700">ชื่อผู้เสียภาษี / บริษัท</span>
                    <input
                      type="text"
                      className="w-full rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs focus:border-neutral-500 focus:outline-none"
                      placeholder="ชื่อ-นามสกุล หรือ บริษัท จำกัด"
                      value={customerTaxName}
                      onChange={e => setCustomerTaxName(e.target.value)}
                    />
                  </label>
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold text-neutral-700">เลขประจำตัวผู้เสียภาษี 13 หลัก</span>
                    <input
                      type="text"
                      className="w-full rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-mono focus:border-neutral-500 focus:outline-none"
                      placeholder="เช่น 0105569150000"
                      value={customerTaxInvoiceNo}
                      onChange={e => setCustomerTaxInvoiceNo(e.target.value)}
                    />
                  </label>
                </div>
                <div className="grid gap-2 sm:grid-cols-3">
                  <label className="block space-y-1 text-xs sm:col-span-2">
                    <span className="font-semibold text-neutral-700">ที่อยู่สำหรับออกใบกำกับภาษี</span>
                    <input
                      type="text"
                      className="w-full rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs focus:border-neutral-500 focus:outline-none"
                      placeholder="บ้านเลขที่ อาคาร ถนน ตำบล อำเภอ จังหวัด รหัสไปรษณีย์"
                      value={customerTaxAddress}
                      onChange={e => setCustomerTaxAddress(e.target.value)}
                    />
                  </label>
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold text-neutral-700">สาขา</span>
                    <input
                      type="text"
                      className="w-full rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs focus:border-neutral-500 focus:outline-none"
                      placeholder="สำนักงานใหญ่ หรือ สาขา 00001"
                      value={customerTaxBranch}
                      onChange={e => setCustomerTaxBranch(e.target.value)}
                    />
                  </label>
                </div>
              </div>

              <div className="flex gap-2 pt-1">
                <button className={`${button} flex-1 text-xs`} onClick={() => {
                  if (!sale) return;
                  const ps = sale.booking.price_snapshot || {};
                  const origPrice = Number(ps.service_amount_before_discount || ps.total || 0);
                  const promoDiscount = Number(ps.promo_discount_amount || 0);
                  const memberDiscount = Number(ps.member_discount_amount || 0);
                  const totalDiscount = promoDiscount + memberDiscount;
                  const netAmount = Number(ps.total || 0);
                  const unitPrice = origPrice > netAmount ? origPrice : netAmount + totalDiscount;

                  const payload = {
                    customerData: {
                      name: customerTaxName.trim() || sale.booking.customer_name,
                      phone: sale.booking.customer_phone,
                      email: sale.booking.customer_email || '',
                      type: sale.booking.member_badge || 'General',
                      address: customerTaxAddress.trim() || (sale.booking.return_address_detail ? `${sale.booking.return_address_detail} ${sale.booking.return_subdistrict || ''} ${sale.booking.return_district || ''} ${sale.booking.return_province || ''}` : '-'),
                      taxId: customerTaxInvoiceNo.trim() || '-',
                      branch: customerTaxBranch.trim() || 'สำนักงานใหญ่'
                    },
                    productData: {
                      brand: sale.job?.brand || sale.booking.brand,
                      model: sale.job?.model || sale.booking.model,
                      category: sale.job?.category || sale.booking.category,
                      serialNumber: sale.job?.serial_number || '—'
                    },
                    items: [{
                      name: `บริการตรวจสินค้า (${sale.job?.brand || sale.booking.brand} ${sale.job?.model || sale.booking.model})`,
                      quantity: 1,
                      price: unitPrice,
                      discount: totalDiscount,
                      amount: netAmount
                    }],
                    totalCost: netAmount,
                    discount: totalDiscount,
                    paymentMethod: sale.booking.payment_method,
                    paymentStatus: sale.booking.payment_status,
                    jobId: sale.job?.job_id || '',
                    queueNo: sale.job?.queue_no || sale.booking.booking_id,
                    expertNote: sale.job?.expert_instruction || sale.booking.note || ''
                  };
                  const form = document.createElement('form');
                  form.method = 'POST';
                  form.action = `${API_BASE_URL}/public/invoice/preview`;
                  form.target = '_blank';
                  const input = document.createElement('input');
                  input.type = 'hidden';
                  input.name = 'data';
                  input.value = JSON.stringify(payload);
                  form.appendChild(input);
                  document.body.appendChild(form);
                  form.submit();
                  document.body.removeChild(form);
                }}><Printer size={14} /> ใบกำกับภาษี (A4 2 ชุด)</button>

                <button className={`${button} flex-1 text-xs`} onClick={() => {
                  if (!sale) return;
                  const ps = sale.booking.price_snapshot || {};
                  const origPrice = Number(ps.service_amount_before_discount || ps.total || 0);
                  const promoDiscount = Number(ps.promo_discount_amount || 0);
                  const memberDiscount = Number(ps.member_discount_amount || 0);
                  const totalDiscount = promoDiscount + memberDiscount;
                  const netAmount = Number(ps.total || 0);
                  const unitPrice = origPrice > netAmount ? origPrice : netAmount + totalDiscount;

                  const payload = {
                    customerData: {
                      name: customerTaxName.trim() || sale.booking.customer_name,
                      phone: sale.booking.customer_phone,
                      email: sale.booking.customer_email || '',
                      type: sale.booking.member_badge || 'General',
                      address: customerTaxAddress.trim() || (sale.booking.return_address_detail ? `${sale.booking.return_address_detail} ${sale.booking.return_subdistrict || ''} ${sale.booking.return_district || ''} ${sale.booking.return_province || ''}` : '-'),
                      taxId: customerTaxInvoiceNo.trim() || '-',
                      branch: customerTaxBranch.trim() || 'สำนักงานใหญ่'
                    },
                    productData: {
                      brand: sale.job?.brand || sale.booking.brand,
                      model: sale.job?.model || sale.booking.model,
                      category: sale.job?.category || sale.booking.category,
                      serialNumber: sale.job?.serial_number || '—'
                    },
                    items: [{
                      name: `บริการตรวจสินค้า (${sale.job?.brand || sale.booking.brand} ${sale.job?.model || sale.booking.model})`,
                      quantity: 1,
                      price: unitPrice,
                      discount: totalDiscount,
                      amount: netAmount
                    }],
                    totalCost: netAmount,
                    discount: totalDiscount,
                    paymentMethod: sale.booking.payment_method,
                    paymentStatus: sale.booking.payment_status,
                    jobId: sale.job?.job_id || '',
                    queueNo: sale.job?.queue_no || sale.booking.booking_id,
                    expertNote: sale.job?.expert_instruction || sale.booking.note || ''
                  };
                  const form = document.createElement('form');
                  form.method = 'POST';
                  form.action = `${API_BASE_URL}/public/invoice/preview?slip=1`;
                  form.target = '_blank';
                  const input = document.createElement('input');
                  input.type = 'hidden';
                  input.name = 'data';
                  input.value = JSON.stringify(payload);
                  form.appendChild(input);
                  document.body.appendChild(form);
                  form.submit();
                  document.body.removeChild(form);
                }}>
<Printer size={14} /> ใบเสร็จอย่างย่อ (80mm)</button>
              </div>
              <button className={`${button} w-full`} onClick={() => router.push('/authenzs/administator/jobs')}><Check size={16} /> เสร็จสิ้น → Job List</button>
              <button className={`${primary} w-full`} onClick={reset}><Plus size={16} /> งานใหม่</button>
            </div>
          </Card>
        </div>
      </fieldset>
        <div className="walkin-print hidden print:block"><div className="receipt-header"><div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}><div><div style={{ fontSize: '22px', fontWeight: 'bold', letterSpacing: '0.05em' }}>TRUST LAB</div><div style={{ fontSize: '12px', color: '#555', marginTop: '2px' }}>ใบรับสินค้า / ใบแจ้งยอดชำระ</div></div><div style={{ textAlign: 'right', fontSize: '11px', color: '#555' }}><div style={{ fontWeight: 'bold', fontSize: '14px' }}>{sale.job?.job_id || sale.booking.booking_id}</div><div>คิว: {sale.job?.queue_no || '—'}</div><div>{new Date(sale.booking.created_at).toLocaleString('th-TH')}</div></div></div><div style={{ borderTop: '2px solid #000', margin: '8px 0' }}></div><table style={{ width: '100%', fontSize: '12px', borderCollapse: 'collapse' }}><tbody><tr><td style={{ paddingBottom: '4px', color: '#555', width: '35%' }}>ลูกค้า</td><td style={{ paddingBottom: '4px', fontWeight: '500' }}>{sale.booking.customer_name}</td></tr><tr><td style={{ paddingBottom: '4px', color: '#555' }}>เบอร์โทร</td><td style={{ paddingBottom: '4px' }}>{sale.booking.customer_phone}</td></tr><tr><td style={{ paddingBottom: '4px', color: '#555' }}>สินค้า</td><td style={{ paddingBottom: '4px', fontWeight: '500' }}>{sale.booking.brand} {sale.booking.model}</td></tr><tr><td style={{ paddingBottom: '4px', color: '#555' }}>ประเภท</td><td style={{ paddingBottom: '4px' }}>{sale.booking.category}</td></tr><tr><td style={{ paddingBottom: '4px', color: '#555' }}>Serial</td><td style={{ paddingBottom: '4px' }}>{sale.job?.serial_number || '—'}</td></tr><tr><td style={{ paddingBottom: '4px', color: '#555' }}>อุปกรณ์</td><td style={{ paddingBottom: '4px' }}>{sale.job?.accessories || '—'}</td></tr><tr><td style={{ paddingBottom: '4px', color: '#555' }}>หมายเหตุ</td><td style={{ paddingBottom: '4px' }}>{sale.booking.note || '—'}</td></tr><tr><td style={{ paddingBottom: '4px', color: '#555' }}>การชำระเงิน</td><td style={{ paddingBottom: '4px' }}>{paymentNames[sale.booking.payment_method] || sale.booking.payment_method} ({statuses[sale.booking.payment_status] || sale.booking.payment_status})</td></tr><tr><td style={{ paddingBottom: '4px', color: '#555' }}>ยอดรวม</td><td style={{ paddingBottom: '4px', fontWeight: 'bold' }}>{money(sale.booking.price_snapshot?.total)} บาท</td></tr></tbody></table><div style={{ borderTop: '1px dashed #999', margin: '12px 0' }}></div><div style={{ fontSize: '11px', display: 'flex', justifyContent: 'space-between', marginTop: '16px' }}><span>ผู้รับสินค้า _______________</span><span>ลูกค้า _______________</span></div><div style={{ fontSize: '10px', color: '#888', marginTop: '8px', textAlign: 'center' }}>เอกสารรับเงิน/รับสินค้า ไม่ใช่ใบกำกับภาษี · Trust Lab Thailand · โทร. 0640678666</div></div></div>
      </> : <fieldset disabled={busy || uncertain} className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(340px,1fr)]"><div className="space-y-5"><Card title="1. ข้อมูลลูกค้า"><div className="mb-4 flex gap-5 text-sm">{[['existing', 'ลูกค้าเดิม'], ['new', 'ลูกค้าใหม่']].map(([key, label]) => <label key={key} className="flex items-center gap-2"><input type="radio" name="customerMode" checked={customerMode === key} onChange={() => { setCustomerMode(key); setCustomer(null); setMatches([]); setForm(f => ({ ...f, customerName: '', phone: '', email: '', line_id: '', customer_note: '', membership_level: 'general' })); }} />{label}</label>)}</div>{customerMode === 'existing' && <div className="mb-4 space-y-2"><div className="flex gap-2"><input className={field} placeholder="ค้นหาเบอร์โทรหรือชื่อลูกค้า" value={query} onChange={e => setQuery(e.target.value)} /><button type="button" className={button} onClick={search} disabled={!query.trim()}><Search size={16} />ค้นหา</button></div>{matches.map(c => <button className="block w-full rounded-lg border p-3 text-left text-sm hover:bg-neutral-50" key={c.id} onClick={() => chooseCustomer(c)}>{c.full_name} · {c.phone_number} · {c.membership_level_name || 'ทั่วไป'}</button>)}</div>}<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"><fieldset disabled={!!customer} className="contents">{input('customerName', 'ชื่อ–นามสกุล', true)}{input('phone', 'เบอร์โทรศัพท์', true, 'tel')}{input('line_id', 'LINE ID')}{input('email', 'อีเมล', false, 'email')}{input('customer_note', 'หมายเหตุลูกค้า')}</fieldset><label className="space-y-1.5 text-sm"><span>ระดับสมาชิก / ราคาตามเกรด</span><select className={field} value={form.membership_level} onChange={e => set('membership_level', e.target.value)}><option value="general">ทั่วไป (General)</option><option value="silver">สมาชิก Silver</option><option value="gold">สมาชิก Gold</option><option value="platinum">สมาชิก Platinum</option><option value="partner">พาร์ทเนอร์ (Partner)</option><option value="corporate">องค์กร (Corporate)</option></select></label></div></Card>
        <Card title="2. รายการตรวจสอบ">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <label className="space-y-1.5 text-sm">
              ประเภทสินค้า
              <select className={field} value={form.category} onChange={e => set('category', e.target.value)}>
                {categories.map(c => <option key={c}>{c}</option>)}
              </select>
            </label>
            <label className="space-y-1.5 text-sm">
              <span>แบรนด์ *</span>
              <select
                required
                className={field}
                value={brandOptions.includes(form.brand) ? form.brand : (form.brand ? '__custom__' : '')}
                onChange={e => {
                  const val = e.target.value;
                  if (val === '__custom__') set('brand', '');
                  else set('brand', val);
                }}
              >
                <option value="">-- เลือกแบรนด์ --</option>
                {brandOptions.map(b => <option key={b} value={b}>{b}</option>)}
                <option value="__custom__">+ แบรนด์อื่นๆ (ระบุเอง)</option>
              </select>
              {(!brandOptions.includes(form.brand) || form.brand === '') && (
                <input
                  required
                  type="text"
                  placeholder="พิมพ์ชื่อแบรนด์..."
                  className={`${field} mt-1.5`}
                  value={form.brand}
                  onChange={e => set('brand', e.target.value)}
                />
              )}
            </label>

            {input('model', 'รุ่น / Model', true)}
            {input('color', 'สี')}
            {input('material', 'วัสดุ')}
            {input('serial_number', 'Serial Number / Date Code')}
            {input('accessories', 'อุปกรณ์ที่มี (ถ้ามี)')}
            {input('note', 'หมายเหตุเพิ่มเติม')}
          </div>
          <div className="mt-5">
            <p className="mb-3 text-sm">รูปสินค้า (สูงสุด 20 รูป)</p>
            <div className="flex flex-wrap gap-3">
              {photos.map((p, i) => (
                <div key={i} className="relative">
                  <Image unoptimized src={p} alt={`รูปสินค้า ${i + 1}`} width={100} height={100} className="h-24 w-24 rounded-lg object-cover" />
                  <button
                    type="button"
                    className="absolute -right-1 -top-1 rounded-full border bg-white"
                    aria-label={`ลบรูป ${i + 1}`}
                    onClick={() => setPhotos(prev => prev.filter((_, idx) => idx !== i))}
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}
              <label className="flex h-24 w-24 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed text-xs">
                <Upload size={18} />
                เพิ่มรูป
                <input
                  aria-label="เพิ่มรูปสินค้า"
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={e => {
                    const files = Array.from(e.target.files || []);
                    e.target.value = '';
                    void run(async () => {
                      if (photos.length + files.length > 20) throw new Error('แนบภาพได้สูงสุด 20 รูป');
                      const added = await Promise.all(files.map(readPhoto));
                      setPhotos(prev => prev.concat(added));
                    });
                  }}
                />
              </label>
              <button
                type="button"
                onClick={openCamModal}
                className="flex h-24 w-24 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-emerald-500 bg-emerald-50/60 text-emerald-800 hover:bg-emerald-100 transition-colors text-xs font-semibold text-center p-1"
              >
                <Camera size={20} className="text-emerald-700" />
                <span>ถ่ายด้วย</span>
                <span className="font-bold text-[11px] text-emerald-900 -mt-1">TrustLab Cam</span>
              </button>
            </div>
          </div>
        </Card>
        <Card title="3. เลือกบริการ"><div className="grid gap-3 xl:grid-cols-3">{['cert_15d', 'cert_90d', 'photo_review'].filter(code => packages.some(p => p.code === code)).map(code => <label key={code} className={`cursor-pointer rounded-lg border p-4 text-sm ${form.service_package === code ? 'border-neutral-900 bg-neutral-50' : 'border-neutral-200'}`}><input type="radio" name="service" className="mr-2" checked={form.service_package === code} onChange={() => setForm(f => ({ ...f, service_package: code, delivery_method: code === 'photo_review' ? 'self_pickup' : f.delivery_method }))} /><span>{serviceNames[code]}</span><span className="mt-2 block text-xs text-neutral-500">{code === 'photo_review' ? '500 บาท · ไม่มีใบรับรองหรือเลขค้นหา' : 'คิดราคาตามประเภท แบรนด์ และสมาชิก'}</span></label>)}</div>{packages.length === 0 && <p className="text-sm text-amber-800">ยังโหลดแพ็กเกจไม่ได้ กรุณาตรวจสอบการเชื่อมต่อหลังบ้าน</p>}<div className="mt-5">{input('expert_instruction', 'หมายเหตุสำหรับผู้เชี่ยวชาญ')}</div><div className="mt-4 grid gap-4 sm:grid-cols-2"><label className="text-sm">สาขารับงาน *<select required className={field} value={form.branch_id} onChange={e => set('branch_id', e.target.value)}><option value="">เลือกสาขา</option>{branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label><label className="text-sm">วิธีรับคืน<select disabled={form.service_package === 'photo_review'} className={field} value={form.delivery_method} onChange={e => set('delivery_method', e.target.value)}><option value="self_pickup">รับคืนที่สาขา</option><option value="shipping">จัดส่งพัสดุคืน</option></select></label></div>{form.delivery_method === 'shipping' && <div className="mt-4 grid gap-4 sm:grid-cols-2">{input('return_address_name', 'ชื่อผู้รับ (เว้นว่างใช้ชื่อลูกค้า)')}{input('return_phone', 'เบอร์ผู้รับ (เว้นว่างใช้เบอร์ลูกค้า)')}{input('return_address_detail', 'บ้านเลขที่ / ถนน / ซอย', true)}{input('return_subdistrict', 'แขวง / ตำบล', true)}{input('return_district', 'เขต / อำเภอ', true)}{input('return_province', 'จังหวัด', true)}{input('return_postal_code', 'รหัสไปรษณีย์', true)}</div>}</Card>
        <div className="hidden lg:block">{confirmation}</div>
      </div><div className="space-y-5 lg:sticky lg:top-5"><Card title="4. สรุปรายการและการชำระเงิน">{quoting && <p className="mb-4 text-sm text-neutral-500">กำลังคำนวณยอด…</p>}{quoteError && <p role="alert" className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">{quoteError}</p>}<Summary quote={quote} />{form.service_package !== 'photo_review' && (
        <div className="mt-4 rounded-xl border border-amber-200/80 bg-gradient-to-b from-amber-50/60 to-white p-3.5 shadow-sm space-y-3">
          <div>
            <label className="block text-xs font-medium text-amber-950 mb-1 font-semibold">
              โค้ดส่วนลด (Promo Code)
            </label>
            <input
              className={field}
              placeholder="ใส่โค้ดส่วนลด เช่น SPECIAL700, NEW2026"
              value={form.promo_code}
              onChange={(e) => setForm(f => ({ ...f, promo_code: e.target.value.toUpperCase() }))}
            />
          </div>

          <div className="pt-2 border-t border-amber-100/80">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-amber-300 text-amber-600 focus:ring-amber-500"
                checked={form.manual_service_amount !== '' || form.price_reason !== ''}
                onChange={(e) => {
                  if (!e.target.checked) {
                    setForm(f => ({ ...f, manual_service_amount: '', price_reason: '' }));
                  } else {
                    setForm(f => ({ ...f, price_reason: 'โปรโมชั่นเปิดร้าน (Grand Opening)' }));
                  }
                }}
              />
              <span className="text-xs font-semibold text-amber-950 flex items-center gap-1.5">
                <span>หรือกำหนดราคาพิเศษเอง (Manual Price Override)</span>
              </span>
            </label>
          </div>


          {(form.manual_service_amount !== '' || form.price_reason !== '') && (
            <div className="mt-3 space-y-3 pt-3 border-t border-amber-100">
              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1">
                  ระบุราคาค่าบริการพิเศษ (บาท) *
                </label>
                <input
                  className={field}
                  type="number"
                  placeholder="เช่น 990 หรือ 1500"
                  value={form.manual_service_amount}
                  onChange={(e) => set('manual_service_amount', e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1">
                  เหตุผล / ชื่อโปรโมชั่น *
                </label>
                <input
                  className={field}
                  placeholder="เช่น โปรโมชั่นเปิดร้าน (Grand Opening)"
                  value={form.price_reason}
                  onChange={(e) => set('price_reason', e.target.value)}
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {[
                    'โปรโมชั่นเปิดร้าน (Grand Opening)',
                    'โปรโมชั่นพิเศษเปิดตัว',
                    'ราคาพิเศษตามตกลง',
                    'สินค้ายังไม่มีในตารางราคา'
                  ].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => set('price_reason', preset)}
                      className={`rounded-md px-2 py-0.5 text-[11px] font-medium border transition-colors ${
                        form.price_reason === preset
                          ? 'bg-amber-500 text-white border-amber-600'
                          : 'bg-white text-neutral-600 border-neutral-200 hover:bg-amber-50'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}<h3 className="mb-3 mt-6 border-t pt-5 font-medium">การชำระเงิน</h3>{paymentControls}<p className="mt-4 text-xs text-neutral-500">VAT และค่าจัดส่งคำนวณจากการตั้งค่าราคา ไม่เปลี่ยนยอดเมื่อเลือกช่องทางชำระ</p></Card><div className="lg:hidden">{confirmation}</div></div></fieldset>}
    {uncertain && <button className={primary} disabled={busy} onClick={submit}>ตรวจสอบ / ส่งซ้ำรายการเดิม</button>}

    {/* Edit Booking/Job Details Modal */}
    {editModalOpen && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 print:hidden">
        <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl space-y-5">
          <div className="flex items-center justify-between border-b pb-4">
            <div>
              <h3 className="text-lg font-bold text-neutral-900"><Pencil size={18} className="mr-2 inline-block" aria-hidden="true" /> แก้ไขข้อมูล Booking / รายการตรวจ</h3>
              <p className="text-xs text-neutral-500">แก้ไข Serial Number, อุปกรณ์ที่รับ, รายละเอียดสินค้า และข้อมูลลูกค้า</p>
            </div>
            <button onClick={() => setEditModalOpen(false)} className="rounded-lg p-1.5 hover:bg-neutral-100"><X size={18} /></button>
          </div>

          <div className="space-y-4">
            <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-wider">1. ข้อมูลลูกค้า</h4>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1 text-xs font-semibold"><span>ชื่อ–นามสกุล</span><input className={field} value={editForm.customer_name} onChange={e => setEditForm(f => ({ ...f, customer_name: e.target.value }))} /></label>
              <label className="space-y-1 text-xs font-semibold"><span>เบอร์โทรศัพท์</span><input className={field} value={editForm.customer_phone} onChange={e => setEditForm(f => ({ ...f, customer_phone: e.target.value }))} /></label>
              <label className="space-y-1 text-xs font-semibold"><span>อีเมล</span><input className={field} type="email" value={editForm.customer_email} onChange={e => setEditForm(f => ({ ...f, customer_email: e.target.value }))} /></label>
              <label className="space-y-1 text-xs font-semibold"><span>ระดับสมาชิก (Membership Tier)</span>
                <div className="flex h-10 items-center rounded-lg border border-neutral-200 bg-neutral-100 px-3 text-xs font-bold text-neutral-900">
                  <Award size={16} className="mr-2" aria-hidden="true" /> {sale?.booking.customer_type || sale?.booking.member_badge || 'ทั่วไป (General)'}
                </div>
              </label>
            </div>

            <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-wider border-t pt-4">2. ข้อมูลสินค้า และ อุปกรณ์ที่รับ</h4>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1 text-xs font-semibold"><span>แบรนด์</span><input list="walkin-brands" className={field} value={editForm.brand} onChange={e => setEditForm(f => ({ ...f, brand: e.target.value }))} /></label>
              <label className="space-y-1 text-xs font-semibold"><span>รุ่น / Model</span><input className={field} value={editForm.model} onChange={e => setEditForm(f => ({ ...f, model: e.target.value }))} /></label>
              <label className="space-y-1 text-xs font-semibold"><span>ประเภท</span>
                <select className={field} value={editForm.category} onChange={e => setEditForm(f => ({ ...f, category: e.target.value }))}>
                  {categories.map(c => <option key={c}>{c}</option>)}
                </select>
              </label>
              <label className="space-y-1 text-xs font-semibold"><span>สี</span><input className={field} value={editForm.color} onChange={e => setEditForm(f => ({ ...f, color: e.target.value }))} /></label>
              <label className="space-y-1 text-xs font-semibold"><span>วัสดุ</span><input className={field} value={editForm.material} onChange={e => setEditForm(f => ({ ...f, material: e.target.value }))} /></label>
              <label className="space-y-1 text-xs font-semibold"><span>Serial Number / Date Code</span><input className={field} placeholder="เช่น SN12345678" value={editForm.serial_number} onChange={e => setEditForm(f => ({ ...f, serial_number: e.target.value }))} /></label>
              <label className="space-y-1 text-xs font-semibold sm:col-span-2"><span>อุปกรณ์ที่รับ (ถุงผ้า, กล่อง, การ์ด ฯลฯ)</span><input className={field} placeholder="เช่น ถุงผ้า, กล่องเดิม, การ์ดรับประกัน" value={editForm.accessories} onChange={e => setEditForm(f => ({ ...f, accessories: e.target.value }))} /></label>
              <label className="space-y-1 text-xs font-semibold sm:col-span-2"><span>หมายเหตุเพิ่มเติม</span><input className={field} value={editForm.note} onChange={e => setEditForm(f => ({ ...f, note: e.target.value }))} /></label>
              <label className="space-y-1 text-xs font-semibold sm:col-span-2"><span>หมายเหตุถึงผู้เชี่ยวชาญ (Expert Instruction)</span><textarea rows={2} className={field} value={editForm.expert_instruction} onChange={e => setEditForm(f => ({ ...f, expert_instruction: e.target.value }))} /></label>
            </div>

            <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-wider border-t pt-4">3. บริการและการส่งคืน</h4>
            <div className="space-y-3">
              <div>
                <span className="block text-xs font-semibold text-neutral-700 mb-1.5">แพ็กเกจบริการ</span>
                <div className="grid gap-2 sm:grid-cols-3">
                  {(['cert_15d', 'cert_90d', 'photo_review'] as const).map(code => (
                    <label
                      key={code}
                      className={`flex cursor-pointer flex-col justify-between rounded-xl border p-3 text-xs transition-all ${
                        editForm.service_package === code
                          ? 'border-neutral-900 bg-neutral-50 font-bold shadow-sm ring-1 ring-neutral-900'
                          : 'border-neutral-200 hover:border-neutral-300'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="edit_service_package"
                          value={code}
                          checked={editForm.service_package === code}
                          onChange={() => setEditForm(f => ({
                            ...f,
                            service_package: code,
                            delivery_method: code === 'photo_review' ? 'self_pickup' : f.delivery_method
                          }))}
                          className="text-neutral-900"
                        />
                        <span>{serviceNames[code]}</span>
                      </div>
                      <span className="mt-2 text-[11px] text-neutral-500 font-normal">
                        {code === 'cert_15d' ? 'ใบรับรอง 15 วัน' : code === 'cert_90d' ? 'ใบรับรอง 90 วัน' : 'ตรวจจากภาพ (ไม่มีใบรับรอง)'}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="space-y-1 text-xs font-semibold sm:col-span-2">
                  <span>วิธีรับคืนสินค้า</span>
                  <select
                    disabled={editForm.service_package === 'photo_review'}
                    className={field}
                    value={editForm.delivery_method}
                    onChange={e => setEditForm(f => ({ ...f, delivery_method: e.target.value }))}
                  >
                    <option value="self_pickup">ลูกค้ารับคืนที่สาขา</option>
                    <option value="shipping">จัดส่งพัสดุคืน</option>
                  </select>
                </label>

                {editForm.delivery_method === 'shipping' && (
                  <div className="grid gap-3 sm:grid-cols-2 sm:col-span-2 rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5">
                    <label className="space-y-1 text-xs font-semibold">
                      <span>ชื่อผู้รับ</span>
                      <input className={field} value={editForm.return_address_name} onChange={e => setEditForm(f => ({ ...f, return_address_name: e.target.value }))} placeholder="ชื่อ–สกุล ผู้รับพัสดุ" />
                    </label>
                    <label className="space-y-1 text-xs font-semibold">
                      <span>เบอร์โทรผู้รับ</span>
                      <input className={field} value={editForm.return_phone} onChange={e => setEditForm(f => ({ ...f, return_phone: e.target.value }))} placeholder="เบอร์โทรศัพท์ผู้รับ" />
                    </label>
                    <label className="space-y-1 text-xs font-semibold sm:col-span-2">
                      <span>บ้านเลขที่ / ถนน / ซอย</span>
                      <input className={field} value={editForm.return_address_detail} onChange={e => setEditForm(f => ({ ...f, return_address_detail: e.target.value }))} placeholder="ที่อยู่จัดส่ง" />
                    </label>
                    <label className="space-y-1 text-xs font-semibold">
                      <span>แขวง / ตำบล</span>
                      <input className={field} value={editForm.return_subdistrict} onChange={e => setEditForm(f => ({ ...f, return_subdistrict: e.target.value }))} />
                    </label>
                    <label className="space-y-1 text-xs font-semibold">
                      <span>เขต / อำเภอ</span>
                      <input className={field} value={editForm.return_district} onChange={e => setEditForm(f => ({ ...f, return_district: e.target.value }))} />
                    </label>
                    <label className="space-y-1 text-xs font-semibold">
                      <span>จังหวัด</span>
                      <input className={field} value={editForm.return_province} onChange={e => setEditForm(f => ({ ...f, return_province: e.target.value }))} />
                    </label>
                    <label className="space-y-1 text-xs font-semibold">
                      <span>รหัสไปรษณีย์</span>
                      <input className={field} value={editForm.return_postal_code} onChange={e => setEditForm(f => ({ ...f, return_postal_code: e.target.value }))} />
                    </label>
                  </div>
                )}

                {/* Price Override Section inside Edit Modal */}
                {sale?.booking.payment_status === 'paid' ? (
                  <div className="sm:col-span-2 rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 text-xs text-neutral-600">
                    <span className="font-semibold text-neutral-800">สถานะการชำระเงิน:</span> รายการนี้ชำระเงินแล้ว (ยอดชำระ {money(sale.booking.price_snapshot?.total)} บาท) ไม่สามารถปรับเปลี่ยนราคาได้
                  </div>
                ) : editForm.service_package === 'photo_review' ? null : (
                  <div className="sm:col-span-2 rounded-xl border border-amber-200/80 bg-gradient-to-b from-amber-50/60 to-white p-3.5 shadow-sm space-y-3">
                    <div>
                      <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          className="h-4 w-4 rounded border-amber-300 text-amber-600 focus:ring-amber-500"
                          checked={editForm.override_price}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setEditForm(f => ({
                              ...f,
                              override_price: checked,
                              manual_service_amount: checked ? f.manual_service_amount : '',
                              price_reason: checked ? (f.price_reason || 'โปรโมชั่นเปิดร้าน (Grand Opening)') : '',
                            }));
                          }}
                        />
                        <span className="text-xs font-semibold text-amber-950">
                          กำหนดราคาพิเศษ / โปรโมชั่น (Price Override)
                        </span>
                      </label>
                    </div>

                    {editForm.override_price && (
                      <div className="space-y-3 pt-2 border-t border-amber-100">
                        <div>
                          <label className="block text-xs font-medium text-neutral-700 mb-1">
                            ระบุราคาค่าบริการพิเศษ (บาท) *
                          </label>
                          <input
                            className={field}
                            type="number"
                            placeholder="เช่น 700, 990 หรือ 1500"
                            value={editForm.manual_service_amount}
                            onChange={(e) => setEditForm(f => ({ ...f, manual_service_amount: e.target.value }))}
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-neutral-700 mb-1">
                            เหตุผล / ชื่อโปรโมชั่น *
                          </label>
                          <input
                            className={field}
                            placeholder="เช่น โปรโมชั่นเปิดร้าน (Grand Opening)"
                            value={editForm.price_reason}
                            onChange={(e) => setEditForm(f => ({ ...f, price_reason: e.target.value }))}
                          />
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {[
                              'โปรโมชั่นเปิดร้าน (Grand Opening)',
                              'โปรโมชั่นพิเศษเปิดตัว',
                              'ราคาพิเศษตามตกลง',
                              'สินค้ายังไม่มีในตารางราคา',
                            ].map((preset) => (
                              <button
                                key={preset}
                                type="button"
                                onClick={() => setEditForm(f => ({ ...f, price_reason: preset }))}
                                className={`rounded-md px-2 py-0.5 text-[11px] font-medium border transition-colors ${
                                  editForm.price_reason === preset
                                    ? 'bg-amber-500 text-white border-amber-600'
                                    : 'bg-white text-neutral-600 border-neutral-200 hover:bg-amber-50'
                                }`}
                              >
                                {preset}
                              </button>
                            ))}
                          </div>
                        </div>
                        <p className="text-[11px] text-amber-800">
                          เมื่อกดบันทึก ระบบจะนำราคานี้ไปคำนวณภาษีมูลค่าเพิ่มและอัปเดตยอดชำระของใบงานให้อัตโนมัติ
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2 border-t pt-4">
              <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-wider">4. รูปภาพสินค้าที่ลูกค้าแนบมา ({sale?.booking.photos.length || 0} รูป)</h4>
              {(!sale?.booking.photos || sale.booking.photos.length === 0) ? (
                <p className="text-xs text-neutral-400 italic">ไม่มีรูปภาพแนบมาจากระบบจอง</p>
              ) : (
                <div className="flex flex-wrap gap-2.5 pt-1">
                  {sale.booking.photos.map((p, i) => {
                    const url = p.photo.startsWith('/') ? API_BASE_URL.replace(/\/api$/, '') + p.photo : p.photo;
                    return (
                      <div key={p.id || i} className="relative group overflow-hidden rounded-xl border border-neutral-200 hover:border-black transition-all shadow-sm">
                        <a href={url} target="_blank" rel="noreferrer" className="block">
                          <Image unoptimized src={url} alt={`รูปสินค้า ${i + 1}`} width={120} height={120} className="h-24 w-24 object-cover group-hover:scale-105 transition-transform" />
                        </a>
                        {p.id && (
                          <button
                            type="button"
                            title={`ลบรูปที่ ${i + 1}`}
                            aria-label={`ลบรูปที่ ${i + 1}`}
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              void handleDeleteBookingPhoto(p.id, i);
                            }}
                            className="absolute top-1 right-1 h-5 w-5 rounded-full bg-red-600/90 text-white flex items-center justify-center hover:bg-red-700 hover:scale-110 transition-all shadow-md z-10"
                          >
                            <X size={12} strokeWidth={3} />
                          </button>
                        )}
                        <a href={url} target="_blank" rel="noreferrer" className="absolute inset-x-0 bottom-0 bg-black/60 py-0.5 text-center text-[9px] text-white opacity-0 group-hover:opacity-100 transition-opacity">
                          ขยายดู
                        </a>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t">
            <button type="button" onClick={() => setEditModalOpen(false)} className={`${button} flex-1`}>ยกเลิก</button>
            <button type="button" onClick={saveBookingEdit} disabled={busy} className={`${primary} flex-1`}>{busy ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />} บันทึกการแก้ไข</button>
          </div>
        </div>
      </div>
    )}

    {/* TrustLab Cam Modal */}
    {camOpen && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 print:hidden">
        <div className="w-full max-w-xl overflow-hidden rounded-2xl bg-neutral-900 text-white shadow-2xl space-y-4 p-5 border border-neutral-800">
          <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500 text-black font-extrabold text-base"><Camera size={18} aria-hidden="true" /></span>
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  TrustLab Cam — ถ่ายรูปสินค้าหน้าร้าน
                </h3>
                <p className="text-xs text-neutral-400">กล้องถ่ายภาพสินค้าความละเอียดสูง สำหรับเจ้าหน้าที่หน้าร้าน</p>
              </div>
            </div>
            <button type="button" onClick={closeCamModal} className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-800 hover:text-white"><X size={20} /></button>
          </div>

          <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black border border-neutral-800 flex items-center justify-center">
            <video ref={camVideoRef} playsInline autoPlay muted className="h-full w-full object-cover" />
            {!camActive && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center bg-neutral-950">
                <Camera size={40} className="text-neutral-600 animate-pulse" />
                <p className="text-xs text-neutral-400">{camError || 'กำลังเตรียมกล้อง...'}</p>
                {camError && (
                  <button type="button" onClick={startCamStream} className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500">
                    ลองเปิดกล้องอีกครั้ง
                  </button>
                )}
              </div>
            )}
            {camActive && (
              <button
                type="button"
                onClick={snapCamPhoto}
                className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 rounded-full bg-white px-6 py-3 font-bold text-neutral-900 shadow-2xl hover:bg-neutral-100 hover:scale-105 transition-all text-sm active:scale-95 border-2 border-emerald-500"
              >
                <Camera size={18} className="text-emerald-600" />
                <span><Camera size={16} className="mr-1 inline-block" aria-hidden="true" /> ถ่ายรูป ({photos.length + camPhotos.length}/20)</span>
              </button>
            )}
          </div>

          {camPhotos.length > 0 && (
            <div className="space-y-2 border-t border-neutral-800 pt-3">
              <p className="text-xs font-semibold text-neutral-300">รูปที่ถ่ายแล้วในรอบนี้ ({camPhotos.length} รูป):</p>
              <div className="flex max-h-28 overflow-x-auto gap-2.5 pb-1">
                {camPhotos.map((img, idx) => (
                  <div key={idx} className="relative shrink-0">
                    <Image unoptimized src={img} alt={`รูปถ่าย ${idx + 1}`} width={80} height={80} className="h-20 w-20 rounded-lg object-cover border border-neutral-700" />
                    <button
                      type="button"
                      onClick={() => setCamPhotos(prev => prev.filter((_, i) => i !== idx))}
                      className="absolute -right-1 -top-1 rounded-full bg-red-600 p-0.5 text-white hover:bg-red-700 shadow"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-2 border-t border-neutral-800">
            <Link
              href="/trustlabcam"
              target="_blank"
              className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white underline"
            >
              <ExternalLink size={13} /> เปิดแอป TrustLab Cam มือถือ
            </Link>
            <div className="flex gap-2">
              <button type="button" onClick={closeCamModal} className="rounded-xl border border-neutral-700 px-4 py-2 text-xs font-semibold text-neutral-300 hover:bg-neutral-800">
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={saveCamPhotos}
                disabled={camPhotos.length === 0}
                className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-40"
              >
                ใช้รูปภาพที่ถ่าย ({camPhotos.length} รูป)
              </button>
            </div>
          </div>
        </div>
      </div>
    )}

    <style jsx global>{`
      @media print {
        body * { visibility: hidden; }
        .walkin-print, .walkin-print * { visibility: visible; }
        .walkin-print { position: absolute; inset: 0; background: white; font-family: 'Sarabun', 'TH Sarabun New', sans-serif; }
      }
      @media print and (max-width: 82mm) {
        /* 80mm thermal printer */
        .walkin-print { width: 72mm; padding: 3mm 4mm; font-size: 11px; }
        @page { size: 80mm auto; margin: 0; }
      }
      @media print and (min-width: 83mm) {
        /* A4 */
        .walkin-print { width: 100%; padding: 18mm 22mm; }
        @page { size: A4; margin: 0; }
      }
    `}</style>
  </div>;
}
