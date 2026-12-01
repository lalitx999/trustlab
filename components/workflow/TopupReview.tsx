'use client';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import { workflow } from '@/lib/workflow-api';
type Topup = { id: number; customer__full_name: string; amount: string };
export default function TopupReview() {
  const [rows, setRows] = useState<Topup[]>([]);
  const [selected, setSelected] = useState<Topup | null>(null);
  const [slip, setSlip] = useState('');
  const [reference, setReference] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { try { if (JSON.parse(localStorage.getItem('user') || '{}').role !== 'admin') return; } catch { return; } workflow<{ topups?: Topup[] }>('operations').then(data => setRows(data.topups || [])).catch(e => setError(e.message)); }, []);
  const review = async (action: string) => { if (!selected) return; setBusy(true); setError(''); try { await workflow(`topups/${selected.id}/review`, { action, amount: selected.amount, reference }); setRows(rows.filter(r => r.id !== selected.id)); setSelected(null); setSlip(''); } catch (e) { setError(e instanceof Error ? e.message : 'บันทึกไม่สำเร็จ'); } finally { setBusy(false); } };
  if (!rows.length && !error) return null;
  return <section className="space-y-3 rounded-xl border bg-white p-5"><h2 className="font-semibold">รายการเติมเครดิตรอตรวจสอบ</h2>{error && <p role="alert" className="text-sm text-red-700">{error}</p>}{rows.map(row => <button disabled={busy} key={row.id} className="block w-full rounded-lg border p-3 text-left text-sm" onClick={async () => { setBusy(true); setError(''); setSelected(row); setReference(''); setSlip(''); try { const result = await workflow<{ evidence: string }>(`topups/${row.id}/review`); setSlip(result.evidence); } catch(e) { setError(e instanceof Error ? e.message : 'โหลดสลิปไม่สำเร็จ'); } finally { setBusy(false); } }}>{row.customer__full_name} · {row.amount} บาท · ดูสลิปและตรวจสอบ</button>)}{selected && <div className="space-y-3 rounded-lg bg-neutral-50 p-4"><p>รายการ #{selected.id} · {selected.customer__full_name} · {selected.amount} บาท</p>{slip ? <Image src={slip} unoptimized alt="สลิปเติมเครดิต" width={280} height={380} className="h-auto" /> : <p className="text-sm">ยังไม่มีสลิปแนบ</p>}<input className="w-full rounded-lg border p-3 text-sm" placeholder="เลขอ้างอิงการโอน / เหตุผลไม่อนุมัติ" value={reference} onChange={e => setReference(e.target.value)} /><div className="flex gap-3"><button className="rounded-lg bg-black px-4 py-2 text-sm text-white disabled:opacity-40" disabled={busy || !slip || !reference.trim()} onClick={() => review('approve')}>ตรวจยอดแล้ว อนุมัติเติมเครดิต</button><button disabled={busy || !reference.trim()} onClick={() => review('reject')}>ไม่อนุมัติ</button></div></div>}</section>;
}
