'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { workflow, readPhoto } from '@/lib/workflow-api';
import { 
  CheckCircle2, User, Building2, Calendar, ShieldCheck, 
  Search, Upload, Trash2, AlertCircle, Info, FileText,
  SearchIcon, Check, ChevronLeft, ChevronRight, RotateCcw, Package
} from 'lucide-react';

const THAI_PROVINCES = [
  'กรุงเทพมหานคร', 'กระบี่', 'กาญจนบุรี', 'กาฬสินธุ์', 'กำแพงเพชร', 'ขอนแก่น', 'จันทบุรี', 'ฉะเชิงเทรา', 
  'ชลบุรี', 'ชัยนาท', 'ชัยภูมิ', 'ชุมพร', 'เชียงราย', 'เชียงใหม่', 'ตรัง', 'ตราด', 'ตาก', 'นครนายก', 
  'นครปฐม', 'นครพนม', 'นครราชสีมา', 'นครศรีธรรมราช', 'นครสวรรค์', 'นนทบุรี', 'นราธิวาส', 'น่าน', 
  'บึงกาฬ', 'บุรีรัมย์', 'ปทุมธานี', 'ประจวบคีรีขันธ์', 'ปราจีนบุรี', 'ปัตตานี', 'พระนครศรีอยุธยา', 
  'พะเยา', 'พังงา', 'พัทลุง', 'พิจิตร', 'พิษณุโลก', 'เพชรบุรี', 'เพชรบูรณ์', 'แพร่', 'ภูเก็ต', 
  'มหาสารคาม', 'มุกดาหาร', 'แม่ฮ่องสอน', 'ยโสธร', 'ยะลา', 'ร้อยเอ็ด', 'ระนอง', 'ระยอง', 'ราชบุรี', 
  'ลพบุรี', 'ลำปาง', 'ลำพูน', 'เลย', 'ศรีสะเกษ', 'สกลนคร', 'สงขลา', 'สตูล', 'สมุทรปราการ', 
  'สมุทรสงคราม', 'สมุทรสาคร', 'สระแก้ว', 'สระบุรี', 'สิงห์บุรี', 'สุโขทัย', 'สุพรรณบุรี', 'สุราษฎร์ธานี', 
  'สุรินทร์', 'หนองคาย', 'หนองบัวลำภู', 'อ่างทอง', 'อำนาจเจริญ', 'อุดรธานี', 'อุตรดิตถ์', 'อุทัยธานี', 
  'อุบลราชธานี'
];

type ServicePkg = { code: string; name: string; validity_days: number };
type BranchItem = { id: number; name: string; address?: string; phone_number?: string; open_hours?: string };
type CustomerItem = { id: number; full_name: string; phone_number: string; email?: string; membership_level?: string; credit_balance?: string };
type QuoteData = {
  quote_token: string;
  subtotal: string;
  vat_amount: string;
  shipping_fee: string;
  total: string;
  service_amount: string;
  service_amount_before_discount?: string;
  promo_code?: string;
  promo_discount_amount?: string;
  member_discount_amount?: string;
  prices_include_vat: boolean;
};

const initialForm = {
  customer_type: 'new', // 'new' | 'member'
  customer_id: '',
  customerName: '',
  phone: '',
  email: '',
  member_badge: '',
  branch_id: '',
  service_package: 'cert_90d', // Default to 90d as recommended
  category: 'Bag',
  brand: '',
  model: '',
  note: '',
  date: '',
  timeSlot: '11:30-13:00',
  delivery_method: 'self_pickup',
  return_address_name: '',
  return_phone: '',
  return_address_detail: '',
  return_subdistrict: '',
  return_district: '',
  return_province: '',
  return_postal_code: '',
  tax_invoice_no: '',
  promo_code: '',
};

const CATEGORY_BRANDS: Record<string, string[]> = {
  Bag: [
    'Hermes', 'Chanel', 'Delvaux', 'Dior', 'Miu Miu', 'Celine', 'Loewe', 
    'Goyard', 'Bvlgari', 'Gucci', 'Prada', 'Fendi', 'Balenciaga', 'YSL', 
    'Bottega Veneta', 'Louis Vuitton', 'Chloe', 'MCM', 'Burberry', 'Moynat'
  ],
  Clothes: [
    'Louis Vuitton', 'Gucci', 'Burberry', 'Balenciaga', 'Loewe', 'Hermes', 
    'Chanel', 'Dior', 'Prada', 'Miu Miu', 'Fendi', 'Celine', 'YSL', 
    'Max Mara', 'Canada Goose', 'Moncler'
  ],
  Shoes: [
    'Louis Vuitton', 'Gucci', 'Burberry', 'Balenciaga', 'Loewe', 'Hermes', 
    'Chanel', 'Dior', 'Prada', 'Miu Miu', 'Fendi', 'Celine', 'YSL', 
    'Max Mara', 'Canada Goose', 'Moncler'
  ],
  Accessories: [
    'Harry Winston', 'Graff', 'Buccellati', 'Chaumet', 'Van Cleef & Arpels', 
    'Boucheron', 'Piaget', 'Qeelin', 'Cartier', 'Bvlgari', 'Chopard', 
    'Tiffany & Co.', 'Chanel', 'Hermes', 'Dior', 'Louis Vuitton', 'Gucci'
  ],
  Watch: [
    'Patek Philippe Genève', 'A. Lange & Söhne', 'Vacheron Constantin', 
    'Roger Dubuis', 'Audemars Piguet', 'Richard Mille', 'Blancpain', 
    'Breguet', 'Rolex', 'Jaeger-LeCoultre', 'Girard-Perregaux', 
    'Van Cleef & Arpels', 'Piaget', 'Glashütte Original', 'Cartier', 
    'Omega', 'IWC Schaffhausen', 'Breitling', 'Hublot', 'Panerai', 
    'Zenith', 'Chopard', 'Franck Muller', 'Longines', 'Tudor', 'Chanel', 'Hermes'
  ]
};

const STEP_TITLES = [
  '1. เลือกสาขา',
  '2. เลือกบริการ',
  '3. ข้อมูลติดต่อ',
  '4. รายละเอียดสินค้า',
  '5. แนบรูปถ่ายสินค้า',
  '6. เลือกวันและเวลา',
  '7. สรุปและชำระเงิน',
];

const TIME_SLOTS = [
  '11:30-13:00',
  '13:00-14:00',
  '14:00-15:00',
  '15:00-16:00',
  '16:00-17:00',
  '17:00-18:00',
  '18:00-19:00',
  '19:00-20:30',
];

