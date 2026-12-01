# โครงสร้างโปรเจกต์ (Project Structure)

> อัปเดตล่าสุด: 2 สิงหาคม 2569 — เขียนใหม่ทั้งหมดจากการอ่านโค้ดจริงในโฟลเดอร์นี้

## สิ่งสำคัญที่ต้องเข้าใจก่อน

โปรเจกต์นี้ **มีแค่ฝั่ง Frontend เท่านั้น** เป็นแอป Next.js (App Router) ตัวเดียว ไม่มีโค้ดฝั่ง Backend, ไม่มี Django, ไม่มี PostgreSQL, ไม่มี `app/api/` route handler ใด ๆ อยู่ในเรโปนี้เลย (ตรวจสอบได้ด้วยคำสั่ง `find app -iname "route.ts"` ซึ่งไม่พบผลลัพธ์)

ข้อมูลทั้งหมดที่แอปแสดงผลมาจาก **บริการภายนอก (external backend)** ที่เรียกผ่าน `lib/api.ts` ไปยัง URL ที่กำหนดในตัวแปรสภาพแวดล้อม `NEXT_PUBLIC_API_URL` (ค่า default คือ `http://localhost/trust_backend` ถ้าไม่ได้ตั้งค่าไว้) จากคอมเมนต์ในไฟล์เอกสารเก่า (`ROADMAP.md`, `walkthrough.md`) พอเดาได้ว่า backend จริงเป็น PHP (Vanilla PHP + MySQL รันบน XAMPP) แต่โค้ดฝั่งนั้น**ไม่ได้อยู่ในเรโปนี้** จึงไม่สามารถยืนยันโครงสร้างไฟล์ฝั่ง backend ได้ 100% — เอกสารชุดก่อนหน้า (เวอร์ชัน 2569-07-29) อ้างอิงพาธ `/Applications/XAMPP/xamppfiles/htdocs/trust_backend/...` ซึ่งเป็นเครื่องของผู้พัฒนาคนเดิม ไม่ใช่ส่วนหนึ่งของโปรเจกต์นี้ เอกสารฉบับนี้จึงพูดถึงเฉพาะฝั่ง Frontend เท่านั้น

## โครงสร้างโฟลเดอร์ (Directory Tree)

