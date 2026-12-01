> Update: Walk-in was repaired after user feedback. The Operations/VAT page structure below is superseded by [Walk-in repair details](WALKIN_REPAIR_2026-09-17.md).

# สถานะพัฒนา 17 กันยายน 2569

ชุดงานนี้ดำเนินการตาม DEVELOPMENT_PLAN_2026-09-16.md โดยใช้ Vercel frontend และ Django backend ที่อยู่ใน Git repository แยก ไม่ได้ push, deploy, migrate ฐานจริง หรือส่งข้อความภายนอก

## สิ่งที่เพิ่ม/แก้

- W1: แพ็กเกจ 15/90 วัน และ Photo 500 เรียงท้าย, ตารางราคาแยกแพ็กเกจ/ประเภท/แบรนด์/สมาชิก, การตั้งค่า VAT/ค่าจัดส่ง/อายุ, quote ลงลายเซ็นและหมดอายุ, snapshot ราคา, Booking/Walk-in ใช้ IntakeForm ร่วมกัน และ check-in ที่ป้องกันงานซ้ำ
- W1: ที่อยู่ส่งคืนถูกเก็บกับ Booking เสมอรวม Walk-in; Job อ้างอิง Booking และเก็บ snapshot ราคา/แพ็กเกจ ไม่ใช้ยอดจาก browser มาหักเครดิต
- W2: สลิปรอตรวจจริง, Admin อนุมัติ/ปฏิเสธ, เงินสดและ EDC ให้พนักงานรับชำระ, CreditEntry พร้อม reference ไม่ซ้ำ, Topup ไม่ auto-approve และไม่ auto-upgrade ระดับสมาชิกโดยเกณฑ์ที่ยังไม่ยืนยัน
- สิทธิ์: ลูกค้าเข้า API หลังบ้านไม่ได้, จัดการผู้ใช้/นโยบาย/เครดิตจำกัด Admin, ปิด LINE fallback ที่สวมบัญชีแอดมิน และปิดบัตรออนไลน์/webhook จำลอง
- W3: Lab Cam เลือกภาพจากเครื่องได้, backend ตรวจจำนวน/ขนาด/ไฟล์และรายงานจำนวนที่บันทึกจริง, ส่งออก ZIP รูปตามงาน, Admin/Expert บันทึกผลพร้อมผู้บันทึกและแหล่งผล
- W3: งานแท้ต้องมีแท็กก่อนออกใบเซอร์; Photo ออกใบเซอร์ไม่ได้; อายุใบใหม่เก็บตาม snapshot และ Verify ตรวจ expires_at
- W3: PDF ใช้โลโก้จริง Serial และลิงก์ที่ตั้งค่าได้; แก้ restoreState ซ้ำที่ทำให้สร้าง PDF ล้มเหลว
- W4: คำขอยกเลิกต้องผ่าน Admin, ระบุยอดคืนไม่เกินยอดชำระจริงและบันทึก reference คืนเงินจริง, เก็บรายการส่งคืนต่อแม้ยกเลิก, สถานะส่งคืนมีลำดับ และพิมพ์ Label ภาษาไทย
- ลูกค้า: มีลิงก์ติดตามส่วนตัวที่ลงลายเซ็น รวมผลแท้/ปลอมของ Photo และผลในหน้า Member โดยไม่เปิดเลขใบเซอร์ของ Photo
- Deployment: .env.example สองฝั่ง, CORS/hosts จาก env, บังคับ HTTPS API ใน Vercel build, Docker Python 3.14, migration แบบ explicit และคู่มือ deploy
- ย้าย SQL dump จาก public ไป private/legacy-database ใน workspace โดยไม่ได้ลบข้อมูลต้นฉบับหรือแก้ Git history

## การตรวจสอบ

- Backend tests ผ่าน 23 เคส; TypeScript ผ่าน; ESLint ของโมดูลใหม่ผ่านโดยไม่มี error/warning
- Browser smoke test ผ่านการส่ง Booking และ POS ข้ามแท็บ รวมการล้างราคาเก่าเมื่อข้อมูลสินค้าเปลี่ยน ไม่มี page error และ mobile overflow

