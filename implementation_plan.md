# แผนงานการพัฒนา EP 4 — ใบเซอร์และเงื่อนไขบริการ (Certificate & Service Terms)

แผนงานนี้เน้นพัฒนาต่อยอดตามโรดแมปหลังเสร็จสิ้น EP 1–3 โดยจะดำเนินการปรับปรุงกระบวนการออกใบรับรอง (Certificate), ย้ายจุดกรอกเลขใบเซอร์มายังหน้าจัดการใบเซอร์/บันทึกผลตรวจ, ระบบสร้างเลขอัตโนมัติและตรวจสอบเลขซ้ำ, ปรับข้อความ IMPORTANT NOTICE เป็นภาษาอังกฤษล้วน และเพิ่มเงื่อนไขการให้บริการ 2 ภาษา (ไทย–อังกฤษ)

---

## User Review Required

> [!IMPORTANT]
> **การย้ายช่องกรอกเลขใบเซอร์ (Certificate ID)**
> เดิมทีระบบอาจมีช่องระบุเลขใบเซอร์ในขั้นตอน Booking (ซึ่งลูกค้ายังไม่ได้ส่งตรวจและยังไม่ทราบผล) ใน EP 4 นี้ จะนำช่องกรอกเลขใบเซอร์ออกจากขั้นตอน Booking แล้วย้ายมาไว้ที่หน้า **จัดการใบเซอร์ (Certificates Office)** และ **กล่องบันทึกผลตรวจ (Job Completion Modal)** ของผู้เชี่ยวชาญ/แอดมิน เพื่อให้ใส่ได้เมื่อทราบผลตรวจแล้วเท่านั้น

> [!NOTE]
> **ข้อความ IMPORTANT NOTICE และเงื่อนไขบริการ**
> - **IMPORTANT NOTICE** ในใบเซอร์ (PDF และหน้าเว็บ) จะใช้ภาษาอังกฤษล้วนตามข้อกำหนด
> - **เงื่อนไขการให้บริการ (Terms of Service)** จะรองรับการแสดงผล 2 ภาษา (ไทย และ อังกฤษ)
> - เมื่อคุณส่งข้อความภาษาอังกฤษและไทยฉบับสมบูรณ์มา ระบบจะอัปเดตลงตำแหน่งที่เตรียมไว้ทันที

---

## Open Questions

> [!QUESTION]
> 1. รูปแบบตัวเลขใบเซอร์สุ่มอัตโนมัติ (Auto-generated Code): ปัจจุบันระบบใช้รูปแบบ `TL-XXXX-XXXX` (เช่น `TL-N955-HAJW`) รูปแบบนี้เหมาะสมหรือไม่ หรือต้องการให้ใช้ตัวเลขรันตามคิวประจำปี (เช่น `TL-2026-0001`)?
> 2. ในหน้าออกใบเซอร์ หากพนักงานกรอกเลขใบเซอร์เองที่ซ้ำกับในระบบ ระบบจะแสดงแจ้งเตือน Error ทันทีเพื่อป้องกันการออกเลขซ้ำ ยืนยันพฤติกรรมนี้หรือไม่?

---

## Proposed Changes

### Backend (Django API & PDF Engine)

#### [MODIFY] [workflows.py](file:///Users/tanchonl/Documents/trustlab/trustlab/backend/api/workflows.py)
- ปรับปรุงฟังก์ชัน `issue(job, custom_code=None)` ให้ตรวจสอบกรณีมีการส่ง `custom_code` เข้ามา:
  - ตรวจสอบว่า `cert_code` ซ้ำกับที่มีในระบบหรือไม่ ( unique validation ) หากซ้ำให้โยน `ValidationError("หมายเลขใบรับรองนี้ถูกใช้งานแล้วในระบบ")`
  - หากไม่ได้ระบุ `custom_code` ให้สร้างเลขอัตโนมัติในรูปแบบ `TL-XXXX-XXXX` ที่ไม่ซ้ำกับข้อมูลเดิม
- รองรับการแก้ไข `cert_code` ย้อนหลังผ่าน API สำหรับแอดมินที่มีสิทธิ์

#### [MODIFY] [pdf_generator.py](file:///Users/tanchonl/Documents/trustlab/trustlab/backend/api/pdf_generator.py)
- ปรับปรุงส่วน **IMPORTANT NOTICE** ใน PDF ให้เป็นภาษาอังกฤษล้วน (English Only) ตามรูปแบบมาตรฐาน
- เพิ่มการจัดวางข้อความเงื่อนไขการให้บริการ (Terms & Conditions) ท้ายเอกสาร/ใบรับรอง

