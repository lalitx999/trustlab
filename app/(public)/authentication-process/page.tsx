// app/(public)/authentication-process/page.tsx
import Header from '@/components/public/Header';
import Footer from '@/components/public/Footer';
import ProcessSteps from '@/components/public/ProcessSteps';
import Link from 'next/link';

const technologyTools = [
  {
    name: 'DIGITAL STEREO MICROSCOPE',
    label: 'กล้องจุลทรรศน์สเตอริโอดิจิทัล',
    description: 'ขยายรายละเอียดรูข็ม สภาพเส้นใยหนัง และคราบกาวรอยต่อได้สูงถึง 1000 เท่า ทำให้จับผิดฝีเข็มของปลอมได้ทันที',
    icon: (
      <svg className="w-8 h-8 text-neutral-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
      </svg>
    ),
  },
  {
    name: 'ULTRAVIOLET LIGHT SCANNER',
    label: 'เครื่องสแกนแสงอัลตราไวโอเลต',
    description: 'ตรวจสอบสารเรืองแสงและรอยพิมพ์เคมีพิเศษบนการ์ดแฮงแท็ก รวมถึงตราแสตมป์หมึกสะท้อนแสงเฉพาะจุดที่ไม่เห็นในแสงธรรมชาติ',
    icon: (
      <svg className="w-8 h-8 text-neutral-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m0-12.728l.707.707m11.314 11.314l.707-.707m-4.243-4.243a4 4 0 11-5.656 0 4 4 0 015.656 0z" />
      </svg>
    ),
  },
  {
    name: 'NFC & RFID SIGNAL ANALYSER',
    label: 'เครื่องวิเคราะห์สัญญาณคลื่นวิทยุชิป',
    description: 'อ่านข้อมูลจากแผ่นชิปที่ฝังภายในกระเป๋าแบรนด์เนมรุ่นใหม่ๆ (เช่น Chanel / LV รุ่นปีล่าสุด) เพื่อเทียบกับชุดความรหัสลับจากฐานข้อมูลผู้ผลิต',
    icon: (
      <svg className="w-8 h-8 text-neutral-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 009 11a13.92 13.92 0 00-2.08-7.53l-.054-.09m3.308 9.02a21.439 21.439 0 000-5.48M12 11h.01M16.29 4.31a21.43 21.43 0 010 13.38m3.44-15.42a27.85 27.85 0 010 17.44" />
      </svg>
    ),
  },
];

