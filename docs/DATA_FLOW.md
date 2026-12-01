# การไหลของข้อมูล (Data Flow)

> อัปเดตล่าสุด: 2 สิงหาคม 2569 — เขียนใหม่ทั้งหมดโดยไล่โค้ดจริงทีละบรรทัดใน 3 flow ที่สำคัญที่สุดของระบบ

เอกสารนี้เลือกอธิบาย 3 flow ที่เป็นแกนหลักของแอป: **(1)** การ login และการเก็บ token, **(2)** การจองคิวออนไลน์ของลูกค้าทั่วไป, **(3)** การรับงาน Walk-in หน้าร้านของพนักงาน เพราะเป็นเส้นทางที่มีความซับซ้อนและมีการเชื่อม API มากที่สุดในระบบ

---

## Flow 1: การ Login และการเก็บ Token (ใช้ localStorage ล้วน ๆ ไม่มี cookie/session)

ระบบมี**สองจุด login แยกกัน**ที่ทำงานคล้ายกันมาก แต่เป็นคนละหน้า คนละ Context:

- `app/login/page.tsx` — สำหรับพนักงานหลังบ้าน (แอดมิน)
- `app/trustlabcam/page.tsx` — สำหรับพนักงานใช้แอปกล้องมือถือ

ทั้งสองหน้าเรียก endpoint เดียวกันคือ `POST auth/login` ผ่าน `lib/api.ts`

```text
[1. ผู้ใช้กรอก username/password ในฟอร์ม]
       │
       ▼
[2. เรียก api.post('auth/login', { username, password })]
       │  (lib/api.ts: fetchAPI() แนบ Content-Type: application/json
       │   ยังไม่มี token ตอนนี้ จึงยังไม่แนบ Authorization header)
       ▼
[3. ยิง fetch ไปที่ `${API_BASE_URL}/auth/login`]
       │
       ▼ (รอผลตอบกลับจาก backend ภายนอก)
[4. ถ้าสำเร็จ backend ตอบกลับ { data: { token, user } }]
       │
       ▼
[5. หน้าเว็บเก็บค่าไว้ใน localStorage:
       localStorage.setItem('token', response.data.token)
       localStorage.setItem('user', JSON.stringify(response.data.user))]
       │
       ▼
[6. router.push() ไปหน้าเป้าหมาย
       - app/login/page.tsx  → '/authenzs/administator/walk-in'
       - app/trustlabcam/page.tsx → '/trustlabcam/jobs']
```

**การใช้ token ในคำขอถัดไป** — ทุกครั้งที่หน้าใดเรียก `api.get/post/put/delete` ฟังก์ชัน `fetchAPI()` ใน `lib/api.ts` จะอ่าน token จาก `localStorage.getItem('token')` แล้วแนบ header `Authorization: Bearer <token>` ให้อัตโนมัติ (บรรทัด 10-18 ของ `lib/api.ts`)

**การตรวจสอบสิทธิ์เข้าหน้าแอดมิน** — `app/authenzs/administator/layout.tsx` มี `useEffect` ที่ทำงานตอนโหลดหน้าทุกครั้ง เช็คว่ามี `token` ใน localStorage หรือไม่ ถ้าไม่มีก็ `router.push('/login')` ทันที — **นี่คือการป้องกันเดียวที่มี** เป็นแค่ client-side check ไม่มีการตรวจสอบใด ๆ ที่ฝั่งเซิร์ฟเวอร์ก่อนส่งหน้าเว็บออกไป (ไม่มี `middleware.ts` ในโปรเจกต์)

**การหมดอายุ/401** — ถ้า backend ตอบ status `401` กลับมาตอนเรียก API ใด ๆ ก็ตาม (`lib/api.ts` บรรทัด 31-40) ระบบจะล้าง `token`/`user` ออกจาก localStorage แล้ว `window.location.href = '/login'` ทันที (ยกเว้นถ้าอยู่ที่หน้า `/login` อยู่แล้วจะไม่ redirect ซ้ำ)

**การ Logout** — ปุ่ม "Sign out" ใน `app/authenzs/administator/layout.tsx` (`handleSignOut`) แค่ลบ `token`/`user` ออกจาก localStorage แล้ว push ไป `/login` — ไม่มีการแจ้ง backend ว่ามีการ logout เกิดขึ้น (ไม่มีการเรียก API ใด ๆ ตอน logout)

---

## Flow 2: การจองคิวออนไลน์ของลูกค้า (`app/(public)/booking/page.tsx`)

ฟอร์มนี้แบ่งเป็น 8 ขั้นตอน (Step 0-7 บวกหน้าสรุปผล Step 8) ควบคุมด้วย state เดียว `currentStep` ในคอมโพเนนต์เดียวทั้งหมด (ไม่มีการแยกเป็นหลายไฟล์)

