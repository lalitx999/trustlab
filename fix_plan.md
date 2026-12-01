# Fix Plan — TRUST LAB THAILAND (เฟส 1)

> จัดทำ: 5 สิงหาคม 2569 — รวบรวมจากการอ่านโค้ดจริงในเรโปนี้ เทียบกับ `TRUST LAB SRS.docx` (เฟส 1) และเอกสาร `docs/RISKS_AND_ISSUES.md` / `docs/FUTURE_FEATURES.md` ที่มีอยู่แล้ว
>
> ขอบเขต: เฉพาะสิ่งที่ต้องแก้ให้เฟส 1 สมบูรณ์ตาม SRS — **ไม่รวมฟีเจอร์เฟส 2** (ดูใบเสนอราคาแยกต่างหาก)
>
> หมายเหตุสำคัญ: เรโปนี้เป็น **Frontend (Next.js) เท่านั้น** ไม่มีโค้ด backend อยู่ด้วย รายการที่ทำเสร็จในเรโปนี้ได้เลยจะ mark ว่า `[FE]` ส่วนที่ต้องประสานทีม backend ภายนอกด้วยจะ mark ว่า `[FE+BE]`

---

## 🔴 High — ต้องแก้ก่อนขึ้น Production

- [ ] **1. ลิงก์ "คัดลอกลิงก์ตรวจสอบ" ยัง hardcode `http://localhost:3000`** `[FE]`
  - ไฟล์: `app/authenzs/administator/auth/certificates/page.tsx` (บรรทัด 212, 276), `app/authenzs/administator/auth/qr/page.tsx` (บรรทัด 11, 42)
  - แก้: เปลี่ยนเป็น `` `${window.location.origin}/verify?id=${verifyId}` ``
  - ผลกระทบถ้าไม่แก้: ลูกค้าที่ได้ลิงก์ตรวจสอบจากพนักงานจะเปิดไม่ได้บนมือถือของตัวเอง
  - ประเมิน: < 30 นาที

- [ ] **2. ไม่มี server-side route protection ให้หน้าแอดมิน** `[FE+BE]`
  - ปัจจุบันเช็คแค่ `localStorage.getItem('token')` ใน `useEffect` (`app/authenzs/administator/layout.tsx`) ไม่มี `middleware.ts`
  - แก้: เพิ่ม `middleware.ts` ที่ root เช็ค session/cookie ก่อนส่ง HTML ของโซนแอดมิน (ต้องเปลี่ยนวิธีเก็บ token จาก localStorage เป็น httpOnly cookie ร่วมกับทีม backend — ดูข้อ 4 ด้วย เพราะแก้ไปพร้อมกันคุ้มกว่า)
  - ประเมิน: 1–2 วัน (รวมเปลี่ยนวิธีเก็บ token)

- [ ] **3. Route ของแอดมินพึ่ง "สะกดชื่อ URL ให้เดายาก" เป็นมาตรการความปลอดภัย** `[FE]`
  - `app/authenzs/administator/` — ไม่ใช่การป้องกันจริง เพราะ path หลุดออกไปใน JS bundle/network tab อยู่ดี
  - แก้: ทำควบคู่กับข้อ 2 (server-side auth guard) แล้วเปลี่ยนชื่อ path ให้สื่อความหมายปกติได้ (`/admin/...`) เพราะการสะกดผิดไม่ได้เพิ่มความปลอดภัยจริง มีแต่ทำให้ debug ยากขึ้น
  - ประเมิน: รวมกับข้อ 2

---

## 🟡 Medium — กระทบ UX / ความน่าเชื่อถือของระบบ

- [ ] **4. Token เก็บใน `localStorage`** `[FE+BE]`
  - `lib/api.ts`, `app/login/page.tsx`, `app/trustlabcam/page.tsx` — เสี่ยงขโมยผ่าน XSS
  - แก้: ย้ายไปใช้ httpOnly cookie (ต้องให้ backend set cookie ตอน login แทนการคืน token ใน response body)
  - ประเมิน: 1 วัน (ฝั่ง FE) + ต้องรอ backend

