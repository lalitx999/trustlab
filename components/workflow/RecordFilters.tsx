'use client';
import { useState } from 'react';

type Row = { [key: string]: unknown };
function day(value: unknown) {
  if (!value) return '';
  const text = String(value);
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text;
  const date = new Date(text);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
}
export function useRecordFilters(dateField: string) {
  const [search, setSearch] = useState('');
  const [brand, setBrand] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const matches = (row: Row) => {
    const query = search.trim().toLocaleLowerCase();
    const text = ['job_id', 'booking_id', 'certificate_id', 'cert_id', 'customer_name', 'brand_name', 'brand'].map(k => String(row[k] ?? '')).join(' ').toLocaleLowerCase();
    const date = day(row[dateField]);
    return (!query || text.includes(query)) && (!brand.trim() || String(row.brand_name || row.brand || '').toLocaleLowerCase().includes(brand.trim().toLocaleLowerCase())) && (!from || (!!date && date >= from)) && (!to || (!!date && date <= to));
  };
  return { search, setSearch, brand, setBrand, from, setFrom, to, setTo, matches };
}
export function RecordFilters({ filters: f, dateLabel, count, total, unit = 'รายการ' }: { filters: ReturnType<typeof useRecordFilters>; dateLabel: string; count: number; total: number; unit?: string }) {
  const input = 'mt-1 w-full rounded-lg border px-3 py-2 text-sm';
  return <section className="space-y-3 rounded-xl border bg-white p-4">
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
      <label className="text-xs">ค้นหาชื่อลูกค้า / เลข Job, Booking, Certificate<input className={input} value={f.search} onChange={e => f.setSearch(e.target.value)} placeholder="ชื่อหรือเลขรายการ" /></label>
      <label className="text-xs">แบรนด์<input className={input} value={f.brand} onChange={e => f.setBrand(e.target.value)} placeholder="ชื่อแบรนด์" /></label>
      <label className="text-xs">{dateLabel} ตั้งแต่<input type="date" className={input} value={f.from} max={f.to || undefined} onChange={e => f.setFrom(e.target.value)} /></label>
      <label className="text-xs">ถึงวันที่<input type="date" className={input} value={f.to} min={f.from || undefined} onChange={e => f.setTo(e.target.value)} /></label>
    </div>
    <div className="flex items-center justify-between text-sm"><span>พบ {count.toLocaleString('th-TH')} {unit} จากทั้งหมด {total.toLocaleString('th-TH')} {unit}</span><button type="button" className="underline" onClick={() => { f.setSearch(''); f.setBrand(''); f.setFrom(''); f.setTo(''); }}>ล้างการค้นหา</button></div>
    {f.from && f.to && f.from > f.to && <p role="alert" className="text-sm text-red-700">วันที่เริ่มต้นต้องไม่เกินวันที่สิ้นสุด</p>}
  </section>;
}
