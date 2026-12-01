# แนวทางการพัฒนาต่อ (Future Features)

> อัปเดตล่าสุด: 2 สิงหาคม 2569 — เขียนใหม่โดยอิงจาก (1) ช่องว่างที่พบจริงในโค้ดปัจจุบัน (2) แผนงานที่ระบุไว้ใน `ROADMAP.md` และ `ref.txt` (SRS ฉบับตั้งต้น) ปรับให้ตรงกับโครงสร้างเรโปที่มีอยู่จริงตอนนี้ (ไม่ใช่โครงสร้าง PHP/backend ที่เอกสารเก่าอ้างถึง ซึ่งไม่อยู่ในเรโปนี้)

หมายเหตุ: เนื่องจากเรโปนี้เป็น frontend ล้วน ข้อเสนอด้านล่างจะแยกให้ชัดว่าส่วนไหนทำได้จบในเรโปนี้ (แก้ไฟล์ `.tsx` อย่างเดียว) และส่วนไหนต้องรอ/ประสานกับทีม backend ภายนอกด้วย

---

## กลุ่ม A: งานที่ทำได้จบในเรโปนี้ (แก้เฉพาะ Frontend)

### A1. แก้ลิงก์ hardcode `localhost:3000` ให้เป็น dynamic

**ทำไมต้องทำ**: ตามที่ระบุใน `docs/RISKS_AND_ISSUES.md` ข้อ 1 — ลิงก์คัดลอกใน `auth/certificates/page.tsx` (บรรทัด 212, 276) และ `auth/qr/page.tsx` (บรรทัด 11, 42) จะพังทันทีเมื่อ deploy จริง

**เริ่มจากไฟล์**: `app/authenzs/administator/auth/certificates/page.tsx`, `app/authenzs/administator/auth/qr/page.tsx` — แทนที่ `http://localhost:3000` ด้วย `window.location.origin`

### A2. สร้างหน้า `/privacy-policy` และ `/terms` ให้ตรงกับลิงก์ใน Footer

**ทำไมต้องทำ**: `components/public/Footer.tsx` มีลิงก์ไปสองหน้านี้อยู่แล้วในทุกหน้าของเว็บ แต่ route ยังไม่มีจริง กดแล้วเจอ 404

**เริ่มจากไฟล์**: สร้าง `app/(public)/privacy-policy/page.tsx` และ `app/(public)/terms/page.tsx` (โครงสร้างตามแบบ `app/(public)/about/page.tsx` ที่มีอยู่แล้ว คือ import `Header`/`Footer` แล้วใส่เนื้อหา static)

### A3. เชื่อมหน้า "Customer Directory" ให้ใช้ข้อมูลจริงแทน mock

**ทำไมต้องทำ**: `app/authenzs/administator/customers/page.tsx` ปัจจุบันแสดงข้อมูลลูกค้า 2 รายการที่ hardcode ไว้ ไม่สะท้อนข้อมูลจริงเลย (ดู `docs/RISKS_AND_ISSUES.md` ข้อ 6)

**เริ่มจากไฟล์**: `app/authenzs/administator/customers/page.tsx` — เปลี่ยนจาก array hardcode ไปใช้ endpoint ที่มีอยู่แล้วอย่าง `customers/search` (ถ้า backend รองรับการ list ทั้งหมดโดยไม่ใส่ query) หรือประสานกับทีม backend ให้เพิ่ม endpoint `GET customers` (ปัจจุบันมีแค่ `customers/search`)

### A4. ทำให้ Analytics ใช้ข้อมูลจริง

**เริ่มจากไฟล์**: `app/authenzs/administator/analytics/page.tsx` — ปัจจุบันไม่เรียก API เลย เปลี่ยนให้ดึงจาก `GET jobs` เหมือนหน้า `dashboard/page.tsx` แล้วคำนวณสัดส่วนหมวดหมู่สินค้าจริงฝั่ง client (มีตัวอย่างโค้ดคำนวณ % คล้ายกันอยู่แล้วใน `dashboard/page.tsx` ส่วน "ยี่ห้อยอดนิยม")

### A5. เพิ่ม `error.tsx` (error boundary) ให้ระดับ route หลัก ๆ

**ทำไมต้องทำ**: ตอนนี้ไม่มี error boundary เลยทั้งเรโป (`docs/RISKS_AND_ISSUES.md` ข้อ 11) โค้ดพังจุดเดียวหน้าเว็บล่มทั้งหน้า

**เริ่มจากไฟล์**: เพิ่ม `app/error.tsx` (ใช้ทั่วทั้งแอป), และอาจเพิ่มเฉพาะ `app/authenzs/administator/error.tsx` แยกอีกชั้นเพื่อให้หน้า error ของโซนแอดมินมีปุ่ม "กลับ Dashboard" แทนปุ่ม "กลับหน้าแรก"

### A6. ตัดปุ่ม LINE Login ออก หรือทำให้ใช้งานได้จริง

**ทำไมต้องทำ**: `app/login/page.tsx` มีปุ่ม LINE Login ที่ใช้ `client_id=MOCK_CLIENT_id` ปลอม กดแล้ว error แน่นอน (`docs/RISKS_AND_ISSUES.md` ข้อ 10)

**เริ่มจากไฟล์**: `app/login/page.tsx` — ถ้ายังไม่มีแผนทำ LINE Login จริงในเร็ว ๆ นี้ ควรซ่อนปุ่มนี้ไปก่อน (หรือขึ้นข้อความ "เร็ว ๆ นี้") เพื่อไม่ให้ผู้ใช้สับสน

### A7. รวมปุ่มให้ใช้ `components/ui/Button.tsx` จริง แทนการเขียน `className` ซ้ำทุกหน้า