- [ ] **5. หน้า Sitemap สาธารณะขาด 2 หน้าตามที่ SRS ระบุ (ข้อ 2.1)** `[FE]`
  - ขาด: `/privacy-policy`, `/terms` — `components/public/Footer.tsx` มีลิงก์ไปแล้วแต่ route ยังไม่มีจริง (404)
  - แก้: สร้าง `app/(public)/privacy-policy/page.tsx` และ `app/(public)/terms/page.tsx` (ใช้โครงจาก `app/(public)/about/page.tsx`)
  - ประเมิน: ครึ่งวัน (เนื้อหา static — ต้องขอเนื้อหาจริงจากฝ่ายกฎหมาย/แอดมินก่อน)

- [ ] **6. หน้า Customer Directory แสดงข้อมูล mock hardcode** `[FE+BE]`
  - `app/authenzs/administator/customers/page.tsx` — เรียก `api.get('jobs')` แต่ไม่ใช้ผลลัพธ์ แล้วโชว์ลูกค้า 2 รายชื่อคงที่
  - แก้: เปลี่ยนไปใช้ endpoint `customers/search` ที่มีอยู่ หรือขอ backend เพิ่ม `GET customers` (list ทั้งหมด)
  - ประเมิน: ครึ่งวัน (FE) + ต้องยืนยัน endpoint กับ backend

- [ ] **7. หน้า Analytics ไม่เชื่อมข้อมูลจริง** `[FE]`
  - `app/authenzs/administator/analytics/page.tsx` — ตัวเลขกราฟ (75/15/10%) hardcode ทั้งหมด ไม่เรียก API
  - แก้: ดึงจาก `GET jobs` เหมือน `dashboard/page.tsx` แล้วคำนวณสัดส่วนหมวดหมู่สินค้าจริงฝั่ง client
  - ประเมิน: ครึ่งวัน–1 วัน

- [ ] **8. หมายเลขคิว (`queueNo`) hardcode เป็น `'A012'`** `[FE+BE]`
  - `app/authenzs/administator/walk-in/page.tsx` บรรทัด 779 (`handleCreateJob`)
  - แก้: ขอให้ `POST jobs` คืนฟิลด์ `queue_no` จริงมาด้วย แล้วเอามาแสดงแทนค่า hardcode
  - ประเมิน: 1–2 ชม. (FE) + ต้องรอ backend

- [ ] **9. QR PromptPay เป็นรูป Unsplash วางทับตัวเลข ไม่ใช่ QR จริง** `[FE+BE]`
  - `app/(public)/booking/page.tsx` (Step 7), `app/authenzs/administator/walk-in/page.tsx`, `app/(public)/pos-display/page.tsx`
  - แก้: ยืนยันกับ backend ว่า endpoint `public/qrcode?text=PROMPTPAY_PAYLOAD_...` generate payload ตามมาตรฐาน EMVCo/PromptPay จริงหรือยัง แล้วเปลี่ยนจากรูป Unsplash เป็น QR จริง
  - ประเมิน: ครึ่งวัน (FE) หลัง backend ยืนยัน payload

- [ ] **10. Login ด้วย LINE เป็นปุ่ม mock** `[FE]`
  - `app/login/page.tsx` — `client_id=MOCK_CLIENT_id` กดแล้ว error แน่นอน
  - แก้ (เร็วสุด): ซ่อนปุ่มนี้ไปก่อน หรือขึ้นข้อความ "เร็ว ๆ นี้" จนกว่าจะทำ LINE Login จริง (อยู่ในสโคปเฟส 2 ตามใบเสนอราคา)
  - ประเมิน: 15 นาที (ซ่อนปุ่ม)

- [ ] **11. ไม่มี error boundary (`error.tsx`) เลยทั้งเรโป** `[FE]`
  - แก้: เพิ่ม `app/error.tsx` (ใช้ทั่วแอป) และ `app/authenzs/administator/error.tsx` แยก (ปุ่ม "กลับ Dashboard" แทน "กลับหน้าแรก")
  - ประเมิน: ครึ่งวัน

