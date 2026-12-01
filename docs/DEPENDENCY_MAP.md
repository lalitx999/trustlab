# แผนภาพความเชื่อมโยงของไฟล์ (Dependency Map)

> อัปเดตล่าสุด: 2 สิงหาคม 2569 — เขียนใหม่จากการไล่ดู `import` จริงในทุกไฟล์ของ `app/` และ `components/`

เอกสารนี้อธิบายว่าไฟล์ไหนเรียกใช้ไฟล์ไหนในเรโปนี้ (frontend ล้วน ๆ) แล้วปลายทางสุดท้ายของทุกสายคือการยิง HTTP ไปหา backend ภายนอกผ่าน `lib/api.ts`

## จุดเริ่มต้นของแอป (Entry Points)

Next.js App Router ไม่มี entry point เดียวแบบ `index.js` ทั่วไป แต่มี "จุดเริ่ม" 3 กลุ่มตาม route:

1. **`app/layout.tsx`** — root layout ที่ครอบทุกหน้าในเว็บ (โหลดฟอนต์ Inter และไฟล์ `globals.css`)
2. **`app/(public)/page.tsx`** ("/") — จุดเริ่มของฝั่งลูกค้าทั่วไป
3. **`app/login/page.tsx`** ("/login") และ **`app/trustlabcam/page.tsx`** ("/trustlabcam") — จุดเริ่มของฝั่งพนักงาน (ต้อง login ก่อนเข้าใช้หน้าอื่น)

## ไดอะแกรมความสัมพันธ์ (ภาพรวม)

```text
app/layout.tsx  (root: font + globals.css)
   │
   ├── app/(public)/layout.tsx
   │      │
   │      ├── app/(public)/page.tsx  ("/")
   │      │      ├── components/public/Header.tsx
   │      │      ├── components/public/HeroBanner.tsx
   │      │      ├── components/public/WhyTrustLab.tsx
   │      │      ├── components/public/CheckpointsCarousel.tsx
   │      │      ├── components/public/ProcessSteps.tsx
   │      │      ├── components/public/BrandsProducts.tsx
   │      │      ├── components/public/TrusteeSection.tsx
   │      │      └── components/public/Footer.tsx
   │      │
   │      ├── app/(public)/about/page.tsx        → Header, Footer (เนื้อหา static ไม่เรียก API)
   │      ├── app/(public)/services/page.tsx     → Header, Footer (เนื้อหา static)
   │      ├── app/(public)/authentication-process/page.tsx → Header, Footer, ProcessSteps
   │      ├── app/(public)/contact/page.tsx      → Header, Footer → lib/api.ts (POST public/contacts)
   │      ├── app/(public)/partner/page.tsx      → Header, Footer → lib/api.ts (POST public/partners)
   │      ├── app/(public)/booking/page.tsx      → Header, Footer → lib/api.ts (GET/POST bookings, membership-pricing, brands/pricing, customer-lookup)
   │      ├── app/(public)/verify/page.tsx       → Header → lib/api.ts (import API_BASE_URL) → fetch() ตรง (GET public/verify/{id})
   │      └── app/(public)/pos-display/page.tsx  → lib/api.ts (import API_BASE_URL) → รับข้อมูลผ่าน BroadcastChannel (ไม่ใช่ HTTP)
   │
   ├── app/login/page.tsx  ("/login") → lib/api.ts (POST auth/login) → บันทึก token/user ใน localStorage → redirect ไป /authenzs/administator/walk-in
   │
   ├── app/authenzs/administator/layout.tsx  (เช็ค token, ToastContext, Sidebar)
   │      │
   │      ├── dashboard/page.tsx           → lib/api.ts (GET jobs)
   │      ├── walk-in/page.tsx             → lib/api.ts (GET/POST jobs, bookings, customers, members/credit, certificates, brands/pricing, membership-pricing)
   │      ├── booking/page.tsx             → lib/api.ts (GET bookings) → router.push ไป walk-in พร้อม query string
   │      ├── jobs/page.tsx                → lib/api.ts (GET/PUT jobs)
   │      ├── queue/page.tsx               → lib/api.ts (GET jobs)
   │      ├── auth/progress/page.tsx       → lib/api.ts (GET jobs, filter client-side)
   │      ├── auth/completed/page.tsx      → lib/api.ts (GET jobs, filter client-side)
   │      ├── auth/certificates/page.tsx   → lib/api.ts (GET/POST jobs, certificates/*) + fetch() ตรง (pdf, public/verify)
   │      ├── auth/qr/page.tsx             → (ไม่เรียก API — เป็น UI จำลองเท่านั้น)
   │      ├── customers/page.tsx           → lib/api.ts (GET jobs แต่ไม่ใช้ผลลัพธ์จริง)
   │      ├── membership/page.tsx          → lib/api.ts (GET members, members/transactions, customers/search, POST members/credit)
   │      ├── contacts/page.tsx            → lib/api.ts (GET/PUT/DELETE contacts, partners)
   │      ├── reports/page.tsx             → lib/api.ts (GET reports/daily)
   │      ├── analytics/page.tsx           → (ไม่เรียก API — ตัวเลข hardcode)
   │      └── settings/
   │             ├── pricing/page.tsx      → lib/api.ts (CRUD services, brands)
   │             ├── users/page.tsx        → lib/api.ts (CRUD users)
   │             └── system/page.tsx       → lib/api.ts (import API_BASE_URL มาแสดงผลอย่างเดียว)
   │
   └── app/trustlabcam/layout.tsx  (ToastContext แยกต่างหาก)
          │
          ├── page.tsx                    → lib/api.ts (POST auth/login)
          ├── jobs/page.tsx                → lib/api.ts (GET bookings/today)
          └── jobs/[jobId]/page.tsx        → lib/api.ts (GET bookings/{id}, bookings/{id}/photos, POST bookings/{id}/photos)

ทุกเส้นทางข้างบนที่เรียก lib/api.ts
   │
   ▼
lib/api.ts → fetch() → `${API_BASE_URL}/${endpoint}` → backend ภายนอก (ไม่อยู่ในเรโปนี้)
```

