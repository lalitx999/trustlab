'use client';
import { UserRound } from 'lucide-react';
type Contact = { customer_name?: string; customer_phone?: string; customer_email?: string; customer_line?: string };
export default function CustomerContact({ customer }: { customer: Contact }) {
  return <details className="text-sm font-normal"><summary className="cursor-pointer font-medium"><UserRound size={14} className="mr-1 inline" />{customer.customer_name || 'ข้อมูลลูกค้า'} · ดูข้อมูลติดต่อ</summary><dl className="mt-2 space-y-2 rounded-lg border bg-white p-3">
    <div><dt className="text-xs text-neutral-500">ชื่อ</dt><dd>{customer.customer_name || 'ไม่ได้ระบุ'}</dd></div>
    <div><dt className="text-xs text-neutral-500">โทรศัพท์</dt><dd>{customer.customer_phone ? <a className="underline" href={`tel:${customer.customer_phone.replace(/[^+\d]/g, '')}`}>{customer.customer_phone}</a> : 'ไม่ได้ระบุ'}</dd></div>
    <div><dt className="text-xs text-neutral-500">อีเมล</dt><dd>{customer.customer_email ? <a className="break-all underline" href={`mailto:${customer.customer_email}`}>{customer.customer_email}</a> : 'ไม่ได้ระบุ'}</dd></div>
    <div><dt className="text-xs text-neutral-500">LINE ID</dt><dd className="break-all">{customer.customer_line || 'ไม่ได้ระบุ'}</dd></div>
  </dl></details>;
}
