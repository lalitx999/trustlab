# Module: Informational Pages (หน้าข้อมูลทั่วไปบน Navbar & Footer)

## ทำอะไร
- จัดทำโครงสร้างหน้าเว็บและหน้าจอแสดงผลข้อมูลสำหรับเมนูย่อยของ Navbar และ Footer ทั้งหมด 5 หน้าเพจ ได้แก่ เกี่ยวกับเรา (`/about`), อัตราค่าบริการ (`/services`), ขั้นตอนการตรวจวิเคราะห์ (`/authentication-process`), โครงการสมาชิกพาร์ทเนอร์ (`/partner`), และช่องทางติดต่อเรา (`/contact`)
- นำคอมโพเนนต์ร่วมที่มีการสร้างไว้แล้วกลับมาใช้งานซ้ำเพื่อประหยัดทรัพยากรและรักษาสไตล์ดีไซน์ เช่น คอมโพเนนต์แสดง 5 ขั้นตอนหลัก (`ProcessSteps`) ในหน้าขั้นตอนการตรวจโดยละเอียด

## ทำไมถึงทำแบบนี้
- **จัดหน้าเพจภายใต้ Route Group `(public)`**: เพื่อให้เพจทั้งหมดใช้เลย์เอาต์ร่วมของลูกค้าสาธารณะ และมี URL ที่กระชับ เช่น `/about` แทนที่จะเป็น `/public/about`
- **ใส่เนื้อหาเต็มพิกัด (Full-length content)**: ตามสเปกที่ได้รับมอบหมายในแผนงานทางเลือกที่ 2 เพื่อจัดระเบียบเนื้อหาของธุรกิจและการบริการหลักให้พร้อมใช้งานในระดับ Luxury และเป็นทางการที่สุดตั้งแต่วันแรก
- **ผสาน Vector SVGs และฟอร์มโต้ตอบ**: ใส่ดีไซน์ไอคอนเส้นบางขอบดำสไตล์ Apple-minimalist และแบบฟอร์มที่มี State ในการส่งข้อมูลสำหรับหน้าติดต่อและสมัครพาร์ทเนอร์

## โครงสร้างไฟล์
- [app/(public)/about/page.tsx](file:///Users/tanchonl/Documents/trustlab/trustlab/app/(public)/about/page.tsx) - หน้าประวัติ ความเป็นมา วิสัยทัศน์ และ Core Values ของ TRUST LAB
- [app/(public)/services/page.tsx](file:///Users/tanchonl/Documents/trustlab/trustlab/app/(public)/services/page.tsx) - หน้ารายการแพ็กเกจส่งตรวจ (Digital vs Standard Certificate), อัตราค่าบริการ และตารางประเภทสินค้า
- [app/(public)/authentication-process/page.tsx](file:///Users/tanchonl/Documents/trustlab/trustlab/app/(public)/authentication-process/page.tsx) - หน้าขั้นตอนการตรวจสอบโดยละเอียด อธิบายเกณฑ์และอุปกรณ์วิทยาศาสตร์ในห้องวิจัย
- [app/(public)/partner/page.tsx](file:///Users/tanchonl/Documents/trustlab/trustlab/app/(public)/partner/page.tsx) - หน้าข้อมูลโครงการและแบบฟอร์มกรอกข้อเสนอความสนใจเข้าร่วมโปรแกรมพาร์ทเนอร์ผู้ค้าแบรนด์เนม
- [app/(public)/contact/page.tsx](file:///Users/tanchonl/Documents/trustlab/trustlab/app/(public)/contact/page.tsx) - หน้าข้อมูลที่อยู่สำนักงานใหญ่ เบอร์โทร LINE ID แผนที่ Google Maps และฟอร์มส่งข้อความติดต่อกลับ

## จุดที่ต้องระวัง
- **การป้อนข้อมูลฟอร์มพาร์ทเนอร์และติดต่อ**: ปัจจุบันฟอร์มใช้การจำลองการส่งข้อมูลฝั่ง Client (Mock Promise) ในเฟสถัดไปจะต้องเขียน API Route ไปหาหลังบ้าน PHP เพื่อบันทึกประวัติข้อซักถามของลูกค้าลงตารางฐานข้อมูลและส่งเมลแจ้งพนักงาน
- **การระบุค่าพารามิเตอร์ลิงก์**: ปุ่มกดในแต่ละกล่องค่าบริการจะส่งพารามิเตอร์เพื่อเปิดตัวเลือกใบส่งจอง เช่น `/booking?service=standard` ซึ่งหน้าเพจ `/booking` ต้องอ่านพารามิเตอร์นี้มาตั้งค่าฟอร์มอัตโนมัติในสเตปต่อไป

## อ้างอิง
- รายการงานโครงการ: [task.md](file:///Users/tanchonl/.gemini/antigravity-ide/brain/34592f7d-c11a-46b2-84b4-4ec837999b71/task.md)
- โครงสร้างและสัญญาของ Layout: `app/(public)/layout.tsx`