export default function ProcessPage() {
  return (
    <main className="min-h-screen bg-white text-black flex flex-col">
      <Header />

      {/* Hero Banner Section */}
      <section className="bg-black text-white py-20 md:py-28 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-neutral-900 to-black opacity-80" />
        <div className="container-custom relative z-10 space-y-4 text-center lg:text-left">
          <p className="text-xs md:text-sm tracking-[0.3em] text-amber-500 uppercase font-semibold">
            SCIENTIFIC AUTHENTICATION
          </p>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight">
            AUTHENTICATION PROCESS
          </h1>
          <p className="text-sm md:text-base text-neutral-400 max-w-xl font-light leading-relaxed">
            กระบวนการและเทคโนโลยีที่ใช้ตรวจสอบสินค้าแบรนด์เนมหรูหรา 
            ควบคุมโดยผู้เชี่ยวชาญร่วมกับปัญญาประดิษฐ์ (AI) เพื่อความถูกต้องแม่นยำ 100%
          </p>
        </div>
      </section>

      {/* 5 Steps Section (Reused ProcessSteps Component) */}
      <ProcessSteps />

      {/* Microscopic Checkpoints Section */}
      <section className="py-20 md:py-24 bg-neutral-50 border-t border-b border-neutral-100">
        <div className="container-custom space-y-16">
          <div className="text-center space-y-4">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-neutral-900 uppercase">
              100+ MICROSCOPIC CHECKPOINTS
            </h2>
            <p className="text-sm text-neutral-500 max-w-xl mx-auto font-light leading-relaxed">
              ส่องเจาะลึก 5 หมวดหมู่หลักของรายละเอียดตัวสินค้าอย่างเข้มงวดที่สุดในทุกขั้นตอน
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
            {/* Box 1: Material & Stitching */}
            <div className="bg-white border border-neutral-100 p-8 rounded-3xl space-y-6">
              <h3 className="text-base font-bold text-neutral-900 uppercase tracking-wider">
                1. MATERIAL & STITCHING (หนังและรอยเย็บ)
              </h3>
              <ul className="space-y-4 text-xs md:text-sm text-neutral-600 font-light leading-relaxed">
                <li>• <strong>การวิเคราะห์โครงสร้างเส้นใยหนัง</strong>: ตรวจสอบความอ่อนนุ่ม ความตึง และกลิ่นหนังเฉพาะตัวของผู้ผลิตแต่ละแบรนด์</li>
                <li>• <strong>ฝีเข็มและด้ายเย็บ</strong>: ตรวจสอบมุมการแทงเข็ม ความถี่ในการเย็บด้าย (Stitch count per inch) และสีของด้ายเย็บในแต่ละรุ่นปี</li>
                <li>• <strong>ขอบสีและน้ำยาขอบหนัง</strong>: เช็คความสมดุลและความเรียบร้อยในการลงสีขอบของกระเป๋า</li>
              </ul>
            </div>

            {/* Box 2: Hardware & Engraving */}
            <div className="bg-white border border-neutral-100 p-8 rounded-3xl space-y-6">
              <h3 className="text-base font-bold text-neutral-900 uppercase tracking-wider">
                2. HARDWARE & ENGRAVING (ฮาร์ดแวร์และการสลักลาย)
              </h3>
              <ul className="space-y-4 text-xs md:text-sm text-neutral-600 font-light leading-relaxed">
                <li>• <strong>ฟอนต์การสลักตราแบรนด์</strong>: ตรวจเช็คความลึก ความกว้าง และแบบฟอนต์อักษรของการปั๊มทองเหลือง อลูมิเนียม หรือสแตนเลส</li>
                <li>• <strong>น้ำหนักฮาร์ดแวร์โลหะ</strong>: ชั่งน้ำหนักฮาร์ดแวร์แต่ละชิ้นด้วยตาชั่งดิจิทัลจุดทศนิยม 2 ตำแหน่งเทียบข้อมูลสเปกโรงงาน</li>
                <li>• <strong>ความเรียบและรอยเกลียวซิป</strong>: ตรวจสอบรอยปั๊มโลโก้ที่หัวซิปและฟันซิปของแบรนด์ชั้นนำ (เช่น YKK, riri, Lampo)</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Technological Equipment Section */}
      <section className="py-20 md:py-24 bg-white">
        <div className="container-custom space-y-16">
          <div className="text-center space-y-4">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-neutral-900 uppercase">
              LABORATORY TECHNOLOGY & EQUIPMENT
            </h2>
            <p className="text-sm text-neutral-500 max-w-xl mx-auto font-light">
              เครื่องมือวิทยาศาสตร์ในห้องปฏิบัติการตรวจของเราที่มีความแม่นยำสูง
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {technologyTools.map((tool) => (
              <div
                key={tool.name}
                className="flex flex-col items-center text-center p-8 border border-neutral-100 rounded-3xl space-y-4 hover:shadow-sm transition-shadow bg-neutral-50/50"
              >
                <div className="p-4 bg-white rounded-2xl shadow-sm text-amber-600">
                  {tool.icon}
                </div>
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold text-neutral-400 tracking-wider block uppercase">
                    {tool.name}
                  </span>
                  <h3 className="text-sm font-semibold text-neutral-900">
                    {tool.label}
                  </h3>
                  <p className="text-xs text-neutral-500 font-light leading-relaxed">
                    {tool.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* CTA Footer Block */}
          <div className="text-center pt-8">
            <Link
              href="/booking"
              className="inline-block px-10 py-3.5 bg-black text-white hover:bg-neutral-800 text-xs font-bold rounded-full transition-colors duration-200 uppercase tracking-widest"
            >
              ทำรายการส่งสินค้าตรวจ
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
