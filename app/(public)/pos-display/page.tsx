'use client';
import { useEffect, useState } from 'react';
import Image from 'next/image';
type Display = { version: number; customerName: string; brand: string; model: string; serviceName: string; qr: string; paymentStatus: string; quote: { total: string; subtotal: string; vat_amount: string; shipping_fee: string } };
export default function POSDisplayPage() {
  const [display, setDisplay] = useState<Display | null>(null);
  useEffect(() => {
    const channel = new BroadcastChannel('trustlab_checkout_v2');
    let timeout: ReturnType<typeof setTimeout>;
    channel.onmessage = event => {
      if (event.data.type !== 'snapshot') return;
      clearTimeout(timeout); setDisplay(event.data.value);
      timeout = setTimeout(() => setDisplay(null), 30 * 60 * 1000);
    };
    channel.postMessage({ type: 'request_snapshot' });
    return () => { clearTimeout(timeout); channel.close(); };
  }, []);
  return <main className="flex min-h-screen flex-col bg-neutral-50 p-8 md:p-16"><header className="flex justify-between border-b pb-6"><b className="text-2xl">TRUST LAB</b><span className="text-sm text-neutral-500">รายละเอียดสำหรับลูกค้า</span></header>{!display ? <div className="m-auto text-center"><h1 className="text-3xl font-semibold">ยินดีต้อนรับ</h1><p className="mt-4 text-neutral-500">รอเจ้าหน้าที่ตรวจสอบรายการและคำนวณยอด</p></div> : <div className="my-auto grid gap-12 py-12 md:grid-cols-2"><section className="space-y-6"><h1 className="text-3xl font-semibold">{display.customerName || 'รายการตรวจสินค้า'}</h1><p className="text-xl">{display.brand} {display.model}</p><p>{display.serviceName}</p><div className="space-y-4 rounded-2xl bg-white p-8"><p className="flex justify-between"><span>ยอดก่อน VAT</span><b>{display.quote.subtotal} บาท</b></p><p className="flex justify-between"><span>VAT 7%</span><b>{display.quote.vat_amount} บาท</b></p><p className="flex justify-between"><span>ค่าจัดส่งที่รวมในยอด</span><b>{display.quote.shipping_fee} บาท</b></p><p className="flex justify-between border-t pt-5 text-2xl"><span>ยอดชำระ</span><b>{display.quote.total} บาท</b></p></div><p className="text-sm">{display.paymentStatus === 'paid' ? 'ชำระแล้ว' : display.paymentStatus === 'pending_review' ? 'รอตรวจสอบสลิป' : 'กรุณาตรวจสอบยอดก่อนชำระ'}</p></section><section className="flex flex-col items-center justify-center gap-5">{display.qr ? <><Image unoptimized src={display.qr} width={360} height={360} alt="QR ชำระตามยอดที่ยืนยัน" /><p className="text-sm">สแกนแล้วแนบสลิปให้เจ้าหน้าที่ตรวจสอบ</p></> : <p className="text-neutral-500">ชำระเงินตามช่องทางที่เลือกกับเจ้าหน้าที่</p>}</section></div>}</main>;
}
