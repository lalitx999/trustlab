# Module: Public Homepage & Routing Restructuring (โครงสร้างเส้นทางและหน้าแรก)

## ทำอะไร
- เปลี่ยนแปลงสถาปัตยกรรมของโฟลเดอร์จากเดิม `app/public` ให้เป็น `app/(public)` เพื่อแก้ไขปัญหาการแสดงหน้าจอเริ่มต้นของ Next.js และให้สามารถเรนเดอร์หน้าแรกที่ URL หลักของเว็บไซต์ (`/`) ได้ถูกต้องตามหลักของ Route Groups
- สร้างส่วนประกอบย่อยของหน้าแรก (Homepage components) จำนวน 4 ชิ้นที่ยังขาดหาย เพื่อประกอบเข้ากับเลย์เอาต์หน้าแรกให้สมบูรณ์แบบตามภาพ Mockup ต้นฉบับ (A.1)

## ทำไมถึงทำแบบนี้
- **การใช้ Route Group `(public)`**: หลีกเลี่ยงการแสดงผลหน้าเพจซ้อนกัน และช่วยให้ Next.js จัดเรียงหมวดหมู่เส้นทางของลูกค้าสาธารณะแยกกับฝั่งหลังบ้านของแอดมิน (`admin`) ได้อย่างสะอาดตา โดยไม่ต้องระบุชื่อโฟลเดอร์ใน URL Path
- **การใช้ภาพจริงความละเอียดสูงจาก Unsplash**: สำหรับคอมโพเนนต์ `CheckpointsCarousel` เลือกรูปภาพจริงของหนังกระเป๋า อะไหล่ ซิป และกล้องตรวจสอบระดับไมโครสโคป เพื่อให้หน้าเว็บดูมีระดับและดึงดูดผู้ใช้งานได้ดีกว่ารูปภาพจำลองว่างๆ

## โครงสร้างไฟล์
- [app/(public)/layout.tsx](file:///Users/tanchonl/Documents/trustlab/trustlab/app/(public)/layout.tsx) - เลย์เอาต์หลักสำหรับฝั่งลูกค้าสาธารณะ
- [app/(public)/page.tsx](file:///Users/tanchonl/Documents/trustlab/trustlab/app/(public)/page.tsx) - หน้าโฮมเพจหลักที่นำเข้าและจัดเรียงคอมโพเนนต์ย่อย
- [components/public/CheckpointsCarousel.tsx](file:///Users/tanchonl/Documents/trustlab/trustlab/components/public/CheckpointsCarousel.tsx) - คอมโพเนนต์ Carousel แสดงจุดตรวจสอบ 100+ จุดแบบเลื่อนภาพได้
- [components/public/ProcessSteps.tsx](file:///Users/tanchonl/Documents/trustlab/trustlab/components/public/ProcessSteps.tsx) - ขั้นตอนการตรวจสอบสินค้า 5 สเตป
- [components/public/BrandsProducts.tsx](file:///Users/tanchonl/Documents/trustlab/trustlab/components/public/BrandsProducts.tsx) - ลิสต์แบรนด์หรูพร้อมระบบค้นหาและกรองแบบเรียลไทม์ และ Grid ไอคอนหมวดหมู่ผลิตภัณฑ์ 8 รายการ
- [components/public/TrusteeSection.tsx](file:///Users/tanchonl/Documents/trustlab/trustlab/components/public/TrusteeSection.tsx) - แถบคะแนนรีวิว ปุ่มแสดงวิดีโอรีวิวของจริงในแบบโมดัลป็อปอัป และลิสต์พันธมิตรร้านค้าแบรนด์เนม

## จุดที่ต้องระวัง
- **การทำงานของ Carousel บนจอขนาดเล็ก**: บนอุปกรณ์พกพา (Mobile) รายการการ์ดของจุดตรวจสอบจะถูกปรับจาก 3 คอลัมน์ให้เหลือแถวเดี่ยว และเลื่อนสไลด์ผ่านปุ่มสวิทช์จุดกลมด้านล่าง ต้องทดสอบสัมผัส (Swipe touch) เสมอ
- **ลิ้งก์เมนู**: ปุ่มกดและช่องค้นหาแบรนด์จะส่ง Query string เช่น `/services?brand=chanel` ซึ่งจะต้องพัฒนาหน้า `/services` ให้รองรับการอ่านค่า Query ตัวนี้และฟิลเตอร์สินค้าในสเตปถัดไป

## อ้างอิง
- เอกสารข้อกำหนดระบบ (SRS) Phase 1: [ref.txt](file:///Users/tanchonl/Documents/trustlab/trustlab/ref.txt)
- ภาพ Mockup UX/UI หน้าแรก: Mockup A.1