```text
trustlab/                              # โฟลเดอร์รากของโปรเจกต์ Next.js
├── app/                                # App Router — จุดรวมทุกหน้าเว็บ (routing)
│   ├── layout.tsx                      # Root layout ของทั้งแอป (โหลดฟอนต์ Inter, ตั้ง <html lang="th">)
│   ├── globals.css                     # Tailwind directives + utility class ที่ใช้ร่วมกัน (เช่น .container-custom)
│   ├── favicon.ico
│   │
│   ├── (public)/                       # Route Group — หน้าเว็บสาธารณะ (ไม่มีชื่อโฟลเดอร์ปรากฏใน URL)
│   │   ├── layout.tsx                  # Layout ครอบหน้าเว็บสาธารณะทั้งหมด (แค่ div wrapper บาง ๆ)
│   │   ├── page.tsx                    # หน้าแรก "/" — ประกอบ Header + HeroBanner + ... + Footer
│   │   ├── about/page.tsx              # "/about" — เกี่ยวกับบริษัท (เนื้อหา static)
│   │   ├── services/page.tsx           # "/services" — แพ็กเกจ/อัตราค่าบริการ (เนื้อหา static)
│   │   ├── authentication-process/page.tsx  # "/authentication-process" — ขั้นตอนตรวจสอบ (static)
│   │   ├── partner/page.tsx            # "/partner" — สมัครพาร์ทเนอร์ (มีฟอร์ม POST public/partners)
│   │   ├── contact/page.tsx            # "/contact" — ฟอร์มติดต่อ (มีฟอร์ม POST public/contacts)
│   │   ├── booking/page.tsx            # "/booking" — ฟอร์มจองคิวออนไลน์ 8 ขั้นตอน (มี API หลายจุด)
│   │   ├── verify/page.tsx             # "/verify" — ตรวจสอบใบรับรองแบบสาธารณะ (ไม่ต้อง login)
│   │   └── pos-display/page.tsx        # "/pos-display" — จอแสดงยอดเงินฝั่งลูกค้าหน้าร้าน (รับข้อมูลผ่าน BroadcastChannel จาก walk-in)
│   │
│   ├── login/page.tsx                  # "/login" — หน้า login ของแอดมิน/พนักงานหลังบ้าน
│   │
│   ├── authenzs/administator/          # ⚠️ Route Group ของระบบแอดมิน — ชื่อโฟลเดอร์สะกดผิดตั้งใจ (ดูหัวข้อด้านล่าง)
│   │   ├── layout.tsx                  # Layout หลักของแอดมิน: เช็ค token ใน localStorage, Sidebar, ToastContext
│   │   ├── dashboard/page.tsx          # "/authenzs/administator/dashboard" — สรุป KPI ภาพรวม
│   │   ├── walk-in/page.tsx            # หน้ารับงานลูกค้า Walk-in (ไฟล์ใหญ่ที่สุดในโปรเจกต์ ~2,167 บรรทัด)
│   │   ├── booking/page.tsx            # รายการจองคิวออนไลน์ที่ลูกค้าจองมา + ปุ่ม "รับเครื่องเปิดบิล"
│   │   ├── jobs/page.tsx               # รายการงานตรวจทั้งหมด + ปรับสถานะ/บันทึกผลตรวจ
│   │   ├── queue/page.tsx              # กระดานคิวที่กำลังรอ/กำลังตรวจ
│   │   ├── auth/progress/page.tsx      # งานที่สถานะ in_progress เท่านั้น
│   │   ├── auth/completed/page.tsx     # งานที่สถานะ completed เท่านั้น
│   │   ├── auth/certificates/page.tsx  # จัดการใบรับรอง (ไฟล์ใหญ่อันดับ 2 ~1,080 บรรทัด): พิมพ์/ส่ง/คัดลอกลิงก์/ระงับ
│   │   ├── auth/qr/page.tsx            # สร้างตัวอย่างสติกเกอร์ QR (ฝั่ง UI ล้วน ๆ ไม่เรียก API จริง)
│   │   ├── customers/page.tsx          # รายชื่อลูกค้า — ⚠️ ปัจจุบันแสดงข้อมูล mock ที่ hardcode ไว้ ไม่ได้ผูกกับผลจาก API จริง
│   │   ├── membership/page.tsx         # เครดิตสมาชิก + ประวัติธุรกรรม + เติมเครดิต
│   │   ├── contacts/page.tsx           # ข้อความติดต่อ + ใบสมัครพาร์ทเนอร์ (2 แท็บ)
│   │   ├── reports/page.tsx            # รายงานสรุปประจำวัน
│   │   ├── analytics/page.tsx          # กราฟสัดส่วนหมวดหมู่สินค้า — ⚠️ ตัวเลขเป็นค่า hardcode ทั้งหมด ไม่เรียก API
│   │   └── settings/
│   │       ├── pricing/page.tsx        # CRUD บริการ (services) และแบรนด์ (brands)
│   │       ├── users/page.tsx          # CRUD พนักงาน/สิทธิ์การเข้าถึง
│   │       └── system/page.tsx         # หน้าแสดงค่าคอนฟิกระบบ (อ่านอย่างเดียว)
│   │
│   └── trustlabcam/                    # แอปกล้องมือถือสำหรับพนักงานถ่ายภาพสินค้าหน้าร้าน (mobile-first, max-w-md)
│       ├── layout.tsx                  # Layout + ToastContext แยกต่างหากจากแอดมิน (คนละ Context กัน)
│       ├── page.tsx                    # "/trustlabcam" — หน้า login (แยกจาก /login)
│       ├── jobs/page.tsx               # รายการงานที่จองไว้วันนี้ (ดึงจาก bookings/today)
│       └── jobs/[jobId]/page.tsx       # หน้าใช้กล้องเว็บถ่ายรูปสินค้าและอัปโหลดเข้าใบจอง (สูงสุด 20 รูป/งาน)
│
├── components/
│   ├── public/                         # คอมโพเนนต์ใช้เฉพาะฝั่งเว็บสาธารณะ
│   │   ├── Header.tsx                  # เมนูบนสุด + ตัวสลับภาษา TH/EN (เก็บค่าไว้ใน localStorage คีย์ "lang")
│   │   ├── Footer.tsx                  # ท้ายเว็บ 4 คอลัมน์ + ลิงก์ /privacy-policy และ /terms (⚠️ ยังไม่มีหน้าเหล่านี้จริง)
│   │   ├── HeroBanner.tsx              # แบนเนอร์ใหญ่หน้าแรก
│   │   ├── WhyTrustLab.tsx             # เหตุผลที่ควรเลือกใช้บริการ
│   │   ├── CheckpointsCarousel.tsx     # สไลด์โชว์จุดตรวจสอบ 100+ จุด
│   │   ├── ProcessSteps.tsx            # ขั้นตอนตรวจสอบ 5 ขั้น
│   │   ├── BrandsProducts.tsx          # รายชื่อแบรนด์ + ตัวกรองค้นหา
│   │   └── TrusteeSection.tsx          # รีวิว/พันธมิตร
│   └── ui/
│       └── Button.tsx                  # ปุ่มใช้ซ้ำได้ (variant/size ต่าง ๆ) — ⚠️ ไม่มีหน้าใดในโปรเจกต์ import ไปใช้จริง (dead code)
│
├── lib/
│   ├── api.ts                          # หัวใจการเชื่อมต่อ backend ภายนอก: api.get/post/put/delete + แนบ Bearer token + จัดการ 401
│   └── utils.ts                        # ฟังก์ชัน cn() รวม className (ใช้เฉพาะใน Button.tsx ที่ไม่มีใครเรียกใช้)
│
├── docs/                                # โฟลเดอร์เอกสาร (ที่คุณกำลังอ่านอยู่)
│   ├── modules/                        # บันทึกเชิงประวัติศาสตร์ของแต่ละโมดูล (ไม่ได้อัปเดตให้ตรงโค้ดปัจจุบันเสมอ)
│   ├── requirements/                   # ข้อกำหนดของฟอร์ม Walk-in ที่เคยรวบรวมไว้
│   └── sql.md                          # SQL schema ของตารางราคา/สมาชิก (คาดว่าใช้กับฐานข้อมูลฝั่ง backend ภายนอก — ไม่มีฐานข้อมูลจริงในเรโปนี้)
│
├── public/                              # Static asset: โลโก้, รูปภาพ hero, ไฟล์ trustlab_db.sql, เอกสาร PDF/DOCX อ้างอิงสเปกเดิม
├── app/globals.css                      # (ระบุซ้ำเพื่อความชัดเจน) กำหนด Tailwind layer และ utility class กลาง
├── next.config.ts                       # อนุญาตโหลดรูปจาก domain "localhost" และ "images.unsplash.com"
├── tailwind.config.js                   # ตั้งค่า content path (app/**, components/**) และฟอนต์ Inter
├── tsconfig.json                        # ตั้ง path alias "@/*" ให้ชี้ไปที่ root ของโปรเจกต์
├── package.json                         # รายการ dependency และ script (dev/build/start/lint)
├── .env.production                      # เก็บค่า NEXT_PUBLIC_API_URL สำหรับ production (ไม่เปิดอ่านค่าจริงในเอกสารนี้)
├── ROADMAP.md, implementation_plan.md, walkthrough.md  # บันทึกแผนงาน/สรุปงานที่ผ่านมา (มีเนื้อหาอ้างอิงถึง backend PHP ที่ไม่ได้อยู่ในเรโปนี้)
├── ref.txt                              # เอกสาร SRS (Software Requirement Spec) ฉบับตั้งต้นของทั้งโปรเจกต์ Phase 1
└── Summary/summary.md                   # บันทึกสรุปงานรายวันเก่า (6 ก.ค. 2569)
```

