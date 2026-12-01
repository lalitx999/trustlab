function formatDate(value?: string | null) {
  if (!value) return 'ยังไม่มีข้อมูล';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'ยังไม่มีข้อมูล';
  return date.toLocaleDateString('th-TH', { timeZone: 'Asia/Bangkok', day: 'numeric', month: 'short', year: 'numeric' });
}
export default function CustomerDates({ customer }: { customer: { created_at?: string; first_service_at?: string | null; membership_level_name?: string } }) {
  const member = customer.membership_level_name && customer.membership_level_name.toLowerCase() !== 'general';
  return <dl className="min-w-56 space-y-2 text-xs font-normal">
    <div><dt className="text-neutral-500">วันที่สร้างข้อมูลลูกค้า</dt><dd>{formatDate(customer.created_at)}</dd></div>
    <div><dt className="text-neutral-500">วันที่รับงานครั้งแรก (ไม่นับงานยกเลิก)</dt><dd>{customer.first_service_at ? formatDate(customer.first_service_at) : 'ยังไม่มีประวัติรับงาน'}</dd></div>
    <div><dt className="text-neutral-500">วันที่เริ่มสมาชิก</dt><dd>{member ? 'ยังไม่มีข้อมูลวันที่เริ่มสมาชิก' : 'ไม่ได้ระบุสมาชิก'}</dd></div>
    <div><dt className="text-neutral-500">วันหมดอายุสมาชิก</dt><dd>{member ? 'รอยืนยันวันเริ่มและเงื่อนไขอายุสมาชิก' : '—'}</dd></div>
  </dl>;
}