```text
[Step 0] เลือกว่าเป็นลูกค้าใหม่หรือลูกค้าเดิม
    │  ถ้าเลือก "ลูกค้าเดิม/สมาชิก" → กรอกเบอร์โทร → handleReturningLookup()
    │       │
    │       ▼
    │  GET public/customer-lookup?phone={phone}   (endpoint สาธารณะ ไม่ต้อง token)
    │       │
    │       ▼
    │  ได้ found=true/false + membership_tier + discount_percent
    │       → เติมชื่อ/เบอร์ลงฟอร์มอัตโนมัติถ้าพบ, ตั้งค่า tierKey ใช้คำนวณราคาต่อ
    │
[Step 1] เลือกสาขา (ปัจจุบันมีสาขาเดียวคือ BKK — Siam Square One)
[Step 2] เลือกแพ็กเกจบริการ (auth_only / auth_cert / add_on)
[Step 3] กรอกข้อมูลติดต่อ (เบอร์โทร, ชื่อ, อีเมล — required ทั้งหมด)
[Step 4] กรอกรายละเอียดสินค้า (หมวดหมู่, แบรนด์, รุ่น, รายละเอียด)
    │
    ▼  useEffect ยิงทุกครั้งที่ category/brand เปลี่ยน:
    │  GET brands/pricing?category={cat}&brand={brand}
    │       → ได้ price_general / price_silver / price_platinum / price_partner
    │  useEffect อีกตัวยิงตอน mount:
    │  GET membership-pricing
    │       → ได้ตาราง discount_percent + cert_price ต่อ tier
    │
    ▼  คำนวณราคาสุทธิฝั่ง client ทั้งหมด (calculateFinalCost()):
    │    - auth_only  = ราคาตรวจ - ส่วนลด
    │    - auth_cert  = ราคาตรวจ + ราคาใบรับรอง - ส่วนลด
    │    - add_on     = ราคาใบรับรองอย่างเดียว
    │
[Step 5] อัปโหลดรูปสินค้า (ใช้ FileReader อ่านเป็น base64 เก็บใน state, ไม่มีการอัปโหลดจริงจนกว่าจะกด submit)
[Step 6] เลือกวันที่/เวลานัดหมาย (ห้ามเลือกวันที่ผ่านมาแล้ว: min={today})
[Step 7] สรุปยอด + แสดง QR PromptPay (รูปภาพ mockup จาก Unsplash ไม่ใช่ QR จริงที่ผูกกับยอดเงิน)
    │
    ▼  กด "ยืนยันและจองคิวตรวจ" → handleFormSubmit()
    │
    ▼  POST bookings   body: { ...formData, photos: uploadedPhotos (array ของ base64 string) }
    │
    ▼  ได้ booking_id กลับมา → setBookingResult() → setCurrentStep(8)
    │
[Step 8] แสดงหน้าสำเร็จ พร้อม Booking ID, สรุปยอด, ปุ่มพิมพ์ (window.print()) และปุ่มกลับหน้าหลัก
```

**หมายเหตุสำคัญ**: รูปภาพทั้งหมดถูกแปลงเป็น base64 string (data URI) ในเบราว์เซอร์ก่อนส่ง แล้วส่งไปพร้อมกับ JSON body เดียวกันกับข้อมูลฟอร์ม — ไม่ได้ใช้ `multipart/form-data` หรือ `FormData` เลย ซึ่งหมายความว่ารูปภาพจำนวนมาก (สูงสุด 20 รูป) จะทำให้ payload JSON มีขนาดใหญ่มากได้

---

## Flow 3: การรับงาน Walk-in หน้าร้าน (`app/authenzs/administator/walk-in/page.tsx`)

นี่คือหน้าที่ซับซ้อนที่สุดในระบบ (ยาวที่สุดในเรโปนี้ ~2,167 บรรทัด) สรุปเฉพาะเส้นทางข้อมูลหลักตอนพนักงานกด "สร้างงาน" (`handleCreateJob`):

