# รายการ API ที่หน้าเว็บนี้เรียกใช้ (API Endpoints)

> อัปเดตล่าสุด: 2 สิงหาคม 2569 — เขียนใหม่ทั้งหมดจากการ grep หา `api.get(`, `api.post(`, `api.put(`, `api.delete(` และ `fetch(` ทุกจุดในโฟลเดอร์ `app/` และ `components/`

## อ่านก่อน: นี่ไม่ใช่ backend ของเรโปนี้

เอกสารนี้ **ไม่ได้บอกว่าเรโปนี้มี API endpoint เหล่านี้อยู่จริง** เพราะเรโปนี้เป็น Next.js frontend ล้วน ๆ ไม่มี `app/api/*/route.ts` เลยสักไฟล์ (ตรวจสอบด้วย `find app -iname "route.ts"` แล้วไม่เจอผลลัพธ์)

สิ่งที่เอกสารนี้ทำคือ **ไล่ดูทุกจุดในโค้ด frontend ที่เรียกออกไปหา backend ภายนอก** ผ่านฟังก์ชัน `api.get/post/put/delete` ใน `lib/api.ts` (หรือใช้ `fetch()` ตรง ๆ ในบางจุด) แล้วสรุปว่าแต่ละหน้าคาดหวังให้ backend ภายนอกมี endpoint อะไรบ้าง

Base URL มาจากตัวแปรสภาพแวดล้อม:

```ts
// lib/api.ts บรรทัดที่ 3
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost/trust_backend';
```

พูดง่าย ๆ คือ ถ้าไม่ตั้งค่า `NEXT_PUBLIC_API_URL` ไว้ (เช่นตอนรัน `npm run dev` โดยไม่มี `.env.local`) แอปจะพยายามยิง request ไปที่ `http://localhost/trust_backend/...` ทันที ซึ่งหมายถึงเซิร์ฟเวอร์ PHP บนเครื่อง localhost ของนักพัฒนา (จาก path ที่เห็นในเอกสารเก่าอย่าง `ROADMAP.md` คาดว่าคือ Apache/XAMPP) ส่วนไฟล์ `.env.production` ในเรโปนี้มีการตั้งค่า `NEXT_PUBLIC_API_URL` ไว้จริง (ไม่เปิดเผยค่าในเอกสารนี้ตามนโยบายไฟล์ secrets)

ทุก request ที่ผ่าน `api.get/post/put/delete` จะถูกแนบ header `Authorization: Bearer <token>` อัตโนมัติถ้ามี token อยู่ใน `localStorage` (คีย์ `token`) และถ้า backend ตอบกลับ status `401` ระบบจะล้าง `token`/`user` ออกจาก localStorage แล้ว redirect ไปหน้า `/login` ทันที (ดูรายละเอียดใน `lib/api.ts` และ `docs/DATA_FLOW.md`)

ไฟล์ `docs/sql.md` มี schema ตาราง `brand_pricing`, `membership_levels`, `service_types`, `credit_topup_tiers` ที่ดูสอดคล้องกับ endpoint `brands/pricing`, `membership-pricing`, `services` ด้านล่าง — น่าจะเป็นเอกสารอ้างอิงโครงสร้างข้อมูลของ backend ภายนอก แต่ก็เป็นแค่ไฟล์ `.sql` เฉย ๆ ไม่มีฐานข้อมูลจริงรันอยู่ในเรโปนี้

---

## 1. ระบบยืนยันตัวตน (Authentication)

| Method | Path | เรียกจากไฟล์ | ใช้ทำอะไร |
| :--- | :--- | :--- | :--- |
| POST | `auth/login` | `app/login/page.tsx`, `app/trustlabcam/page.tsx` | ส่ง `username`/`password` เพื่อขอ `token` + `user` กลับมา แล้วเก็บลง `localStorage` |

## 2. งานตรวจสอบสินค้า (Jobs)

