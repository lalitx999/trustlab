// app/(public)/services/page.tsx
import Header from '@/components/public/Header';
import Footer from '@/components/public/Footer';
import Link from 'next/link';

const packages = [
  {
    name: 'PHOTO REVIEW ONLY',
    label: 'ตรวจจากรูป',
    price: 'เริ่มต้น ฿500',
    unit: 'ต่อชิ้นงาน',
    description: 'เหมาะสำหรับกรณีต้องการทราบผลเบื้องต้นอย่างรวดเร็วจากรูปถ่ายสินค้าที่ส่งมา',
    features: [
      'ตรวจสอบเบื้องต้นโดยผู้เชี่ยวชาญผ่านรูปถ่าย',
      'ทราบผลการตรวจสอบรวดเร็ว',
      'ระบุผล Authentic / Counterfeit / Inconclusive ชัดเจน',
      'ต้องถ่ายภาพตามจุดตรวจที่กำหนดอย่างครบถ้วนและคมชัด',
      'ไม่สามารถออกใบรับรองและ QR Code ตรวจสอบออนไลน์ได้',
    ],
    cta: 'จองตรวจจากรูป',
    href: '/booking',
    popular: false,
  },
  {
    name: 'AUTHENTICATION & CERTIFICATE',
    label: 'ตรวจสินค้าพร้อมใบรับรอง',
    price: 'เริ่มต้น ฿1,000',
    unit: 'ต่อชิ้นงาน',
    description: 'บริการมาตรฐานสูงสุด ตรวจสินค้าตัวจริงในห้องปฏิบัติการ 100+ จุดตรวจ พร้อมออกใบรับรองยืนยันออนไลน์',
    features: [
      'ตรวจสินค้าชิ้นจริงโดยคณะกรรมการผู้เชี่ยวชาญ',
      'ตรวจสอบระดับไมโครสโคป วิเคราะห์เส้นใย อะไหล่ และ Date Code',
      'ออกเลขรหัส Certificate ID ออนไลน์ของ TRUST LAB',
      'เลือกอายุใบรับรองได้ 15 วัน (฿1,000) หรือ 90 วัน (฿3,000)',
      'สแกน QR Code ตรวจสอบออนไลน์ได้จริงตลอดอายุใบรับรอง',
      'ดาวน์โหลดใบรับรองฉบับเต็ม PDF พร้อมแท็กรับรองของแท้',
    ],
    cta: 'จองตรวจพร้อมใบรับรอง',
    href: '/booking',
    popular: true,
  },
  {
    name: 'ENTERPRISE & PARTNERSHIP',
    label: 'สิทธิพิเศษสำหรับ พาร์ทเนอร์และร้านค้า',
    price: 'ติดต่อสอบถาม',
    unit: 'แพ็กเกจเครดิตร้านค้า',
    description: 'เหมาะสำหรับร้านค้าแบรนด์เนม ร้านรับซื้อ ฝากขาย หรือโรงประมูลชั้นนำ',
    features: [
      'อัตราค่าบริการพิเศษแบบหักเครดิตสะสมในบัญชี',
      'ระบบหลังบ้านจัดการงานตรวจและประวัติลูกค้าของร้าน',
      'ระบบหักยอดเครดิตส่งงานตรวจผ่านเบอร์โทรศัพท์ร้านค้า',
      'ช่องทางส่งตรวจพิเศษแบบ Fast Track ด่วนพิเศษ',
      'สรุปรายงานประจำเดือนสำหรับออกเอกสารบัญชีได้ง่าย',
    ],
    cta: 'สมัครโปรแกรมพาร์ทเนอร์',
    href: '/partner',
    popular: false,
  },
];

const categoriesList = [
  { name: 'HANDBAGS', description: 'กระเป๋าถือ กระเป๋าสะพาย และคลัตช์หรูหรา' },
  { name: 'WALLETS & SLG', description: 'กระเป๋าสตางค์ เคสการ์ด และสินค้าหนังชิ้นเล็ก' },
  { name: 'WATCHES', description: 'นาฬิกาแบรนด์หรู และระบบกลไกกล่องใบครบ' },
  { name: 'JEWELRY', description: 'เครื่องประดับล้ำค่า ทองคำขาว เพชรพลอย และแสตมป์โลหะ' },
  { name: 'SUNGLASSES', description: 'แว่นตากันแดด โครงเหล็ก และฟอนต์ขาแว่น' },
  { name: 'SNEAKERS', description: 'รองเท้าสนีกเกอร์ลิมิเต็ด ด้ายเย็บ และแผ่นพื้นกันกระแทก' },
  { name: 'APPAREL', description: 'เสื้อผ้าแจ็คเก็ต เครื่องแต่งกาย และป้ายคอเสื้อ' },
  { name: 'LUGGAGE', description: 'กระเป๋าเดินทางล้อลาก ตัวล็อกสลัก และโครงกระเป๋า' },
];