- ชุดทดสอบ backend ครอบคลุม quote/policy, VAT, ราคาไม่ครบ, credit replay, request key ที่ข้อมูลเปลี่ยน, สลิปรอตรวจ, สิทธิ์, ผล/ใบเซอร์, ยกเลิก/คืนเงิน, ส่งคืน, กล้อง, signed receipt, ปิด mock และ PDF
- ใช้ฐาน SQLite สำหรับ tests แยกจากฐานจริง; ไม่ได้พิสูจน์การ lock พร้อมกันบน PostgreSQL จนกว่าจะทดสอบ staging
- Browser smoke test ใช้ production preview และ API mock: ส่ง Booking, มือถือไม่ล้นแนวนอน, หน้า Operations/Settings เปิดได้ ไม่มี page error; ไม่ใช่ end-to-end กับฐานจริง
- เรนเดอร์ตัวอย่าง Label ภาษาไทยและ Certificate เพื่อตรวจด้วยภาพ; ไฟล์ QA อยู่ /tmp/trustlab-pdf-qa ไม่ใช่เอกสารลูกค้าจริง
- Final production build ผ่านหลังเก็บข้อความหน้า Member แล้ว; เมื่อแก้โค้ดต่อให้รัน checks ที่เกี่ยวข้องใหม่

## ยังต้องทำก่อนใช้งานจริง

1. ยืนยัน D01–D11 โดยเฉพาะ VAT/ราคา/ค่าส่ง ข้อความใบเซอร์และบัญชีรับ PromptPay; ค่าเริ่มต้น approved=False จะไม่รับรายการด้วยราคาที่ยังไม่อนุมัติ
2. ยืนยัน backend URL และ frontend domains แล้วตั้ง Vercel/CORS/env; ทดสอบ Docker image และ reverse proxy บน server จริง
3. ตรวจ migration 0015–0018 กับ PostgreSQL staging รวมการส่งคำขอพร้อมกัน backup/restore และแผน release
4. ตรวจข้อมูลเก่าที่ไม่มี snapshot และอายุรับรอง ห้ามเหมาจับคู่บริการเก่า; ยังไม่มีเครื่องมือย้ายข้อมูลเก่าอัตโนมัติ
5. ทดสอบมือถือ/เครื่องพิมพ์จริง, QR รับเงินจริงที่ยืนยันบัญชีแล้ว และ UAT พนักงานก่อนเปิดใช้
6. ข้อความผลปลอม/Important Notice/เอกสารบัญชีรอเจ้าของข้อมูล; PDF ปัจจุบันยังไม่ใช่ฉบับธุรกิจอนุมัติสุดท้าย
7. Corporate Postpaid/วางบิลรายเดือน และส่งภาพเข้า WeChat/WeCom อัตโนมัติยังเป็น W5/งานถัดไป
8. Git frontend มี staging งานเดิม/ไฟล์ build และ dependency จำนวนมาก ไม่ได้ unstage หรือ commit แทนผู้ใช้ ต้องคัดไฟล์ก่อน push; backend เป็น repository แยก
9. POS display ใช้ quote snapshot ผ่าน BroadcastChannel ใหม่แล้ว รายงานประจำวันใช้เหตุการณ์รับชำระ/คืนเงินจริงสำหรับงานใหม่ ส่วนงานเก่ายังคงอ้างอิงวันรับงานเพราะไม่มีเวลารับชำระย้อนหลัง ต้องตรวจรายงานกับฝ่ายบัญชีก่อนรับรองยอดเก่า

## ทางเข้าใช้งานใหม่

- /booking — จองออนไลน์
- /booking/result?token=... — ลิงก์ติดตามส่วนตัวที่ได้รับหลังบันทึก
- /authenzs/administator/walk-in — รับงานใหม่
- /authenzs/administator/operations — รับเข้าคิว ตรวจเงิน บันทึกผล ยกเลิก คืนเงิน ส่งคืน และ Label
- /authenzs/administator/settings/checkout — Admin ตั้งราคา VAT อายุรับรอง และปรับเครดิต

## ข้อจำกัดที่ต้องไม่มองข้าม

การมีฟิลด์/หน้าจอไม่เท่ากับการตรวจรับทั้งระบบ ยังไม่ถือว่า W0–W6 ปิดทั้งหมด เอกสารนี้บันทึกขอบเขตที่ทำและสิ่งค้างจริงเพื่อไม่ให้ deploy ด้วยความเข้าใจว่าทุก requirement เสร็จแล้ว
