// app/(public)/about/page.tsx
import Header from '@/components/public/Header';
import Footer from '@/components/public/Footer';

const coreValues = [
  {
    title: 'INTEGRITY',
    label: 'ความซื่อสัตย์เป็นธรรม',
    description: 'เราทำหน้าที่เป็นหน่วยงานตรวจสอบอิสระที่มีความเป็นกลางสูงสุด ไม่ยุ่งเกี่ยวกับการซื้อขาย ทำให้ผลตรวจมีความยุติธรรมและไร้ผลประโยชน์ทับซ้อน',
    icon: (
      <svg className="w-8 h-8 text-amber-650" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
      </svg>
    ),
  },
  {
    title: 'PRECISION',
    label: 'ความแม่นยำขั้นสูง',
    description: 'การตรวจสอบทุกชิ้นงานต้องครอบคลุมมากกว่า 100 จุดตรวจสอบ (Checkpoints) ทั้งรอยเย็บ ด้าย โครงสร้าง ฮาร์ดแวร์ ตลอดจนแผ่นชิปเทคโนโลยี',
    icon: (
      <svg className="w-8 h-8 text-amber-650" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
      </svg>
    ),
  },
  {
    title: 'ADVANCED SCIENCE',
    label: 'เทคโนโลยีและเครื่องมือวิทยาศาสตร์',
    description: 'เราผสานความสามารถของผู้เชี่ยวชาญร่วมกับเครื่องมือระดับห้องวิจัยวิทยาศาสตร์ เช่น กล้องจุลทรรศน์อิเล็กทรอนิกส์ และเครื่องตรวจจับคลื่นแม่เหล็กไฟฟ้า',
    icon: (
      <svg className="w-8 h-8 text-amber-650" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7" />
      </svg>
    ),
  },
  {
    title: 'TRUST SECURED',
    label: 'ระบบใบเซอร์ยืนยันความปลอดภัย',
    description: 'รหัสและ QR Code ใบรับรองผลของเราสามารถตรวจสอบออนไลน์แบบเรียลไทม์ได้ตลอด 24 ชั่วโมง พร้อมระบบป้องกันการปลอมแปลงและลายน้ำใบเซอร์พิเศษ',
    icon: (
      <svg className="w-8 h-8 text-amber-650" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ),
  },
];

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-white text-black flex flex-col">
      <Header />

      {/* Hero Banner Section */}
      <section className="bg-black text-white py-20 md:py-28 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-neutral-900 to-black opacity-80" />
        <div className="container-custom relative z-10 space-y-4 text-center lg:text-left">
          <p className="text-xs md:text-sm tracking-[0.3em] text-amber-500 uppercase font-semibold">
            ESTABLISHED IN THAILAND
          </p>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight">
            ABOUT TRUST LAB
          </h1>
          <p className="text-sm md:text-base text-neutral-400 max-w-xl font-light leading-relaxed">
            สถาบันอิสระระดับมืออาชีพเพื่อการตรวจสอบและรับรองสินค้าแบรนด์เนมหรูหรา 
            มุ่งสร้างมาตรฐานความโปร่งใสในตลาดสินค้าลักชัวรีมือสองของเมืองไทย
          </p>
        </div>
      </section>

      {/* Corporate Profile Story */}
      <section className="py-20 md:py-24 bg-white">
        <div className="container-custom">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            {/* Story Text */}
            <div className="space-y-6">
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-neutral-900 uppercase">
                OUR MISSION & STORY
              </h2>
              <div className="space-y-4 text-sm md:text-base text-neutral-600 font-light leading-relaxed">
                <p>
                  <strong>TRUST LAB THAILAND</strong> ก่อตั้งขึ้นจากความตั้งใจที่จะแก้ปัญหาช่องโหว่ความไม่ชัดเจนและความกังวลในกลุ่มผู้บริโภคสินค้าแบรนด์เนมหรูหรา ทั้งกระเป๋าและนาฬิกา เนื่องจากในปัจจุบันมีสินค้าลอกเลียนแบบเกรดพรีเมียม (Super Copy) เผยแพร่ในตลาดเป็นจำนวนมาก ซึ่งยากต่อการสังเกตด้วยตาเปล่าทั่วไป
                </p>
                <p>
                  เราเชื่อว่า "ความมั่นใจ" เป็นหัวใจสำคัญของการหมุนเวียนสินค้าลักชัวรีมือสอง เราจึงรวบรวมกลุ่มนักตรวจสอบแบรนด์เนมที่มีประสบการณ์และใบรับรองวิชาชีพสากล ร่วมมือกับผู้เชี่ยวชาญเทคโนโลยีระดับห้องปฏิบัติการ พัฒนาเกณฑ์การตรวจสอบมากกว่า 100 จุดตรวจสอบ (Checkpoints) เพื่อเป็นเกณฑ์สากลอย่างแท้จริง
                </p>
              </div>
            </div>

            {/* Visual Block Card */}
            <div className="bg-neutral-50 border border-neutral-100 rounded-3xl p-8 md:p-12 space-y-6">
              <div className="text-sm font-bold tracking-widest text-amber-600 uppercase">
                TRUST STANDARDS
              </div>
              <blockquote className="text-lg md:text-xl font-medium italic text-neutral-800 leading-relaxed">
                "เราไม่ใช่ตัวแทนขาย เราไม่ตั้งราคารับซื้อ และเราไม่มีส่วนเกี่ยวข้องกับผลกำไรของการค้าสินค้าใดๆ หน้าที่เดียวของเราคือ การค้นหาความจริงเพื่อให้คุณอุ่นใจ"
              </blockquote>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-neutral-900 flex items-center justify-center text-white text-xs font-bold">
                  TL
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-neutral-900">คณะกรรมการตรวจสอบอิสระ</h4>
                  <p className="text-xs text-neutral-500 font-light">TRUST LAB THAILAND</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values Section */}
      <section className="py-20 md:py-24 bg-neutral-50 border-t border-b border-neutral-100">
        <div className="container-custom space-y-16">
          <div className="text-center space-y-4">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-neutral-900 uppercase">
              OUR CORE VALUES
            </h2>
            <p className="text-sm text-neutral-500 max-w-xl mx-auto font-light leading-relaxed">
              เสาหลักสำคัญ 4 ประการที่คณะทำงานของ TRUST LAB ยึดมั่นในการให้บริการตรวจสอบสินค้าแบรนด์เนมแก่พันธมิตรและลูกค้าทุกราย
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {coreValues.map((val) => (
              <div
                key={val.title}
                className="bg-white p-6 md:p-8 rounded-2xl border border-neutral-100/80 shadow-sm flex flex-col space-y-4 hover:shadow-md transition-all duration-300 group"
              >
                <div className="p-3 bg-neutral-50 rounded-xl w-fit group-hover:bg-black group-hover:text-white transition-colors duration-300">
                  {val.icon}
                </div>
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-neutral-400 tracking-wider block uppercase">
                    {val.title}
                  </span>
                  <h3 className="text-base font-semibold text-neutral-900">
                    {val.label}
                  </h3>
                  <p className="text-xs text-neutral-500 leading-relaxed font-light">
                    {val.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