| Method | Path | เรียกจากไฟล์ | ใช้ทำอะไร |
| :--- | :--- | :--- | :--- |
| GET | `jobs` | `dashboard/page.tsx`, `jobs/page.tsx`, `queue/page.tsx`, `customers/page.tsx` (เรียกแต่ไม่ใช้ผล), `auth/progress/page.tsx` (กรอง `status === 'in_progress'`), `auth/completed/page.tsx` (กรอง `status === 'completed'`), `auth/certificates/page.tsx`, `walk-in/page.tsx` (`fetchRecentSales`) | ดึงรายการงานตรวจทั้งหมด แต่ละหน้านำไป filter/แสดงผลต่างกันเองฝั่ง client |
| POST | `jobs` | `walk-in/page.tsx` (`handleCreateJob`) | สร้างงานตรวจใหม่จากการรับลูกค้า Walk-in พร้อม payload ลูกค้า/สินค้า/ราคา/รูปภาพ |
| PUT | `jobs/{id}` | `jobs/page.tsx` | อัปเดตสถานะงาน (`pending → in_progress → completed`) และบันทึกผลตรวจ (`result: authentic/fake/inconclusive`) |

## 3. ใบรับรองสินค้า (Certificates)

| Method | Path | เรียกจากไฟล์ | ใช้ทำอะไร |
| :--- | :--- | :--- | :--- |
| POST | `certificates` | `auth/certificates/page.tsx` (ออกย้อนหลัง), `walk-in/page.tsx` (ออกตอนสร้างงานถ้าเลือกแพ็กเกจมีใบรับรอง) | สร้างใบรับรองใหม่ผูกกับ `job_id` |
| GET | `certificates/{id}/send-logs` | `auth/certificates/page.tsx` | ดึงประวัติการส่งใบรับรองให้ลูกค้า (Email/LINE) ของใบรับรองนั้น |
| POST | `certificates/{id}/send` | `auth/certificates/page.tsx` (`confirmSend`) | ส่งใบรับรองให้ลูกค้าทาง Email หรือ LINE พร้อม `method` และ `recipient` |
| POST | `certificates/{id}/revoke` | `auth/certificates/page.tsx` (`confirmRevoke`) | ระงับ/ยกเลิกใบรับรอง พร้อมเหตุผล (`reason`) |
| POST | `certificates/{id}/expire` | `auth/certificates/page.tsx` (`handleExpireCert`) | เปลี่ยนสถานะใบรับรองเป็นหมดอายุ |
| GET | `certificates/{id}/pdf` | `auth/certificates/page.tsx` (ใช้ `fetch()` ตรง ๆ ไม่ผ่าน `api.*`, ดาวน์โหลดเป็น Blob แล้วสั่งพิมพ์ผ่าน hidden iframe), `app/(public)/verify/page.tsx` (`window.open` เปิดแท็บใหม่) | ดาวน์โหลด/แสดงไฟล์ PDF ของใบรับรอง |
| GET | `public/verify/{id}` | `app/(public)/verify/page.tsx` (ใช้ `fetch()` ตรง ๆ), `auth/certificates/page.tsx` (ดึงรูปสินค้าประกอบใบรับรองมาแสดง) | endpoint สาธารณะ ไม่ต้อง login คืนสถานะ `authentic` / `revoked` / `expired` พร้อมรายละเอียดสินค้า |

## 4. การจองคิว (Bookings)

| Method | Path | เรียกจากไฟล์ | ใช้ทำอะไร |
| :--- | :--- | :--- | :--- |
| GET | `bookings` | `admin/booking/page.tsx`, `walk-in/page.tsx` (`loadBookingData` เมื่อมี `?booking_id=` ใน URL) | ดึงรายการจองทั้งหมด แล้ว filter หา booking ที่ตรงกันฝั่ง client |
| POST | `bookings` | `app/(public)/booking/page.tsx` (`handleFormSubmit`) | สร้างรายการจองใหม่จากฟอร์มจองคิวสาธารณะ 8 ขั้นตอน |
| GET | `bookings/today` | `app/trustlabcam/jobs/page.tsx` | ดึงรายการจองของวันนี้ให้พนักงานถ่ายรูปเลือกงาน |
| GET | `bookings/{id}` | `app/trustlabcam/jobs/[jobId]/page.tsx` | ดึงรายละเอียดงานจองหนึ่งรายการ |
| GET | `bookings/{id}/photos` | `app/trustlabcam/jobs/[jobId]/page.tsx`, `walk-in/page.tsx` (polling ทุก 5 วินาที เมื่อมี `?booking_id=`) | ดึงรายการรูปที่อัปโหลดไว้แล้วของงานจองนั้น |
| POST | `bookings/{id}/photos` | `app/trustlabcam/jobs/[jobId]/page.tsx` (`handleUploadAll`) | อัปโหลดรูปถ่าย (base64 array) ที่ถ่ายจากกล้องมือถือเข้าไปในงานจอง |