## ไฟล์ที่ถูก import บ่อยที่สุด (Hub Files)

| ไฟล์ | ถูก import จากกี่ไฟล์ (โดยประมาณ) | บทบาท |
| :--- | :--- | :--- |
| `lib/api.ts` | เกือบทุกหน้าที่มี `'use client'` และต้องคุยกับ backend (มากกว่า 25 ไฟล์) | จุดรวมการยิง HTTP ทั้งหมดของแอป |
| `components/public/Header.tsx` | ทุกหน้าใน `app/(public)/*` | เมนูนำทาง + ตัวสลับภาษา |
| `components/public/Footer.tsx` | เกือบทุกหน้าใน `app/(public)/*` | ท้ายเว็บ |
| `app/authenzs/administator/layout.tsx` (export `useToast`) | ทุกหน้าใน `app/authenzs/administator/*` ที่ import `{ useToast } from '../layout'` หรือ `'../../layout'` | ระบบแจ้งเตือน Toast แบบ Context ใช้ร่วมกันทั้งโซนแอดมิน |
| `app/trustlabcam/layout.tsx` (export `useCamToast`) | ทุกหน้าใน `app/trustlabcam/*` | ระบบ Toast แยกต่างหากเฉพาะแอปกล้อง (คนละ Context กับแอดมิน ไม่ share กัน) |

## ไฟล์ที่แทบไม่มีใคร import (Isolated / Dead)

- `components/ui/Button.tsx` และ `lib/utils.ts` — ไม่มีไฟล์ใน `app/` import เข้าไปใช้เลยแม้แต่ไฟล์เดียว มีแค่ `Button.tsx` เองที่ import `cn` จาก `lib/utils.ts` มาใช้ในตัวมันเอง

## ความสัมพันธ์ข้ามหน้าแบบพิเศษ (Cross-page Communication ที่ไม่ใช่ import ปกติ)

1. **`walk-in/page.tsx` → `pos-display/page.tsx`**: ไม่ได้เชื่อมกันด้วย import แต่สื่อสารกันผ่าน `BroadcastChannel('pos_display_channel')` และ `localStorage` (คีย์ `last_pos_state`) — เปิดสองแท็บพร้อมกัน แท็บ walk-in จะ post ข้อมูลราคา/สถานะการชำระเงินให้แท็บ pos-display อัปเดตแบบเรียลไทม์โดยไม่ต้องผ่าน backend เลย
2. **`admin/booking/page.tsx` → `walk-in/page.tsx`**: เชื่อมกันด้วย `router.push()` พร้อม query string (`booking_id`, `phone`, `name`, `category`, `brand`, `model`, `service`) ไม่ใช่ import — เมื่อกด "รับเครื่องเปิดบิล" จากรายการจอง จะ redirect ไปหน้า walk-in พร้อม prefill ข้อมูลจาก query params
3. **`trustlabcam/jobs/[jobId]/page.tsx` → `walk-in/page.tsx`**: เชื่อมกันทางอ้อมผ่าน backend เท่านั้น — พนักงานถ่ายรูปจากมือถือ (`trustlabcam`) อัปโหลดเข้า `bookings/{id}/photos`, ฝั่ง `walk-in/page.tsx` มี polling ทุก 5 วินาที (`setInterval`) คอยดึงรูปใหม่จาก endpoint เดียวกันมาแสดง ถ้ามี query `?booking_id=` อยู่ในหน้า walk-in