export default function ServicesPage() {
  return (
    <main className="min-h-screen bg-white text-black flex flex-col">
      <Header />

      {/* Hero Banner Section */}
      <section className="bg-black text-white py-20 md:py-28 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-neutral-900 to-black opacity-80" />
        <div className="container-custom relative z-10 space-y-4 text-center lg:text-left">
          <p className="text-xs md:text-sm tracking-[0.3em] text-amber-500 uppercase font-semibold">
            PROFESSIONAL SERVICES & PRICING
          </p>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight">
            OUR SERVICES & CHARGES
          </h1>
          <p className="text-sm md:text-base text-neutral-400 max-w-xl font-light leading-relaxed">
            ตารางอัตราค่าบริการและฟังก์ชันการตรวจสอบสินค้าแบรนด์เนมประเภทต่างๆ 
            โปร่งใส ตรวจสอบผลได้จริง และคุ้มครองความปลอดภัยให้ทุกธุรกรรมของคุณ
          </p>
        </div>
      </section>

      {/* Packages Grid */}
      <section className="py-20 md:py-24 bg-white">
        <div className="container-custom space-y-16">
          <div className="text-center space-y-4">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-neutral-900 uppercase">
              SELECT A SERVICE PACKAGE
            </h2>
            <p className="text-sm text-neutral-500 max-w-xl mx-auto font-light leading-relaxed">
              เลือกรูปแบบการส่งตรวจที่เหมาะสมกับจุดประสงค์การใช้สอยและระดับความจำเป็นของคุณ
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {packages.map((pkg) => (
              <div
                key={pkg.name}
                className={`bg-white rounded-3xl p-8 md:p-10 flex flex-col justify-between border relative transition-all duration-300 ${
                  pkg.popular
                    ? 'border-amber-500 ring-2 ring-amber-500/20 shadow-lg scale-105 lg:scale-105 z-10'
                    : 'border-neutral-100 shadow-sm hover:border-neutral-200'
                }`}
              >
                {pkg.popular && (
                  <span className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1.5 bg-amber-500 text-black text-[10px] font-bold tracking-widest uppercase rounded-full shadow-sm">
                    MOST POPULAR
                  </span>
                )}

                <div className="space-y-6">
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold text-neutral-400 tracking-wider block uppercase">
                      {pkg.name}
                    </span>
                    <h3 className="text-lg font-bold text-neutral-900 leading-tight">
                      {pkg.label}
                    </h3>
                  </div>

                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl md:text-4xl font-extrabold text-neutral-900">
                      {pkg.price}
                    </span>
                    <span className="text-xs text-neutral-400 font-light">
                      / {pkg.unit}
                    </span>
                  </div>

                  <p className="text-xs text-neutral-500 leading-relaxed font-light">
                    {pkg.description}
                  </p>

                  <hr className="border-neutral-100" />

                  <ul className="space-y-3">
                    {pkg.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-3.5 text-xs text-neutral-600 font-light">
                        <span className="text-amber-600 mt-0.5 shrink-0">✓</span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-8">
                  <Link
                    href={pkg.href}
                    className={`w-full py-3 rounded-full text-xs font-bold text-center block transition-all duration-200 ${
                      pkg.popular
                        ? 'bg-black text-white hover:bg-neutral-800'
                        : 'bg-neutral-50 border border-neutral-200 text-neutral-800 hover:bg-neutral-100 hover:border-neutral-300'
                    }`}
                  >
                    {pkg.cta}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories We Service */}
      <section className="py-20 md:py-24 bg-neutral-50 border-t border-neutral-100">
        <div className="container-custom space-y-12">
          <div className="text-center space-y-3">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-neutral-900 uppercase">
              ITEMS WE CAN AUTHENTICATE
            </h2>
            <p className="text-sm text-neutral-500 max-w-xl mx-auto font-light">
              ขอบเขตหมวดหมู่สินค้าแบรนด์เนมหรูที่สถาบันรองรับการทำงานในปัจจุบัน
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categoriesList.map((cat) => (
              <div
                key={cat.name}
                className="bg-white border border-neutral-100 rounded-2xl p-5 md:p-6 shadow-sm flex flex-col justify-between space-y-2 group hover:border-neutral-300 transition-all duration-200"
              >
                <span className="text-xs font-bold tracking-wider text-neutral-800 uppercase block">
                  {cat.name}
                </span>
                <p className="text-xs text-neutral-400 font-light leading-relaxed">
                  {cat.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