## 5. ลูกค้าและสมาชิก (Customers & Members)

| Method | Path | เรียกจากไฟล์ | ใช้ทำอะไร |
| :--- | :--- | :--- | :--- |
| GET | `customers/search` | `membership/page.tsx` (ค้นด้วย `phone`), `walk-in/page.tsx` (`handleSearchCustomer` ค้นด้วย `q`, และค้นด้วย `phone` ตอนโหลดข้อมูลจาก booking) | ค้นหาลูกค้าเดิมด้วยเบอร์โทร/ชื่อ |
| POST | `customers` | `walk-in/page.tsx` (`handleCreateJob` เมื่อเป็นลูกค้าใหม่) | สร้างข้อมูลลูกค้าใหม่ |
| GET | `public/customer-lookup` | `app/(public)/booking/page.tsx` (`handleReturningLookup`) | endpoint สาธารณะ ค้นหาลูกค้าเดิมด้วยเบอร์โทรตอนจองคิวออนไลน์ เพื่อดึงระดับสมาชิก/ส่วนลด |
| GET | `members` | `membership/page.tsx` | รายชื่อสมาชิกทั้งหมดพร้อมยอดเครดิตคงเหลือ |
| GET | `members/transactions` | `membership/page.tsx` | ประวัติการเติม/หักเครดิตทั้งหมด |
| POST | `members/credit` | `membership/page.tsx` (เติมเครดิตผ่านโมดัล), `walk-in/page.tsx` (เติม/หักเครดิตอัตโนมัติเมื่อขายแพ็กเกจ Credit Top-up หรือเลือกจ่ายด้วยเครดิต) | บวก (`type: add`) หรือหัก (`type: deduct`) เครดิตสะสมของลูกค้า |

## 6. ข้อมูลตั้งต้นระบบและราคา (Master Data & Pricing)

| Method | Path | เรียกจากไฟล์ | ใช้ทำอะไร |
| :--- | :--- | :--- | :--- |
| GET | `services` | `settings/pricing/page.tsx` | ดึงตารางบริการทั้งหมด |
| POST | `services` | `settings/pricing/page.tsx` | เพิ่มบริการใหม่ |
| PUT | `services/{id}` | `settings/pricing/page.tsx` | แก้ไขบริการ |
| DELETE | `services/{id}` | `settings/pricing/page.tsx` | ลบบริการ |
| GET | `brands` | `settings/pricing/page.tsx` | ดึงรายชื่อแบรนด์ที่รองรับตรวจสอบ |
| POST | `brands` | `settings/pricing/page.tsx` | เพิ่มแบรนด์ใหม่ |
| DELETE | `brands/{id}` | `settings/pricing/page.tsx` | ลบแบรนด์ |
| GET | `brands/pricing?category=&brand=` | `app/(public)/booking/page.tsx`, `walk-in/page.tsx` | ดึงราคาตรวจสอบตามหมวดหมู่+แบรนด์ (แยกราคา general/silver/platinum/partner) — ตรงกับตาราง `brand_pricing` ใน `docs/sql.md` |
| GET | `membership-pricing` | `app/(public)/booking/page.tsx`, `walk-in/page.tsx` | ดึงตารางส่วนลด/ราคาใบรับรองแยกตามระดับสมาชิก — ตรงกับตาราง `membership_levels` ใน `docs/sql.md` |

## 7. ผู้ใช้งานระบบ (Users / Staff)