## จุดที่ควรสังเกตเป็นพิเศษ

### 1. เส้นทาง Admin ถูกตั้งชื่อให้ "อ่านยาก" โดยตั้งใจ

โฟลเดอร์ `app/authenzs/administator/` สะกดผิดทั้งคำว่า `authens` (เขียนเป็น `authenzs`) และ `administrator` (เขียนเป็น `administator`) การสะกดผิดแบบนี้ไม่ใช่ typo โดยบังเอิญ เพราะไฟล์ `app/authenzs/administator/settings/system/page.tsx` มีข้อความในหน้า UI ระบุตรง ๆ ว่า:

```
การปกป้องเส้นทางหลังบ้าน (Admin Path Cloaking)  →  เปิดใช้งาน (Active)
พิกัดความปลอดภัยที่เปิดใช้อยู่ (Cloaked Slug)     →  /authenzs/administator
```

หมายความว่าทีมพัฒนาตั้งใจใช้ "ชื่อ URL ที่เดายาก" เป็นมาตรการความปลอดภัยแบบหนึ่ง (security by obscurity) แทนที่จะพึ่ง middleware หรือระบบยืนยันสิทธิ์ฝั่งเซิร์ฟเวอร์ ซึ่งเป็นมาตรการที่ **อ่อนแอมาก** เพราะเส้นทางนี้ถูกส่งไปให้ browser ของทุกคนที่เข้าเว็บอยู่ดี ใครก็เปิด view-source หรือดู network request แล้วเจอ path นี้ได้ทันที (ดูรายละเอียดเพิ่มใน `docs/RISKS_AND_ISSUES.md`)