```text
[1. พนักงานกรอก/ค้นหาข้อมูลลูกค้า]
    - ค้นหาด้วยเบอร์โทร: GET customers/search?q={query}  หรือ  ?phone={phone}
    - ถ้าเข้ามาจากลิงก์ "รับเครื่องเปิดบิล" ในหน้า admin/booking (มี ?booking_id= ใน URL):
        GET bookings  → find booking ที่ตรงกับ booking_id → เติมข้อมูลสินค้า/ลูกค้า/รูปภาพอัตโนมัติ
        ถ้ามี customer_phone จะยิงต่อ GET customers/search?phone=... เพื่อดึงยอดเครดิตคงเหลือด้วย

[2. เลือกหมวดหมู่/แบรนด์สินค้า]
    → useEffect ยิง GET brands/pricing?category=&brand=  ทุกครั้งที่เปลี่ยนค่า เพื่อคำนวณราคา

[3. (ถ้ามี booking_id ในหน้านี้) polling ทุก 5 วินาทีระหว่างที่พนักงานกรอกฟอร์ม:
        GET bookings/{id}/photos
    → เพื่อดึงรูปใหม่ที่พนักงานอีกคนถ่ายจากแอป TrustLab Cam (มือถือ) มาแสดงแบบเรียลไทม์ในหน้านี้]

[4. เลือกแพ็กเกจบริการหลัก: auth_only / auth_cert / cert_addon / credit_topup
    และตัวเลือกเสริม: express service, ช่องทางชำระเงิน, สถานะชำระเงิน]

[5. ทุกครั้งที่ข้อมูลฟอร์มเปลี่ยน → ส่งสถานะปัจจุบันออกไปยังหน้าจอลูกค้า (pos-display) แบบเรียลไทม์
    ผ่าน BroadcastChannel('pos_display_channel').postMessage(posState)
    และสำรองไว้ที่ localStorage คีย์ 'last_pos_state' ด้วย (เผื่อแท็บ pos-display เพิ่งเปิดทีหลัง)]

[6. พนักงานกด "สร้างงาน" → handleCreateJob()]
    │
    ├─ ถ้าเป็นลูกค้าใหม่:  POST customers  → ได้ customer_id ใหม่
    │
    ├─ POST jobs   body: { customer_id, product_category_id, brand_id, model, ...,
    │                       total_amount, payment_method, payment_status,
    │                       service_code, photos }
    │  → ได้ job_id ใหม่กลับมา
    │
    ├─ ถ้าแพ็กเกจเป็น credit_topup และจ่ายเงินแล้ว:
    │       POST members/credit  { type: 'add', amount: totalCredit, job_id }
    │
    ├─ ถ้าเลือกจ่ายด้วย "เครดิตสะสม" (paymentMethod === 'credit_balance'):
    │       POST members/credit  { type: 'deduct', amount: finalCost, job_id }
    │
    └─ ถ้าเลือกแพ็กเกจที่มีใบรับรอง (serviceCert === true):
            POST certificates  { job_id, certificate_id: tagCode || null }
            → ได้ certificate_id กลับมาแสดงในการ์ดสรุปงาน

[7. แสดงผลลัพธ์: Job ID, Queue No. (ค่าคงที่ "A012" — ไม่ได้มาจาก backend จริง),
    วันเวลาสร้าง, ชื่อผู้สร้าง (จาก localStorage user), Certificate ID]
```

**จุดที่ควรรู้**: หมายเลขคิว (`queueNo: 'A012'`) ถูก hardcode ไว้ตรง ๆ ในโค้ด ไม่ได้มาจาก backend เลย ซึ่งหมายความว่าทุกงานที่สร้างผ่านหน้านี้จะโชว์เลขคิวเดิมซ้ำกันหมด (ดูรายละเอียดใน `docs/RISKS_AND_ISSUES.md`)

**การพิมพ์ใบเสร็จ/สลิป** (`handlePreviewPdf`) ไม่ได้ใช้ `fetch()`/`api.*` แต่สร้าง `<form>` HTML จริงแล้ว `.submit()`ไปที่ `${API_BASE_URL}/public/invoice/preview` เพื่อเปิดหน้า PDF preview ในแท็บใหม่โดยตรง (เลี่ยงปัญหา CORS ของการดาวน์โหลดไฟล์แบบ fetch+blob)

---

## Flow เสริม: การตรวจสอบใบรับรองแบบสาธารณะ (`app/(public)/verify/page.tsx`)

```text
[ลูกค้าสแกน QR หรือพิมพ์ Certificate ID]
       │
       ▼
[handleSearch(id) → fetch(`${API_BASE_URL}/public/verify/${id}`)]   (ไม่ใช้ api.get, เรียก fetch ตรง ๆ)
       │
       ▼
[backend ตอบ { status: 'authentic'|'revoked'|'expired'|อื่น ๆ, data: {...} }]
       │
       ├─ authentic → แสดงกรอบเขียว "AUTHENTIC" + ข้อมูลสินค้า + ปุ่มดาวน์โหลด PDF
       ├─ revoked   → แสดงกรอบแดง "REVOKED / CANCELLED"
       ├─ expired   → แสดงกรอบเหลือง "CERTIFICATE EXPIRED"
       └─ อื่น ๆ/error → แสดง "CERTIFICATE NOT FOUND"
```

ปุ่ม "DOWNLOAD CERTIFICATE PDF" เปิด `window.open(`${API_BASE_URL}/certificates/{id}/pdf`, '_blank')` ตรง ๆ ไม่ผ่านการยืนยันตัวตนใด ๆ — เข้าใจได้ว่าตั้งใจให้เป็น public เพราะ /verify เป็นหน้าที่ไม่ต้อง login แต่หมายความว่าใครก็ดาวน์โหลด PDF ใบรับรองได้ถ้ารู้ certificate ID