- [ ] **12. รองรับสาขาเดียว (hardcode) ทั้งที่ SRS ออกแบบรองรับหลายสาขา (ข้อ 4.3)** `[FE+BE]`
  - `app/(public)/booking/page.tsx` มี array `branches` แค่ 1 รายการ hardcode
  - แก้: ถ้ายังไม่มีแผนขยายสาขาเร็ว ๆ นี้ ข้อนี้รอได้ (ไม่กระทบการใช้งานปัจจุบัน) แต่ควรเปลี่ยนโครงสร้างให้ดึงจาก backend ตั้งแต่ตอนนี้เพื่อไม่ต้องรื้อทีหลัง
  - ประเมิน: 1 วัน — **แนะนำเลื่อนไปทำพร้อมของเฟส 2** ถ้ายังไม่มีสาขาที่ 2 จริง

---

## 🟢 Low — คุณภาพโค้ด / ความสม่ำเสมอ (ทำได้เมื่อมีเวลา)

- [ ] **13. `components/ui/Button.tsx` และ `cn()` ใน `lib/utils.ts` สร้างไว้แต่ไม่มีใครใช้** `[FE]`
  - ทุกหน้าเขียน `className` ซ้ำเอง ทำให้สไตล์ปุ่มไม่สอดคล้องกัน
  - แก้: ทยอย refactor เริ่มจากหน้า public (`about`, `services`, `contact`, `partner`) ก่อน
  - ประเมิน: ต่อเนื่อง ไม่เร่งด่วน

- [ ] **14. รูปอัปโหลดส่งเป็น base64 ใน JSON แทน multipart/form-data**
  - หน้า booking (สูงสุด 8 รูปตาม SRS, ปัจจุบันโค้ดรองรับถึง 20) และ walk-in/trustlabcam
  - แก้: เปลี่ยนไปส่งแบบ `multipart/form-data` เพื่อลด payload ~33% (ต้องปรับฝั่ง backend รับไฟล์ด้วย)
  - ประเมิน: 1 วัน `[FE+BE]`

- [ ] **15. หลายหน้าแอดมินยังใช้ `alert()`/`confirm()` ของเบราว์เซอร์แทน Toast ที่มีอยู่แล้ว** `[FE]`
  - ไฟล์: `jobs/page.tsx`, `settings/pricing/page.tsx`, `settings/users/page.tsx`, `membership/page.tsx`
  - แก้: เปลี่ยนไปใช้ `useToast()` และ modal ยืนยันแบบเดียวกับ `auth/certificates/page.tsx`
  - ประเมิน: ครึ่งวันต่อหน้า

- [ ] **16. `.env.production` ไม่มีการตรวจสอบว่าตั้งค่า `NEXT_PUBLIC_API_URL` ไว้ถูกต้อง**
  - ถ้าลืมตั้งค่า จะ fallback ไปที่ `http://localhost/trust_backend` แบบเงียบ ๆ ตอน build
  - แก้: เพิ่ม script เช็คตัวแปรแวดล้อมก่อน build (fail build ถ้าไม่ได้ตั้งค่า) `[FE]`
  - ประเมิน: ครึ่งวัน

---

## ลำดับที่แนะนำให้ทำ

1. ข้อ 1 (localhost hardcode) — ด่วนที่สุด ใช้เวลาไม่ถึงชั่วโมง
2. ข้อ 10, 11 (ซ่อนปุ่ม LINE mock, error boundary) — ป้องกันผู้ใช้จริงเจอหน้าพัง
3. ข้อ 5 (privacy-policy/terms) — ปิด gap สุดท้ายของ Sitemap เฟส 1 ตาม SRS
4. ข้อ 6, 7 (Customer Directory, Analytics ใช้ข้อมูลจริง) — ทำหน้าที่มีอยู่แล้วให้ใช้งานได้จริง
5. ข้อ 2, 3, 4 (server-side auth guard + เปลี่ยนวิธีเก็บ token) — ทำพร้อมกันเพราะแก้จุดเดียวกัน
6. ข้อ 8, 9 (queue number, QR PromptPay จริง) — ต้องรอ/ประสาน backend
7. ข้อ 12 (multi-branch) — เลื่อนไปทำพร้อมเฟส 2 ถ้ายังไม่มีสาขาที่ 2 จริง
8. ข้อ 13–16 — ทำแทรกเมื่อมีเวลาว่างระหว่าง sprint