#### [MODIFY] [views.py](file:///Users/tanchonl/Documents/trustlab/trustlab/backend/api/views.py)
- เพิ่ม/ปรับปรุง API Endpoint `POST /api/certificates/` และ `PUT /api/certificates/{id}/` ให้รับพารามิเตอร์ `cert_code` สำหรับกรอกเลขใบเซอร์ใหม่หรือแก้ไขเลขใบเซอร์

---

### Frontend (Next.js Application)

#### [MODIFY] [walk-in/page.tsx](file:///Users/tanchonl/Documents/trustlab/trustlab/app/authenzs/administator/walk-in/page.tsx)
- ลบ/ซ่อนฟิลด์กรอกเลขใบรับรอง (Cert Code) ออกจากฟอร์มสร้าง Booking หน้าร้าน (เพื่อป้องกันการใส่เลขก่อนทราบผลตรวจ)

#### [MODIFY] [certificates/page.tsx](file:///Users/tanchonl/Documents/trustlab/trustlab/app/authenzs/administator/auth/certificates/page.tsx)
- เพิ่มช่องระบุ/แก้ไขเลขใบเซอร์ (`Certificate Code / Tag Code`) ใน Modal จัดการใบรับรอง
- เพิ่มปุ่ม "สุ่มเลขอัตโนมัติ" (Auto-Generate) เพื่ออำนวยความสะดวกให้พนักงาน
- ปรับการแสดงผลกล่อง **IMPORTANT NOTICE** ในส่วน Preview ใบเซอร์ให้เป็นภาษาอังกฤษล้วน
- เพิ่มแถบ/สลับภาษา (TH/EN) สำหรับดูเงื่อนไขการให้บริการ (Terms & Conditions)

#### [MODIFY] [verify/page.tsx](file:///Users/tanchonl/Documents/trustlab/trustlab/app/(public)/verify/page.tsx)
- ปรับแต่งหน้าตรวจสอบใบรับรองสาธารณะ (Public Verification) ให้แสดง **IMPORTANT NOTICE** ภาษาอังกฤษ และแสดง **เงื่อนไขการให้บริการ 2 ภาษา (TH / EN)** ให้ลูกค้าอ่านได้อย่างชัดเจน

---

## Roadmap Overview for Subsequent EPs

| EP | หัวข้อ | รายละเอียดการดำเนินงาน |
|---|---|---|
| **EP 4 (ปัจจุบัน)** | **ใบเซอร์และเงื่อนไขบริการ** | ย้ายช่องเลขเซอร์ไปหน้า Certificate, Auto-gen/Unique check, IMPORTANT NOTICE (EN), เงื่อนไขบริการ 2 ภาษา |
| **EP 5** | **อายุสมาชิก (Membership Expiry)** | แสดงวันที่เริ่มใช้บริการ, วันเริ่มเป็นสมาชิก และวันหมดอายุ (1 ปี) ในหน้า Customer / Membership |
| **EP 6** | **รายงานและค่าขนส่ง (Reports & Shipping)** | สรุปยอดขายตามช่วงวัน/รายเดือน และระบบรวมหลาย Job List เพื่อเรียกเก็บค่าขนส่งย้อนหลัง (Postpaid/Consolidated Shipping) |
| **EP 7** | **ชำระเงินและตรวจสลิป (Payment & EasySlip)** | แสดงบัญชีรับโอนเงิน, ระบบแนบสลิป และเชื่อมต่อ EasySlip API ตรวจสลิปอัตโนมัติพร้อมกันสลิปซ้ำ |
| **EP 8** | **การแจ้งเตือน (LINE & WeChat)** | ระบบแจ้งเตือน Booking/Job List ผ่าน LINE Official Account และ WeChat รวมถึงการส่งรูปถ่ายจาก WebCam ไปยัง WeChat |

---

## Verification Plan

### Automated Tests
- รันสคริปต์ทดสอบ Backend Workflow & Certificate uniqueness verification:
  ```bash
  cd trustlab/backend && python manage.py test api.tests_workflows
  ```
- รันคอมไพล์ Frontend เพื่อตรวจสอบ TypeScript และ Build Errors:
  ```bash
  cd trustlab && npm run build
  ```

### Manual Verification
- **ทดสอบกรอกเลขใบเซอร์เอง**: ทดสอบใส่เลขเซอร์ในหน้า Certificate และลองใส่เลขซ้ำเพื่อตรวจสอบระบบแจ้งเตือน Error
- **ทดสอบเว้นว่างเลขใบเซอร์**: ตรวจสอบว่าระบบสร้างเลข `TL-XXXX-XXXX` ให้อัตโนมัติ
- **ตรวจสอบ PDF & หน้า Verify**: ตรวจสอบว่าข้อความ IMPORTANT NOTICE เป็นภาษาอังกฤษล้วน และมีเงื่อนไขบริการ TH/EN ครบถ้วน