**ทำไมต้องทำ**: ปัจจุบัน `Button.tsx` ถูกสร้างไว้แต่ไม่มีใครใช้ (`docs/RISKS_AND_ISSUES.md` ข้อ 13) ทำให้ปุ่มแต่ละหน้าเขียนสไตล์ซ้ำกันเองแยกไฟล์ แก้ทีต้องไล่แก้หลายที่

**เริ่มจากไฟล์**: เริ่มจากหน้าใหม่ ๆ หรือ refactor ทีละหน้า เช่นเริ่มจากหน้า public (`about`, `services`, `contact`, `partner`) ก่อนเพราะปุ่มมีลวดลายคล้ายกันเยอะที่สุด

### A8. รวม `alert()`/`confirm()` ให้เป็น Toast/Modal ที่มีอยู่แล้วในระบบ

**ทำไมต้องทำ**: หน้าในโซนแอดมินหลายหน้ายังใช้ `alert()`/`confirm()` ของเบราว์เซอร์อยู่ (`docs/RISKS_AND_ISSUES.md` ข้อ 15) ทั้งที่มี `useToast()` และรูปแบบ modal ยืนยัน (เช่นใน `auth/certificates/page.tsx`) ให้ใช้ซ้ำได้อยู่แล้ว

**เริ่มจากไฟล์**: `app/authenzs/administator/jobs/page.tsx`, `settings/pricing/page.tsx`, `settings/users/page.tsx`, `membership/page.tsx`

---

## กลุ่ม B: งานที่ต้องประสานกับทีม Backend ภายนอกด้วย

### B1. ระบบเลขคิว (Queue Number) จริง

ปัจจุบัน `walk-in/page.tsx` hardcode ค่า `'A012'` ตายตัว (`docs/RISKS_AND_ISSUES.md` ข้อ 5) ต้องขอให้ backend คืนเลขคิวจริงตอนสร้าง job (เช่นให้ endpoint `POST jobs` คืนฟิลด์ `queue_no` มาด้วย) แล้วฝั่ง frontend ค่อยเอาไปแสดงแทนค่า hardcode

### B2. QR PromptPay ที่สแกนจ่ายเงินได้จริง

ปัจจุบันใช้รูป Unsplash วางทับตัวเลข ไม่ใช่ QR จริง (`docs/RISKS_AND_ISSUES.md` ข้อ 8) endpoint `public/qrcode?text=...` มีอยู่แล้วแต่ต้องยืนยันกับทีม backend ว่า payload ที่ generate เป็นไปตามมาตรฐาน EMVCo/PromptPay จริงหรือยัง

### B3. ระบบแจ้งเตือนอัตโนมัติผ่าน LINE Official Account เมื่อใบรับรองออกเสร็จ

ตามที่ `ROADMAP.md` เคยระบุไว้ (แต่พาธไฟล์ backend ที่อ้างถึงไม่อยู่ในเรโปนี้) ปุ่ม "ส่งให้ลูกค้า" ในหน้า `auth/certificates/page.tsx` ปัจจุบันเรียก `POST certificates/{id}/send` อยู่แล้วพร้อม `method: 'LINE'|'Email'` — ฝั่ง frontend พร้อมรองรับแล้ว เหลือแค่ยืนยันกับทีม backend ว่าปลายทางส่งจริงหรือยัง (ไม่สามารถตรวจสอบได้จากเรโปนี้)

### B4. ระบบ Audit Trail (บันทึกว่าใครทำอะไรเมื่อไหร่)

ปัจจุบันแอดมินกด revoke ใบรับรอง / แก้ราคา / ลบพนักงาน ฯลฯ ได้โดยไม่มีการบันทึกประวัติการกระทำใด ๆ ที่มองเห็นได้จาก frontend เลย ถ้าต้องการ ต้องเพิ่มหน้าใหม่ เช่น `app/authenzs/administator/reports/audit/page.tsx` ที่ดึงข้อมูลจาก endpoint ใหม่ (เช่น `GET reports/audit-logs`) ซึ่งต้องให้ backend สร้างและบันทึกข้อมูลนี้ก่อน

### B5. รองรับหลายสาขา (Multi-branch)

`app/(public)/booking/page.tsx` ปัจจุบันมี array `branches` แค่ 1 รายการ (สาขาสยามสแควร์วัน) เขียนไว้ hardcode ในไฟล์ ถ้าธุรกิจขยายสาขาต้องเพิ่ม endpoint ดึงรายชื่อสาขาจาก backend แทนการ hardcode

---

## สรุปลำดับความสำคัญที่แนะนำ

1. **A1** (แก้ localhost hardcode) — ควรทำก่อนสุด เพราะเป็น bug ที่ทำให้ฟีเจอร์หลักใช้งานไม่ได้ใน production ทันที ใช้เวลาไม่เกิน 10 นาที
2. **A2, A6** — งานเล็กที่ป้องกันความสับสนของผู้ใช้จริง (404, ปุ่มพังทันทีที่กด)
3. **A5** (error boundary) — ป้องกันเว็บล่มทั้งหน้าจากบั๊กเล็ก ๆ จุดเดียว
4. **A3, A4** — ทำหน้าที่มีอยู่แล้วให้ใช้งานได้จริง แทนที่จะแสดงข้อมูลปลอม
5. **B1, B2** — ต้องรอ/ประสานกับทีม backend แต่ส่งผลกับความน่าเชื่อถือของระบบเวลาใช้งานจริงหน้าร้าน
6. **A7, A8, B3, B4, B5** — ปรับปรุงคุณภาพ/ความสม่ำเสมอของโค้ดและฟีเจอร์เสริม ทำได้เมื่อมีเวลา