### 2. ไม่มี middleware.ts ในโปรเจกต์

ตรวจสอบแล้วไม่พบไฟล์ `middleware.ts` ที่ root ของโปรเจกต์ หมายความว่าการป้องกันเส้นทางแอดมิน (auth guard) ทำอยู่แค่ใน `app/authenzs/administator/layout.tsx` ด้วย client-side JavaScript (เช็ค `localStorage.getItem('token')` ใน `useEffect`) เท่านั้น — ไม่มีการตรวจสอบฝั่งเซิร์ฟเวอร์ก่อนส่ง HTML/JS bundle ของหน้าแอดมินออกไปให้ browser เลย

### 3. โค้ดที่ไม่ได้ใช้งานจริง (dead code)

- `components/ui/Button.tsx` และ `lib/utils.ts` (ฟังก์ชัน `cn`) ถูกสร้างไว้แต่ไม่มีหน้าไหนใน `app/` import ไปใช้เลย (ทุกหน้าเขียน `className` แบบ inline string ยาว ๆ เอง)
- `app/authenzs/administator/customers/page.tsx` เรียก `api.get('jobs')` แต่ไม่ได้ใช้ผลลัพธ์เลย แล้วแสดงข้อมูลลูกค้าจาก array ที่ hardcode ไว้ในโค้ด 2 รายการ
- `app/authenzs/administator/analytics/page.tsx` ไม่เรียก API ใด ๆ เลย ตัวเลขกราฟเป็นค่าคงที่ (75% / 15% / 10%) ที่เขียนตรง ๆ ในไฟล์

### 4. หน้าที่ Footer ลิงก์ไปแต่ยังไม่มีจริง

`components/public/Footer.tsx` มีลิงก์ไปที่ `/privacy-policy` และ `/terms` แต่ในโฟลเดอร์ `app/(public)/` ไม่มีโฟลเดอร์ `privacy-policy/` หรือ `terms/` อยู่จริง กดแล้วจะเจอหน้า 404 ของ Next.js