| Method | Path | เรียกจากไฟล์ | ใช้ทำอะไร |
| :--- | :--- | :--- | :--- |
| GET | `users` | `settings/users/page.tsx` | รายชื่อพนักงาน/ผู้ใช้งานระบบหลังบ้าน |
| POST | `users` | `settings/users/page.tsx` | เพิ่มพนักงานใหม่ (role: front/expert/manager/admin) |
| PUT | `users/{id}` | `settings/users/page.tsx` | แก้ไขข้อมูล/รหัสผ่านพนักงาน |
| DELETE | `users/{id}` | `settings/users/page.tsx` | ลบ/ระงับพนักงาน |

## 8. รายงาน (Reports)

| Method | Path | เรียกจากไฟล์ | ใช้ทำอะไร |
| :--- | :--- | :--- | :--- |
| GET | `reports/daily` | `reports/page.tsx` | สรุปตัวเลขงานตรวจของวัน (ทั้งหมด/เสร็จแล้ว/ของแท้/ของปลอม) |

## 9. ข้อความติดต่อและใบสมัครพาร์ทเนอร์ (Contacts & Partners)

| Method | Path | เรียกจากไฟล์ | ใช้ทำอะไร |
| :--- | :--- | :--- | :--- |
| GET | `contacts` | `contacts/page.tsx` | รายการข้อความติดต่อจากหน้าเว็บสาธารณะ |
| PUT | `contacts/{id}` | `contacts/page.tsx` (`handleMarkContactRead`) | เปลี่ยนสถานะข้อความเป็น `read` |
| DELETE | `contacts/{id}` | `contacts/page.tsx` | ลบข้อความ |
| GET | `partners` | `contacts/page.tsx` | รายการใบสมัครพาร์ทเนอร์ |
| PUT | `partners/{id}` | `contacts/page.tsx` (`handleUpdatePartnerStatus`) | อนุมัติ (`approved`) หรือปฏิเสธ (`rejected`) ใบสมัคร |
| DELETE | `partners/{id}` | `contacts/page.tsx` | ลบใบสมัคร |
| POST | `public/contacts` | `app/(public)/contact/page.tsx` | endpoint สาธารณะ บันทึกฟอร์มติดต่อจากหน้าเว็บ |
| POST | `public/partners` | `app/(public)/partner/page.tsx` | endpoint สาธารณะ บันทึกฟอร์มสมัครพาร์ทเนอร์ |

## 10. อื่น ๆ ที่เรียกแบบไม่ผ่าน `api.*` (เรียก URL ตรง ๆ)

| Method | Path | เรียกจากไฟล์ | ใช้ทำอะไร |
| :--- | :--- | :--- | :--- |
| GET (img) | `public/qrcode?text=...` | `walk-in/page.tsx`, `app/(public)/pos-display/page.tsx` | ใช้เป็น `src` ของ `<img>` ตรง ๆ เพื่อแสดง QR Code PromptPay จำลอง |
| POST (form submit) | `public/invoice/preview` | `walk-in/page.tsx` (`handlePreviewPdf`) | ส่งข้อมูลบิลผ่าน `<form>` HTML จริง (ไม่ใช่ fetch) ไปเปิดหน้าตัวอย่างใบเสร็จ/สลิป PDF ในแท็บใหม่ |

---

## สรุปภาพรวม

- รวมทั้งหมดที่นับได้จากโค้ดจริงมีประมาณ **40 endpoint path ที่แตกต่างกัน** (ไม่รวมการเรียกซ้ำจากหลายหน้า)
- endpoint ที่ขึ้นต้นด้วย `public/` เท่านั้นที่ตั้งใจให้เรียกได้โดยไม่มี token (หน้า `/verify`, `/booking`, `/contact`, `/partner` เป็นหน้าเว็บสาธารณะ)
- endpoint อื่น ๆ ทั้งหมดถูกออกแบบให้ต้องมี `Authorization: Bearer <token>` แนบไปด้วย เพราะ `lib/api.ts` แนบให้อัตโนมัติทุกครั้งที่มี token ใน localStorage — แต่**ฝั่ง frontend ไม่มีทางบังคับ backend ให้ตรวจสอบสิทธิ์จริง** การป้องกันที่แท้จริงต้องอยู่ที่ backend ภายนอกซึ่งไม่มีอยู่ในเรโปนี้ให้ตรวจสอบ