export default function BookingWizard() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(initialForm);
  const [branches, setBranches] = useState<BranchItem[]>([]);
  const [searchPhone, setSearchPhone] = useState('');
  const [searchingMember, setSearchingMember] = useState(false);
  const [memberResult, setMemberResult] = useState<CustomerItem | null>(null);
  const [photos, setPhotos] = useState<string[]>([]);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  // Quote & Payment
  const [paymentMethod, setPaymentMethod] = useState('shop'); // 'shop' | 'promptpay' | 'wallet'
  const [quote, setQuote] = useState<QuoteData | null>(null);
  const [qrCodeImg, setQrCodeImg] = useState('');
  const [slipImg, setSlipImg] = useState('');
  const [bankDetails, setBankDetails] = useState<{ enabled: boolean; bank_name: string; account_name: string; account_number: string } | null>(null);
  useEffect(() => { workflow<{ enabled: boolean; bank_name: string; account_name: string; account_number: string }>('payments/bank-transfer').then(setBankDetails).catch(() => setBankDetails(null)); }, []);

  // Status
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{ booking_id: number; booking_number?: string; payment_status: string; receipt_token: string } | null>(null);

  const requestKey = useRef('');

  useEffect(() => {
    requestKey.current = crypto.randomUUID();
    workflow<BranchItem[]>('branches')
      .then(brs => {
        setBranches(brs || []);
        if (brs && brs.length > 0) {
          setForm(prev => ({ ...prev, branch_id: String(brs[0].id) }));
        }
      })
      .catch(err => setError(err instanceof Error ? err.message : 'ไม่สามารถดึงข้อมูลสาขาได้'));
  }, []);

  const updateForm = (key: keyof typeof initialForm, value: string) => {
    setForm(prev => ({
      ...prev,
      [key]: value,
      ...(key === 'service_package' && value === 'photo_review' ? { delivery_method: 'self_pickup' } : {})
    }));
    setQuote(null);
    setQrCodeImg('');
    setSlipImg('');
  };

  const handleMemberSearch = async () => {
    if (!searchPhone.trim()) {
      setError('กรุณาระบุเบอร์โทรศัพท์เพื่อค้นหาข้อมูลสมาชิก');
      return;
    }
    setSearchingMember(true);
    setError('');
    try {
      const customers = await workflow<CustomerItem[]>(`customers/search?query=${encodeURIComponent(searchPhone.trim())}`);
      if (customers && customers.length > 0) {
        const found = customers[0];
        setMemberResult(found);
        setForm(prev => ({
          ...prev,
          customer_type: 'member',
          customer_id: String(found.id),
          customerName: found.full_name || '',
          phone: found.phone_number || '',
          email: found.email || '',
          member_badge: found.membership_level || 'General',
        }));
      } else {
        setMemberResult(null);
        setError('ไม่พบบัญชีสมาชิกด้วยเบอร์นี้ คุณสามารถกรอกข้อมูลทำรายการในฐานะลูกค้าใหม่ได้');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการค้นหาข้อมูลสมาชิก');
    } finally {
      setSearchingMember(false);
    }
  };

  const handleCalculateQuote = async () => {
    setBusy(true);
    setError('');
    try {
      const calculated = await workflow<QuoteData>('checkout/quote', form);
      setQuote(calculated);
      if (paymentMethod === 'promptpay' && calculated?.quote_token) {
        const qrRes = await workflow<{ qr_image: string }>('payments/promptpay/generate', { quote_token: calculated.quote_token });
        setQrCodeImg(qrRes.qr_image);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการคำนวณราคา');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (step === 7 && !quote && !busy) {
      handleCalculateQuote();
    }
  }, [step, quote, busy]);

  const handleSubmitBooking = async () => {
    setBusy(true);
    setError('');
    try {
      if (!quote) throw new Error('กรุณาคำนวณยอดชำระก่อนยืนยัน');
      const payload = {
        ...form,
        request_key: requestKey.current,
        quote_token: quote.quote_token,
        payment_method: paymentMethod,
        photos,
        slip_base64: slipImg,
      };
      const res = await workflow<{ booking_id: number; booking_number?: string; payment_status: string; receipt_token: string }>('bookings', payload);
      setResult(res);
      setStep(8); // Success Screen
    } catch (err) {
      setError(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการบันทึกการจอง');
    } finally {
      setBusy(false);
    }
  };

  const isStepValid = (s: number) => {
    switch (s) {
      case 1:
        return !!form.branch_id;
      case 2:
        return !!form.service_package;
      case 3:
        if (form.customer_type === 'member' && !form.customer_id) return false;
        return !!form.customerName.trim() && !!form.phone.trim() && (form.service_package === 'photo_review' || form.delivery_method === 'self_pickup' || ([form.return_address_name, form.return_phone, form.return_address_detail, form.return_province, form.return_district, form.return_subdistrict].every(value => value.trim()) && /^\d{5}$/.test(form.return_postal_code)));
      case 4:
        return !!form.brand && !!form.category;
      case 5:
        return photos.length >= 1;
      case 6:
        return !!form.date && !!form.timeSlot;
      case 7:
        return acceptedTerms && !!quote && (!['promptpay', 'transfer'].includes(paymentMethod) || !!slipImg) && (paymentMethod !== 'transfer' || !!bankDetails?.enabled);
      default:
        return true;
    }
  };

  const nextStep = async () => {
    if (step < 7 && isStepValid(step)) {
      if (step === 4) {
        // Calculate quote right after product details
        await handleCalculateQuote();
      }
      setStep(s => s + 1);
    }
  };

  const prevStep = () => {
    if (step > 1) {
      setStep(s => s - 1);
    }
  };

  // SUCCESS SCREEN (Step 8)
  if (step === 8 && result) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-neutral-200 bg-white p-8 md:p-12 shadow-xl text-center space-y-6">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <CheckCircle2 size={48} />
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-neutral-400">BOOKING CONFIRMED</p>
          <h1 className="mt-2 text-3xl font-black text-neutral-900">รับรายการจอง #{result.booking_number || result.booking_id} เรียบร้อยแล้ว</h1>
          <p className="mt-2 text-sm text-neutral-500">
            {result.payment_status === 'paid'
              ? 'ระบบตัดชำระด้วยเครดิตสมาชิกเรียบร้อยแล้ว'
              : result.payment_status === 'pending_review'
              ? 'แนบสลิปเรียบร้อยแล้ว รอเจ้าหน้าที่ตรวจสอบยอดเงิน'
              : 'รอรับชำระและส่งมอบสินค้า ณ สาขาที่นัดหมาย'}
          </p>
        </div>

        <div className="rounded-2xl bg-neutral-50 p-6 text-left space-y-3 text-sm border border-neutral-200">
          <div className="flex justify-between border-b pb-2">
            <span className="text-neutral-500">รหัสอ้างอิงจอง</span>
            <span className="font-mono font-bold text-neutral-950">#{result.booking_number || result.booking_id}</span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="text-neutral-500">ชื่อผู้จอง</span>
            <span className="font-semibold text-neutral-900">{form.customerName} ({form.phone})</span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="text-neutral-500">สินค้า</span>
            <span className="font-semibold text-neutral-900">{form.brand} {form.model} ({form.category})</span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="text-neutral-500">วันเวลานัดหมาย</span>
            <span className="font-semibold text-neutral-900">{form.date} ช่วงเวลา {form.timeSlot} น.</span>
          </div>
          {quote && (
            <div className="flex justify-between text-base pt-1 font-bold">
              <span>ยอดชำระสุทธิ</span>
              <span className="text-emerald-700 font-extrabold">{quote.total} บาท</span>
            </div>
          )}
        </div>

        <div className="space-y-3 pt-2">
          <Link
            href={`/booking/result?token=${encodeURIComponent(result.receipt_token)}`}
            className="block w-full rounded-xl bg-neutral-950 px-6 py-4 text-sm font-bold text-white transition-hover hover:bg-neutral-800"
          >
            ติดตามสถานะและรับผลตรวจออนไลน์ ➔
          </Link>
          <button
            type="button"
            onClick={() => {
              setResult(null);
              setStep(1);
              setForm(initialForm);
              setPhotos([]);
              setQuote(null);
              setQrCodeImg('');
              setSlipImg('');
              setMemberResult(null);
              requestKey.current = crypto.randomUUID();
            }}
            className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-600 hover:text-black"
          >
            <RotateCcw size={16} /> ทำรายการจองใหม่
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8 select-none">
      {/* STEPPER NAV BAR */}
      <div className="bg-white border border-neutral-200/90 rounded-2xl p-4 md:p-6 shadow-sm">
        <div className="flex justify-between items-center overflow-x-auto pb-1 gap-2 scrollbar-none">
          {STEP_TITLES.map((title, idx) => {
            const stepNum = idx + 1;
            const isActive = step === stepNum;
            const isDone = step > stepNum;
            return (
              <div key={title} className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => { if (isDone) setStep(stepNum); }}
                  disabled={!isDone}
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-black transition-all ${
                    isDone
                      ? 'bg-black text-white cursor-pointer'
                      : isActive
                      ? 'bg-black text-white ring-4 ring-neutral-200'
                      : 'bg-neutral-100 text-neutral-400'
                  }`}
                >
                  {isDone ? <Check size={14} /> : stepNum}
                </button>
                <span className={`text-xs font-semibold whitespace-nowrap ${
                  isActive ? 'text-black font-bold' : isDone ? 'text-neutral-700' : 'text-neutral-400'
                }`}>
                  {title}
                </span>
                {idx < STEP_TITLES.length - 1 && (
                  <div className={`h-[2px] w-3 md:w-6 ${isDone ? 'bg-black' : 'bg-neutral-200'}`} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ERROR ALERT */}
      {error && (
        <div role="alert" className="flex items-center gap-3 rounded-2xl bg-red-50 border border-red-200 p-4 text-sm text-red-800">
          <AlertCircle size={20} className="shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      {/* MAIN STEP CONTAINER */}
      <div className="bg-white border border-neutral-200/90 rounded-3xl p-6 md:p-10 shadow-sm min-h-[460px] flex flex-col justify-between">
        
        {/* ==================== STEP 1: SELECT BRANCH ==================== */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <span className="inline-block px-3 py-1 bg-neutral-100 text-neutral-600 text-[11px] font-bold rounded-full uppercase tracking-wider mb-2">Step 01/07</span>
              <h2 className="text-2xl font-black text-neutral-900 tracking-tight">1. SELECT BRANCH</h2>
              <p className="text-xs text-neutral-500 mt-1">เลือกสาขา TRUST LAB ที่สะดวกเข้ารับบริการ</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {branches.map(b => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => updateForm('branch_id', String(b.id))}
                  className={`p-6 rounded-2xl border-2 text-left transition-all space-y-3 ${
                    form.branch_id === String(b.id)
                      ? 'border-black bg-neutral-50 shadow-md'
                      : 'border-neutral-200 hover:border-neutral-400 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Building2 className={form.branch_id === String(b.id) ? 'text-black' : 'text-neutral-400'} size={24} />
                      <h3 className="font-bold text-base text-neutral-900">{b.name}</h3>
                    </div>
                    {form.branch_id === String(b.id) && <CheckCircle2 size={20} className="text-black" />}
                  </div>
                  {b.address && <p className="text-xs text-neutral-500 leading-relaxed">{b.address}</p>}
                  <div className="text-[11px] text-neutral-400 flex justify-between border-t pt-2">
                    <span>เปิดทำการ: {b.open_hours || '11:30 - 20:30 น.'}</span>
                    <span className="text-emerald-600 font-bold">เปิดบริการปกติ</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ==================== STEP 2: SELECT SERVICE PACKAGE (MATCHING IMAGE DESIGN) ==================== */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-black text-neutral-900 tracking-tight uppercase">2. SELECT SERVICE PACKAGE</h2>
              <h3 className="text-base font-bold text-neutral-900 mt-0.5">เลือกแพ็กเกจบริการ</h3>
              <p className="text-xs text-neutral-500 mt-1">
                เลือกประเภทบริการที่ต้องการก่อน ราคาสุดท้ายจะคำนวณตามแบรนด์ ประเภทสินค้า และระดับสมาชิกของคุณ
              </p>
            </div>

            <div className="space-y-4">
              {/* Option 1: ตรวจจากรูป (Photo Review Only ฿500) */}
              <label
                onClick={() => updateForm('service_package', 'photo_review')}
                className={`relative flex items-start gap-4 p-6 rounded-2xl border transition-all cursor-pointer ${
                  form.service_package === 'photo_review'
                    ? 'border-black bg-neutral-50/80 ring-1 ring-black shadow-sm'
                    : 'border-neutral-200 hover:border-neutral-300 bg-white'
                }`}
              >
                <input
                  type="radio"
                  name="service_pkg"
                  checked={form.service_package === 'photo_review'}
                  onChange={() => {}}
                  className="mt-1.5 h-5 w-5 text-black border-neutral-300 focus:ring-black cursor-pointer"
                />
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-800">
                  <SearchIcon size={22} />
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-base text-neutral-900">ตรวจจากรูป</h4>
                      <p className="text-xs font-medium text-neutral-500">Photo Review Only</p>
                    </div>
                    <div className="text-right">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400">STARTING FROM</span>
                      <span className="text-xl font-black text-neutral-950">฿500</span>
                    </div>
                  </div>
                  <p className="text-xs text-neutral-600 pt-1">ตรวจสอบเบื้องต้นจากรูปภาพที่คุณส่งมา</p>
                  
                  {/* Warning Box */}
                  <div className="mt-3 flex items-center gap-2 rounded-xl bg-neutral-100/90 p-3 text-xs text-neutral-700 font-medium">
                    <AlertCircle size={16} className="shrink-0 text-neutral-800" />
                    <span>ต้องสามารถถ่ายรูปตรวจได้ครบและชัดเจน และไม่สามารถออกใบรับรองได้ทุกกรณี</span>
                  </div>
                </div>
              </label>

              {/* Option 2: ตรวจสินค้าพร้อมใบรับรอง (15 วัน / 90 วัน เริ่มต้น ฿1,000) */}
              <div
                onClick={() => {
                  if (form.service_package !== 'cert_15d' && form.service_package !== 'cert_90d') {
                    updateForm('service_package', 'cert_15d');
                  }
                }}
                className={`relative flex flex-col gap-4 p-6 rounded-2xl border-2 transition-all cursor-pointer ${
                  form.service_package === 'cert_15d' || form.service_package === 'cert_90d'
                    ? 'border-black bg-white ring-1 ring-black shadow-sm'
                    : 'border-neutral-200 hover:border-neutral-300 bg-white'
                }`}
              >
                <div className="flex items-start gap-4">
                  <input
                    type="radio"
                    name="service_pkg"
                    checked={form.service_package === 'cert_15d' || form.service_package === 'cert_90d'}
                    onChange={() => {}}
                    className="mt-1.5 h-5 w-5 text-black border-neutral-300 focus:ring-black cursor-pointer"
                  />
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-800">
                    <ShieldCheck size={22} />
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-bold text-base text-neutral-900">ตรวจสินค้าพร้อมใบรับรอง</h4>
                        <span className="rounded-full bg-black px-2.5 py-0.5 text-[10px] font-bold text-white uppercase">แนะนำ</span>
                        <p className="w-full text-xs font-medium text-neutral-500 mt-0.5">Authentication + Certificate</p>
                      </div>
                      <div className="text-right">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400">STARTING FROM</span>
                        <span className="text-xl font-black text-neutral-950">฿1,000</span>
                      </div>
                    </div>
                    <p className="text-xs text-neutral-600 pt-1">
                      ตรวจสอบชิ้นงานตัวจริงโดยผู้เชี่ยวชาญ 100+ จุดตรวจ พร้อมออก TRUST LAB Certificate ยืนยันผลออนไลน์
                    </p>

                    {/* Validity Sub-selector */}
                    <div className="pt-3 border-t border-neutral-100 mt-3 space-y-2">
                      <label className="text-[10px] font-black text-neutral-400 uppercase tracking-wider block">
                        เลือกระยะเวลาความคุ้มครองใบรับรอง:
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            updateForm('service_package', 'cert_15d');
                          }}
                          className={`p-3 rounded-xl border text-left flex justify-between items-center transition-all ${
                            form.service_package === 'cert_15d'
                              ? 'border-black bg-neutral-50 ring-2 ring-black font-bold shadow-sm'
                              : 'border-neutral-200 hover:border-neutral-300 bg-white'
                          }`}
                        >
                          <div>
                            <p className="text-xs font-bold text-neutral-900">ใบรับรอง 15 วัน</p>
                            <p className="text-[10px] text-neutral-500 font-light">อายุ 15 วัน นับจากวันออกใบรับรอง</p>
                          </div>
                          <span className="text-sm font-black text-neutral-950">฿1,000</span>
                        </button>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            updateForm('service_package', 'cert_90d');
                          }}
                          className={`p-3 rounded-xl border text-left flex justify-between items-center transition-all ${
                            form.service_package === 'cert_90d'
                              ? 'border-black bg-amber-50/50 ring-2 ring-black font-bold shadow-sm'
                              : 'border-neutral-200 hover:border-neutral-300 bg-white'
                          }`}
                        >
                          <div>
                            <div className="flex items-center gap-1.5">
                              <p className="text-xs font-bold text-neutral-900">ใบรับรอง 90 วัน</p>
                              <span className="px-1.5 py-0.2 bg-black text-white text-[8px] font-black rounded-full uppercase">ยอดนิยม</span>
                            </div>
                            <p className="text-[10px] text-neutral-500 font-light">อายุ 90 วัน นับจากวันออกใบรับรอง</p>
                          </div>
                          <span className="text-sm font-black text-neutral-950">฿3,000</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Option 3: สิทธิพิเศษสำหรับ พาร์ทเนอร์และร้านค้า */}
              <div
                className="relative flex items-start gap-4 p-6 rounded-2xl border border-neutral-200 hover:border-neutral-300 bg-neutral-50/40 transition-all"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-800">
                  <Building2 size={22} />
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-base text-neutral-900">สิทธิพิเศษสำหรับ พาร์ทเนอร์และร้านค้า</h4>
                      <p className="text-xs font-medium text-neutral-500">Enterprise & Partnership</p>
                    </div>
                    <div className="text-right">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400">PARTNER RATE</span>
                      <span className="text-sm font-black text-neutral-950">ติดต่อสอบถาม</span>
                    </div>
                  </div>
                  <p className="text-xs text-neutral-600 pt-1">
                    สิทธิพิเศษสำหรับร้านค้าแบรนด์เนม ร้านรับซื้อ ฝากขาย อัตราค่าบริการพิเศษแบบหักเครดิตสะสมในบัญชี พร้อมช่องทาง Fast Track ด่วนพิเศษ
                  </p>

                  <div className="mt-4 pt-3 border-t border-neutral-200/60 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-neutral-500 font-medium">
                      ต้องการสมัครโครงการพาร์ทเนอร์ หรือส่งตรวจด้วยบัญชีร้านค้า
                    </span>
                    <Link
                      href="/partner"
                      target="_blank"
                      className="px-4 py-2 bg-black hover:bg-neutral-800 text-white text-xs font-bold rounded-xl transition-all shadow-sm"
                    >
                      ดูรายละเอียดและสมัครพาร์ทเนอร์ ↗
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Info Note */}
            <div className="flex items-center gap-3 rounded-2xl bg-amber-50/60 border border-amber-200/80 p-4 text-xs text-neutral-800 font-medium">
              <Info size={18} className="shrink-0 text-black" />
              <span>แสดงราคาเริ่มต้นเท่านั้น ราคาสุดท้ายขึ้นอยู่กับแบรนด์ ประเภทสินค้า และระดับสมาชิกของคุณ</span>
            </div>
          </div>
        )}

        {/* ==================== STEP 3: CONTACT INFORMATION ==================== */}
        {step === 3 && (
          <div className="space-y-6">
            <div>
              <span className="inline-block px-3 py-1 bg-neutral-100 text-neutral-600 text-[11px] font-bold rounded-full uppercase tracking-wider mb-2">Step 03/07</span>
              <h2 className="text-2xl font-black text-neutral-900 tracking-tight">3. CONTACT INFORMATION</h2>
              <p className="text-xs text-neutral-500 mt-1">ระบุข้อมูลติดต่อของผู้ทำรายการ หรือ ค้นหาบัญชีสมาชิกเดิม</p>
            </div>

            <div className="space-y-6">
              {/* Customer Type Switcher */}
              <div className="flex rounded-xl bg-neutral-100 p-1">
                <button
                  type="button"
                  onClick={() => {
                    updateForm('customer_type', 'new');
                    setForm(prev => ({ ...prev, customer_id: '', member_badge: '' }));
                    setMemberResult(null);
                  }}
                  className={`flex-1 rounded-lg py-2.5 text-xs font-bold transition-all ${
                    form.customer_type === 'new' ? 'bg-white text-black shadow-sm' : 'text-neutral-500 hover:text-black'
                  }`}
                >
                  ลูกค้าใหม่ (New Customer)
                </button>
                <button
                  type="button"
                  onClick={() => updateForm('customer_type', 'member')}
                  className={`flex-1 rounded-lg py-2.5 text-xs font-bold transition-all ${
                    form.customer_type === 'member' ? 'bg-white text-black shadow-sm' : 'text-neutral-500 hover:text-black'
                  }`}
                >
                  ลูกค้าเก่า / สมาชิก (Member Search)
                </button>
              </div>

              {/* Member Search Box */}
              {form.customer_type === 'member' && (
                <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-5 space-y-3">
                  <h4 className="text-xs font-bold text-neutral-700 uppercase">ค้นหาบัญชีสมาชิกด้วยเบอร์โทรศัพท์</h4>
                  <div className="flex gap-2">
                    <input
                      type="tel"
                      placeholder="ระบุเบอร์โทรศัพท์สมาชิก (เช่น 0812345678)"
                      value={searchPhone}
                      onChange={e => setSearchPhone(e.target.value)}
                      className="flex-1 rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                    />
                    <button
                      type="button"
                      disabled={searchingMember}
                      onClick={handleMemberSearch}
                      className="rounded-xl bg-black px-5 py-3 text-xs font-bold text-white hover:bg-neutral-800 disabled:opacity-50"
                    >
                      {searchingMember ? 'ค้นหา...' : 'ค้นหา'}
                    </button>
                  </div>

                  {memberResult && (
                    <div className="flex items-center justify-between rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-emerald-950">
                      <div>
                        <p className="font-bold text-sm">{memberResult.full_name}</p>
                        <p className="text-xs text-emerald-700">เบอร์: {memberResult.phone_number} • อีเมล: {memberResult.email || '—'}</p>
                      </div>
                      <span className="rounded-full bg-emerald-600 px-3 py-1 text-[10px] font-bold uppercase text-white">
                        {memberResult.membership_level || 'Member'}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Contact Form Inputs */}
              <div className="grid gap-4 md:grid-cols-2">
                <label className="block space-y-1 text-xs font-semibold text-neutral-700">
                  <span>ชื่อ-นามสกุลผู้ติดต่อ *</span>
                  <input
                    type="text"
                    placeholder="กรอกชื่อ-นามสกุล"
                    value={form.customerName}
                    onChange={e => updateForm('customerName', e.target.value)}
                    className="w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </label>
                <label className="block space-y-1 text-xs font-semibold text-neutral-700">
                  <span>เบอร์โทรศัพท์ *</span>
                  <input
                    type="tel"
                    placeholder="เบอร์โทรศัพท์ 10 หลัก"
                    value={form.phone}
                    onChange={e => updateForm('phone', e.target.value)}
                    className="w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </label>
                <label className="block space-y-1 text-xs font-semibold text-neutral-700 md:col-span-2">
                  <span>อีเมล (รับแจ้งเตือนผลตรวจ)</span>
                  <input
                    type="email"
                    placeholder="name@example.com"
                    value={form.email}
                    onChange={e => updateForm('email', e.target.value)}
                    className="w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </label>
                <label className="block space-y-1 text-xs font-semibold text-neutral-700 md:col-span-2">
                  <span>เลขที่ใบกำกับภาษี <span className="font-normal text-neutral-400">(กรณีต้องการ)</span></span>
                  <input
                    type="text"
                    placeholder="เช่น 0105569150000"
                    value={form.tax_invoice_no}
                    onChange={e => updateForm('tax_invoice_no', e.target.value)}
                    className="w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </label>
              </div>

              {form.service_package !== 'photo_review' && <div className="space-y-3 border-t pt-6">
                <h3 className="text-base font-extrabold text-neutral-900">วิธีรับสินค้าคืน</h3>
                <div className="flex flex-wrap gap-5 text-sm">
                  <label className="flex items-center gap-2"><input type="radio" name="returnDelivery" checked={form.delivery_method === 'self_pickup'} onChange={() => updateForm('delivery_method', 'self_pickup')} />รับด้วยตนเองที่สาขา</label>
                  <label className="flex items-center gap-2"><input type="radio" name="returnDelivery" checked={form.delivery_method === 'shipping'} onChange={() => updateForm('delivery_method', 'shipping')} />จัดส่งสินค้าคืน</label>
                </div>
                {form.delivery_method === 'shipping' && <p className="text-xs text-neutral-500">กรอกข้อมูลผู้รับและที่อยู่ให้ครบ พร้อมรหัสไปรษณีย์ 5 หลัก เพื่อไปขั้นตอนถัดไป</p>}
              </div>}
              {/* Return Shipping Address Section */}
              {form.service_package !== 'photo_review' && form.delivery_method === 'shipping' && (
              <div className="pt-6 border-t border-neutral-200/80 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-100 border border-neutral-200/60 text-neutral-800 shrink-0">
                    <Package className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-neutral-900">ที่อยู่ในการส่งสินค้ากลับ</h3>
                    <p className="text-xs text-neutral-500">กรุณาระบุที่อยู่สำหรับจัดส่งสินค้าคืนหลังจากตรวจสอบเสร็จสิ้น</p>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <label className="block space-y-1 text-xs font-semibold text-neutral-700">
                    <span>ชื่อผู้รับ *</span>
                    <input
                      type="text"
                      placeholder="กรอกชื่อ-นามสกุลผู้รับ"
                      value={form.return_address_name}
                      onChange={e => {
                        updateForm('return_address_name', e.target.value);
                        updateForm('delivery_method', 'shipping');
                      }}
                      className="w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                    />
                  </label>
                  <label className="block space-y-1 text-xs font-semibold text-neutral-700">
                    <span>เบอร์โทรศัพท์ผู้รับ *</span>
                    <input
                      type="tel"
                      placeholder="เบอร์โทรศัพท์ 10 หลัก"
                      value={form.return_phone}
                      onChange={e => {
                        updateForm('return_phone', e.target.value);
                        updateForm('delivery_method', 'shipping');
                      }}
                      className="w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                    />
                  </label>
                  <label className="block space-y-1 text-xs font-semibold text-neutral-700 md:col-span-2">
                    <span>ที่อยู่ *</span>
                    <input
                      type="text"
                      placeholder="บ้านเลขที่ อาคาร ชั้น หมู่บ้าน ซอย ถนน"
                      value={form.return_address_detail}
                      onChange={e => {
                        updateForm('return_address_detail', e.target.value);
                        updateForm('delivery_method', 'shipping');
                      }}
                      className="w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                    />
                  </label>
                </div>

                {/* Province, District, Subdistrict */}
                <div className="grid gap-4 grid-cols-1 md:grid-cols-3">
                  <label className="block space-y-1 text-xs font-semibold text-neutral-700">
                    <span>จังหวัด *</span>
                    <select
                      value={form.return_province}
                      onChange={e => {
                        updateForm('return_province', e.target.value);
                        updateForm('delivery_method', 'shipping');
                      }}
                      className="w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black bg-white"
                    >
                      <option value="">เลือกจังหวัด</option>
                      {THAI_PROVINCES.map(p => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </label>
                  <label className="block space-y-1 text-xs font-semibold text-neutral-700">
                    <span>อำเภอ / เขต *</span>
                    <input
                      type="text"
                      placeholder="เลือกอำเภอ / เขต"
                      value={form.return_district}
                      onChange={e => {
                        updateForm('return_district', e.target.value);
                        updateForm('delivery_method', 'shipping');
                      }}
                      className="w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                    />
                  </label>
                  <label className="block space-y-1 text-xs font-semibold text-neutral-700">
                    <span>ตำบล / แขวง *</span>
                    <input
                      type="text"
                      placeholder="เลือกตำบล / แขวง"
                      value={form.return_subdistrict}
                      onChange={e => {
                        updateForm('return_subdistrict', e.target.value);
                        updateForm('delivery_method', 'shipping');
                      }}
                      className="w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                    />
                  </label>
                </div>

                {/* Postal Code & Shipping Notice Box */}
                <div className="grid gap-4 grid-cols-1 md:grid-cols-3 items-center">
                  <label className="block space-y-1 text-xs font-semibold text-neutral-700 md:col-span-1">
                    <span>รหัสไปรษณีย์ *</span>
                    <input
                      type="text"
                      placeholder="รหัสไปรษณีย์ 5 หลัก"
                      value={form.return_postal_code}
                      onChange={e => {
                        updateForm('return_postal_code', e.target.value);
                        updateForm('delivery_method', 'shipping');
                      }}
                      className="w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                    />
                  </label>
                  <div className="flex items-center gap-3 rounded-2xl bg-amber-50 border border-amber-200/80 p-4 text-amber-950 md:col-span-2 shadow-xs">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-500 text-white font-bold text-xs shadow-xs">
                      !
                    </div>
                    <div className="text-xs space-y-0.5">
                      <p className="font-bold text-amber-950 text-xs md:text-sm">
                        หมายเหตุ : ราคาค่าบริการตรวจสอบ <span className="underline decoration-amber-400 font-extrabold">ไม่รวมค่าจัดส่งสินค้ากลับ</span>
                      </p>
                      <p className="text-amber-800/90 text-[11px] md:text-xs">
                        โดยลูกค้าจะเป็นผู้รับผิดชอบค่าจัดส่งสินค้าคืนในภายหลัง
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== STEP 4: PRODUCT DETAILS & PRICING CALCULATION ==================== */}
        {step === 4 && (
          <div className="space-y-6">
            <div>
              <span className="inline-block px-3 py-1 bg-neutral-100 text-neutral-600 text-[11px] font-bold rounded-full uppercase tracking-wider mb-2">Step 04/07</span>
              <h2 className="text-2xl font-black text-neutral-900 tracking-tight">4. PRODUCT DETAILS</h2>
              <p className="text-xs text-neutral-500 mt-1">
                กรอกข้อมูลรายละเอียดสินค้า (ระบบจะนำข้อมูลแบรนด์ ประเภทสินค้า และแพ็กเกจไปคำนวณราคาจริงในขั้นตอนชำระเงิน)
              </p>
            </div>

            <div className="space-y-4">
              <div className="grid gap-4 md:grid-cols-3">
                <label className="block space-y-1 text-xs font-semibold text-neutral-700">
                  <span>ประเภทสินค้า *</span>
                  <select
                    value={form.category}
                    onChange={e => updateForm('category', e.target.value)}
                    className="w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                  >
                    <option value="Bag">กระเป๋า (Bag)</option>
                    <option value="Watch">นาฬิกา (Watch)</option>
                    <option value="Clothes">เสื้อผ้า (Clothes)</option>
                    <option value="Shoes">รองเท้า (Shoes)</option>
                    <option value="Accessories">เครื่องประดับ (Accessories)</option>
                  </select>
                </label>

                <label className="block space-y-1 text-xs font-semibold text-neutral-700">
                  <span>แบรนด์ (Brand) *</span>
                  <select
                    value={form.brand}
                    onChange={e => updateForm('brand', e.target.value)}
                    className="w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black bg-white cursor-pointer"
                  >
                    <option value="">-- เลือกแบรนด์ ({form.category}) --</option>
                    {(CATEGORY_BRANDS[form.category] || []).map(b => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                    <option value="other">-- แบรนด์อื่นๆ (ระบุระบุในหมายเหตุ) --</option>
                  </select>
                </label>

                <label className="block space-y-1 text-xs font-semibold text-neutral-700">
                  <span>รุ่น (Model)</span>
                  <input
                    type="text"
                    placeholder="เช่น Birkin 30, Submariner"
                    value={form.model}
                    onChange={e => updateForm('model', e.target.value)}
                    className="w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </label>
              </div>

              {/* Quick Brand Chips */}
              <div className="space-y-1.5 pt-1">
                <span className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider">แบรนด์ยอดนิยมในหมวด {form.category}:</span>
                <div className="flex flex-wrap gap-1.5">
                  {(CATEGORY_BRANDS[form.category] || []).slice(0, 10).map(b => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => updateForm('brand', b)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all ${
                        form.brand.toLowerCase() === b.toLowerCase()
                          ? 'bg-black text-white border-black'
                          : 'bg-neutral-50 text-neutral-700 border-neutral-200 hover:border-neutral-400'
                      }`}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </div>

              <label className="block space-y-1 text-xs font-semibold text-neutral-700">
                <span>หมายเหตุเพิ่มเติม</span>
                <textarea
                  rows={3}
                  value={form.note}
                  onChange={e => updateForm('note', e.target.value)}
                  placeholder="เช่น ต้องการเน้นตรวจฮาร์ดแวร์ / สภาพใช้งานหนัก / อุปกรณ์ไม่ครบ"
                  className="w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                />
              </label>
            </div>
          </div>
        )}

        {/* ==================== STEP 5: UPLOAD PHOTOS (UP TO 20 PHOTOS) ==================== */}
        {step === 5 && (
          <div className="space-y-6">
            <div>
              <span className="inline-block px-3 py-1 bg-neutral-100 text-neutral-600 text-[11px] font-bold rounded-full uppercase tracking-wider mb-2">Step 05/07</span>
              <h2 className="text-2xl font-black text-neutral-900 tracking-tight">5. UPLOAD PHOTOS</h2>
              <p className="text-xs text-neutral-500 mt-1">
                อัปโหลดรูปภาพสินค้าจริงมุมต่างๆ (สามารถแนบรูปภาพได้สูงสุด 20 รูป)
              </p>
            </div>

            <div className="space-y-4">
              <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-neutral-300 bg-neutral-50 p-8 text-center cursor-pointer hover:border-black transition-colors">
                <Upload size={36} className="text-neutral-400 mb-2" />
                <span className="text-sm font-bold text-neutral-800">กดเพื่อเลือกรูปภาพ หรือ ลากไฟล์มาวาง</span>
                <span className="text-xs text-neutral-400 mt-1">รองรับ JPG, PNG, WebP ขนาดไม่เกิน 8MB ต่อรูป (สูงสุด 20 รูป)</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  className="hidden"
                  onChange={e => {
                    const files = Array.from(e.target.files || []);
                    e.target.value = '';
                    if (photos.length + files.length > 20) {
                      setError('สามารถแนบรูปภาพได้สูงสุด 20 ภาพ');
                      return;
                    }
                    Promise.all(files.map(readPhoto))
                      .then(newPhotos => setPhotos(prev => [...prev, ...newPhotos]))
                      .catch(err => setError(err.message));
                  }}
                />
              </label>

              {photos.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-neutral-500 mb-2">รูปภาพที่แนบแล้ว ({photos.length}/20)</h4>
                  <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-3">
                    {photos.map((p, idx) => (
                      <div key={idx} className="relative group h-20 rounded-xl overflow-hidden border border-neutral-200">
                        <Image unoptimized src={p} alt={`รูปสินค้า ${idx + 1}`} fill className="object-cover" />
                        <button
                          type="button"
                          onClick={() => setPhotos(prev => prev.filter((_, i) => i !== idx))}
                          className="absolute inset-0 bg-black/60 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== STEP 6: DATE & TIME SLOTS ==================== */}
        {step === 6 && (
          <div className="space-y-6">
            <div>
              <span className="inline-block px-3 py-1 bg-neutral-100 text-neutral-600 text-[11px] font-bold rounded-full uppercase tracking-wider mb-2">Step 06/07</span>
              <h2 className="text-2xl font-black text-neutral-900 tracking-tight">6. SELECT DATE & TIME</h2>
              <p className="text-xs text-neutral-500 mt-1">เลือกวันที่และช่วงเวลานัดหมายเข้าใช้บริการ</p>
            </div>

            <div className="space-y-6">
              <label className="block space-y-1 text-xs font-semibold text-neutral-700">
                <span>เลือกวันที่นัดหมาย *</span>
                <input
                  type="date"
                  min={new Date().toISOString().split('T')[0]}
                  value={form.date}
                  onChange={e => updateForm('date', e.target.value)}
                  className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                />
              </label>

              <div className="space-y-2">
                <span className="block text-xs font-bold text-neutral-700 uppercase">เลือกช่วงเวลา (Time Slots)</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {TIME_SLOTS.map(t => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => updateForm('timeSlot', t)}
                      className={`py-3.5 px-3 rounded-xl border text-xs font-bold transition-all ${
                        form.timeSlot === t
                          ? 'bg-black text-white border-black shadow'
                          : 'bg-white text-neutral-800 border-neutral-200 hover:border-black'
                      }`}
                    >
                      {t} น.
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== STEP 7: SUMMARY & PAYMENT ==================== */}
        {step === 7 && (
          <div className="space-y-6">
            <div>
              <span className="inline-block px-3 py-1 bg-neutral-100 text-neutral-600 text-[11px] font-bold rounded-full uppercase tracking-wider mb-2">Step 07/07</span>
              <h2 className="text-2xl font-black text-neutral-900 tracking-tight">7. SUMMARY & PAYMENT</h2>
              <p className="text-xs text-neutral-500 mt-1">สรุปยอดชำระสุทธิ เลือกช่องทางชำระเงิน และยืนยันการทำรายการจอง</p>
            </div>

            {/* PROMO CODE INPUT BOX */}
            <div className="rounded-2xl border border-neutral-200 bg-white p-4 space-y-2 shadow-sm">
              <label className="block text-xs font-bold text-neutral-800 uppercase tracking-wider">
                โค้ดส่วนลด / Promo Code (Voucher)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="กรอกโค้ดส่วนลด (เช่น PROMO1000)"
                  value={form.promo_code}
                  onChange={e => updateForm('promo_code', e.target.value.toUpperCase())}
                  className="flex-1 rounded-xl border border-neutral-300 bg-neutral-50 px-4 py-2.5 text-sm font-mono font-bold uppercase focus:outline-none focus:ring-2 focus:ring-black"
                />
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleCalculateQuote}
                  className="rounded-xl bg-neutral-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-black transition-all disabled:opacity-50"
                >
                  {busy ? 'คำนวณ...' : 'ใช้งาน'}
                </button>
              </div>
              {quote?.promo_code && parseFloat(quote.promo_discount_amount || '0') > 0 && (
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-2 rounded-lg border border-emerald-200">
                  <CheckCircle2 size={16} />
                  <span>ใช้โค้ดส่วนลด {quote.promo_code} สำเร็จ! ประหยัด {quote.promo_discount_amount} บาท</span>
                </div>
              )}
            </div>

            {/* QUOTE SUMMARY BOX */}
            {quote ? (
              <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-6 space-y-3 text-sm">
                <div className="flex justify-between border-b pb-2 text-xs text-neutral-500">
                  <span>แพ็กเกจบริการ</span>
                  <span className="font-semibold text-neutral-900">
                    {form.service_package === 'cert_90d' ? 'ตรวจสินค้าพร้อมใบรับรอง (90 วัน)' : form.service_package === 'cert_15d' ? 'ตรวจสินค้าพร้อมใบรับรอง (15 วัน)' : 'ตรวจจากรูป (Photo Review)'}
                  </span>
                </div>
                {quote.service_amount_before_discount && parseFloat(quote.service_amount_before_discount) > parseFloat(quote.service_amount) && (
                  <div className="flex justify-between text-xs text-neutral-400 line-through">
                    <span>ราคาปกติ</span>
                    <span>{quote.service_amount_before_discount} บาท</span>
                  </div>
                )}
                {quote.promo_discount_amount && parseFloat(quote.promo_discount_amount) > 0 && (
                  <div className="flex justify-between text-xs text-emerald-700 font-semibold">
                    <span>ส่วนลดโปรโมชัน ({quote.promo_code})</span>
                    <span>-{quote.promo_discount_amount} บาท</span>
                  </div>
                )}
                <div className="flex justify-between text-xs">
                  <span className="text-neutral-600">ค่าบริการสุทธิ {quote.prices_include_vat ? '(รวม VAT 7%)' : ''}</span>
                  <span className="font-semibold">{quote.service_amount} บาท</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-neutral-600">ค่าจัดส่งคืน</span>
                  <span className="font-semibold">{quote.shipping_fee} บาท</span>
                </div>
                {!quote.prices_include_vat && (
                  <div className="flex justify-between text-xs text-neutral-500">
                    <span>VAT 7%</span>
                    <span>{quote.vat_amount} บาท</span>
                  </div>
                )}
                <div className="flex justify-between border-t pt-3 text-xl font-black text-neutral-950">
                  <span>ยอดชำระสุทธิ</span>
                  <span className="text-emerald-700">{quote.total} บาท</span>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 text-center space-y-3">
                <p className="text-xs font-semibold text-amber-900">
                  {busy ? 'กำลังคำนวณสรุปยอดชำระเงิน...' : 'ยังไม่ได้คำนวณยอดชำระเงิน (อาจเกิดจากข้อผิดพลาดก่อนหน้า)'}
                </p>
                <button
                  type="button"
                  onClick={handleCalculateQuote}
                  disabled={busy}
                  className="px-4 py-2 bg-neutral-900 text-white text-xs font-bold rounded-xl hover:bg-black transition-all disabled:opacity-50"
                >
                  {busy ? 'กำลังคำนวณ...' : 'กดคำนวณยอดชำระเงินอีกครั้ง'}
                </button>
              </div>
            )}

            {/* PAYMENT METHOD */}
            <div className="space-y-3">
              <label className="block text-xs font-bold text-neutral-700 uppercase">ช่องทางชำระเงิน</label>
              <select
                value={paymentMethod}
                onChange={e => { setPaymentMethod(e.target.value); setSlipImg(''); }}
                className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-black"
              >
                <option value="shop">ชำระเงินที่สาขา (Pay at Store)</option>
                <option value="transfer">โอนเงินผ่านบัญชีธนาคาร (ธ.กสิกรไทย) และแนบสลิป</option>
                <option value="promptpay">สแกน QR Code PromptPay (โอนเงินและแนบสลิป)</option>
                <option value="wallet">ตัดเครดิตสะสมสมาชิก (ต้องเข้าสู่ระบบ)</option>
              </select>
            </div>

            {['promptpay', 'transfer'].includes(paymentMethod) && (
              <div className="space-y-5 border-t pt-5">
                <div className="rounded-2xl border border-neutral-200 bg-neutral-900 text-white p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">โอนเงินผ่านธนาคาร / PromptPay</span>
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-semibold px-2 py-0.5 rounded">รอผู้ดูแลตรวจสอบสลิป</span>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2 items-center">
                    {/* BANK DETAILS */}
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center gap-3 bg-neutral-800/60 p-3 rounded-xl border border-neutral-700">
                        <div className="h-10 w-10 relative shrink-0 rounded-lg overflow-hidden bg-white p-0.5">
                          <Image
                            src="/TheDaily-K-Logo-new-K-PLUS-927x1024.webp"
                            alt="KBank Logo"
                            width={40}
                            height={40}
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div>
                          <span className="font-bold text-sm text-white block">ธนาคารกสิกรไทย (KBANK)</span>
                          <span className="text-neutral-400 text-[11px] block">บจก.เซอร์ติฟิเคชั่น แอนด์ อินสเปคชั่น(ไทยแลนด์)</span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center bg-neutral-800/80 p-3 rounded-xl border border-neutral-700">
                        <div>
                          <span className="text-neutral-400 block text-[10px]">เลขที่บัญชี (ACCOUNT NUMBER)</span>
                          <span className="font-mono text-base font-extrabold text-emerald-400">238-344-8460</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText('238-344-8460').catch(() => setError('คัดลอกเลขบัญชีไม่สำเร็จ'));
                          }}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold rounded-lg transition-all"
                        >
                          คัดลอกเลขบัญชี
                        </button>
                      </div>
                      <p className="text-[11px] text-neutral-400">
                        * โอนเข้าบัญชีบริษัทข้างต้น หรือสแกน QR Code แล้วแนบสลิปด้านล่างเพื่อยืนยันการจอง
                      </p>
                    </div>

                    {/* QR CODE DISPLAY */}
                    {paymentMethod === 'promptpay' && (qrCodeImg ? (
                      <div className="text-center space-y-2 bg-white p-3 rounded-xl text-neutral-900">
                        <Image unoptimized src={qrCodeImg} alt="QR Code PromptPay" width={180} height={180} className="mx-auto rounded-lg" />
                        <span className="block text-[10px] font-bold text-neutral-500 uppercase tracking-wider">สแกนจ่ายผ่าน Mobile Banking</span>
                      </div>
                    ) : (
                      <div className="text-center p-6 bg-neutral-800 rounded-xl text-xs text-neutral-400">
                        กำลังสร้าง QR Code Payment...
                      </div>
                    ))}
                  </div>
                </div>

                {/* SLIP UPLOAD BOX WITH PREVIEW & EASYSLIP STATUS */}
                <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-neutral-900 uppercase">หลักฐานการโอนเงิน (อัปโหลดสลิป) *</span>
                    <span className="text-[11px] text-neutral-500">รองรับไฟล์ JPG, PNG, WEBP</span>
                  </div>

                  {slipImg ? (
                    <div className="flex items-center gap-4 bg-white p-3 rounded-xl border border-emerald-200">
                      <Image unoptimized src={slipImg} alt="สลิปโอนเงิน" width={60} height={80} className="h-16 w-12 object-cover rounded-lg border" />
                      <div className="flex-1 space-y-1">
                        <span className="inline-block text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                          แนบสลิปแล้ว — ยังไม่ยืนยันการรับเงิน
                        </span>
                        <p className="text-xs text-neutral-600 font-medium">สลิปพร้อมสำหรับการยืนยันการจองคิว</p>
                      </div>
                      <label className="cursor-pointer text-xs font-bold text-neutral-700 underline hover:text-black">
                        เปลี่ยนรูป
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={e => {
                            const f = e.target.files?.[0];
                            if (f) readPhoto(f).then(setSlipImg).catch(err => setError(err.message));
                          }}
                        />
                      </label>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-neutral-300 rounded-xl cursor-pointer hover:border-black hover:bg-white transition-all text-center space-y-2">
                      <Upload className="h-6 w-6" />
                      <span className="text-xs font-bold text-neutral-800">คลิกที่นี่เพื่อแนบสลิปการโอนเงิน</span>
                      <span className="text-[11px] text-neutral-500">ผู้ดูแลจะตรวจสอบยอดและหลักฐานก่อนยืนยันการรับเงิน</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={e => {
                          const f = e.target.files?.[0];
                          if (f) readPhoto(f).then(setSlipImg).catch(err => setError(err.message));
                        }}
                      />
                    </label>
                  )}
                </div>
              </div>
            )}

            {/* TERMS CHECKBOX */}
            <label className="flex items-start gap-3 cursor-pointer pt-2">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={e => setAcceptedTerms(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-neutral-300 text-black focus:ring-black"
              />
              <span className="text-xs text-neutral-600 leading-relaxed">
                ข้าพเจ้ายอมรับ <Link href="/terms" className="underline font-bold text-black" target="_blank">เงื่อนไขและข้อตกลงการให้บริการ</Link> ของ TRUST LAB THAILAND ในการนำสินค้าเข้าตรวจเช็คความแท้
              </span>
            </label>
          </div>
        )}

        {/* ==================== BOTTOM NAVIGATION BUTTONS (MATCHING DESIGN) ==================== */}
        <div className="flex items-center justify-between border-t pt-6 mt-8">
          {step > 1 ? (
            <button
              type="button"
              onClick={prevStep}
              className="rounded-xl border border-neutral-300 bg-white px-6 py-3.5 text-xs font-bold text-neutral-900 hover:bg-neutral-100 transition-all uppercase tracking-wider"
            >
              &lt; ย้อนกลับ (BACK)
            </button>
          ) : <div />}

          {step < 7 ? (
            <button
              type="button"
              disabled={!isStepValid(step)}
              onClick={nextStep}
              className="rounded-xl bg-black px-8 py-3.5 text-xs font-bold text-white hover:bg-neutral-800 disabled:opacity-40 transition-all uppercase tracking-wider ml-auto shadow-md"
            >
              ขั้นตอนต่อไป (NEXT) &gt;
            </button>
          ) : (
            <button
              type="button"
              disabled={busy || !isStepValid(7)}
              onClick={handleSubmitBooking}
              className="rounded-xl bg-black px-10 py-3.5 text-xs font-bold text-white hover:bg-neutral-800 disabled:opacity-40 transition-all uppercase tracking-wider ml-auto shadow-md"
            >
              {busy ? 'กำลังบันทึก...' : 'ยืนยันการจองคิว ➔'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
