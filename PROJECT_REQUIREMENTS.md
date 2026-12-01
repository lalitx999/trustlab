# เอกสารข้อกำหนดและสรุปความต้องการระบบ (Project Specification & PRD)

**ชื่อโปรเจกต์:** TrustLab Thailand — Luxury Goods Authentication & POS Management System  
**วันที่อัปเดต:** 17 กันยายน 2569  
**สถานะโปรเจกต์:** อยู่ระหว่างการพัฒนาและใช้งานจริงบางส่วน (Production / Active Development)

---

## 1. ภาพรวมโปรเจกต์ (Project Overview)

### 1.1 ชื่อโปรเจกต์
* **ชื่อหลัก:** TrustLab Thailand System
* **ชื่อเต็ม:** ระบบบริหารจัดการศูนย์ตรวจเช็คสินค้าแบรนด์เนม และระบบ POS หน้าร้านรับเรื่อง

### 1.2 ปัญหาที่อยากแก้ / ทำไมถึงทำ (Problem Statement & Purpose)
1. **กระบวนการรับเรื่องและตรวจเช็คซ้ำซ้อน:** เดิมการรับสินค้าแบรนด์เนมตรวจเช็ค (กระเป๋า, นาฬิกา, เครื่องประดับ) ใช้กระดาษหรือไลน์ ทำให้ติดตามสถานะยาก สินค้าสูญหายหรือตกหล่นได้ง่าย
2. **การออกใบเสร็จและใบรับรอง (Certificate):** ต้องการระบบอัตโนมัติในการออกเอกสารทั้งใบเสร็จรับเงินหน้าร้าน (Thermal 80mm และ A4) รวมถึงใบ certificate ดิจิทัล (E-Certificate) พร้อม QR Code สำหรับสแกนตรวจสอบความถูกต้อง
3. **โครงสร้างราคาซับซ้อน:** ราคาบริการตรวจแบรนด์เนมขึ้นอยู่กับ หมวดหมู่สินค้า (Category), แบรนด์ (Brand), ความเร่งด่วน (Service Package) และระดับสมาชิก (Member Tier) จึงต้องการระบบคำนวณราคาอัตโนมัติและระบบส่วนลด/เครดิต

### 1.3 ใครใช้บ้าง (Target Users & Roles)
1. **ลูกค้า (Customer):** 
   - จองคิวตรวจเช็คผ่านเว็บออนไลน์ หรือมาที่หน้าร้าน (Walk-in)
   - ติดตามสถานะงานตรวจ ออกใบรับรอง E-Cert ดูประวัติการใช้บริการ และจัดการระบบเครดิต/แต้ม
2. **เจ้าหน้าที่หน้าร้าน / แอดมิน (FrontDesk / Admin):**
   - เปิด POS หน้าร้าน ดึงรายการจอง (Booking) ตรวจสอบรูปถ่ายและสภาพสินค้าจริง
   - ยืนยันแพ็กเกจ คิดเงิน รับชำระ (เงินสด/โอน/เครดิต) และพิมพ์ใบเสร็จ (80mm/A4)
   - ส่งมอบสินค้าคืนลูกค้า
3. **ผู้เชี่ยวชาญ / ผู้ตรวจ (Expert / Inspector):**
   - ดูรายการงานตรวจที่รอตรวจ (Job List)
   - บันทึกผลการตรวจ (Authentic / Counterfeit / Unidentified) ออก Serial / Tag Code / Certificate ID
4. **ผู้บริหาร / เจ้าของร้าน (Owner / Manager):**
   - ดูรายงานยอดขาย ภาพรวมงานตรวจ แยกตามสาขา/แบรนด์/บริการ
   - ตั้งค่าราคา Package Price, กำหนดสิทธิ์พนักงาน, และอนุมัติเคสพิเศษ (เช่น คืนเงิน/ยกเลิก)

### 1.4 ขอบเขตโปรเจกต์ (Scope: IN vs OUT)

| สิ่งที่ระบบ "ทำ" (IN Scope) | สิ่งที่ระบบ "ไม่ทำ" (OUT Scope) |
| :--- | :--- |
| ✅ ระบบจองคิวนัดตรวจออนไลน์ & Walk-in หน้าร้าน | ❌ ระบบซื้อ-ขาย/ฝากขายสินค้ามือสอง (เน้นตรวจเช็คเท่านั้น) |
| ✅ ระบบ POS คิดเงิน + พิมพ์ใบเสร็จ (A4 และ 80mm Slip) | ❌ การเชื่อมต่อ EDC รูดบัตรเครดิตแบบ Direct Hardware API (ใช้วิธีแนบสลิป/บันทึกยอดชำระ) |
| ✅ ระบบคำนวณราคาตาม Category + Brand + Package + Tier | ❌ ระบบบัญชีเต็มรูปแบบ (ERP/GL) — มีเพียงการออกใบเสร็จและ Export รายงานยอดขาย |
| ✅ ระบบออก E-Certificate พร้อมสแกน QR Code ตรวจสอบ | ❌ ระบบส่งของอัตโนมัติผ่าน Rider API (ใช้บันทึก Tracking No. และวิธีการจัดส่งเท่านั้น) |
| ✅ ระบบสะสมเครดิต (Credit System) & เครดิตเติมเงิน | |
| ✅ รองรับการใช้งานหลายสาขา (Multi-Branch Support) | |

---

## 2. User Flow ทุก Role

```mermaid
graph TD
    subgraph Customer [1. ลูกค้า]
        A[จองคิวออนไลน์ / เดินเข้าหน้าร้าน] --> B[กรอกข้อมูลสินค้า + ถ่ายรูปสินค้า]
        B --> C[เลือกรูปแบบบริการ & จัดส่ง]
    end

    subgraph FrontDesk [2. แอดมิน / POS หน้าร้าน]
        C --> D[เปิดหน้า POS / โหลด Booking]
        D --> E[ตรวจเช็คสภาพสินค้าจริง & ทวนข้อมูล]
        E --> F[ยืนยันราคา & ชำระเงิน]
        F --> G[พิมพ์ใบเสร็จ 80mm หรือ A4]
        G --> H[สร้าง Job งานตรวจ เข้าคิวระบบ]
    end

    subgraph Expert [3. ผู้เชี่ยวชาญ]
        H --> I[ดึงงานจาก Job List]
        I --> J[ตรวจเช็คสินค้า & ถ่ายรูปหลักฐาน]
        J --> K[บันทึกผล Authentic/Fake + สร้าง Cert ID]
    end

    subgraph Completion [4. การส่งมอบ & รายงาน]
        K --> L[แจ้งเตือนลูกค้า / ส่งสินค้าคืน]
        L --> M[เจ้าของร้านดู Dashboard Summary]
    end
```

### 2.1 Customer Flow (ระบบจองคิว /booking)
1. **เลือกบริการ:** เลือกแพ็กเกจ (เช่น `cert_15d`, `cert_90d`, `photo_review`)
2. **ข้อมูลลูกค้าและสินค้า:** กรอกข้อมูลผู้จอง (ชื่อ, เบอร์, อีเมล) ข้อมูลสินค้า (ประเภท, แบรนด์, รุ่น, หมายเหตุ) และแนบรูปภาพสินค้า
3. **นัดหมายและรับคืน:** เลือกสาขา วันเวลา และระบุวิธีรับสินค้าคืน (มารับเอง หรือ จัดส่ง)
4. **คำนวณราคา & ชำระเงิน:** ระบบคำนวณยอดเงิน (ค่าบริการ + ค่าจัดส่ง + VAT 7%) เลือกช่องทางชำระเงิน (หน้าร้าน / PromptPay / เครดิต) และยืนยันรายการจอง

### 2.2 Admin / FrontDesk Flow (แอดมินหน้าร้าน)
1. **เปิดหน้า POS / Walk-in:** ค้นหารายการ Booking จากเบอร์โทร/ชื่อ หรือสร้าง Walk-in ใหม่
2. **ตรวจสอบข้อมูล:** โหลดข้อมูลสินค้า ดึงรูปถ่ายขึ้นแสดง ทวนสอบสภาพสินค้า รหัสซีเรียล และที่อยู่จัดส่งกับลูกค้า
3. **เลือกบริการ & คิดเงิน:** ระบบคำนวณราคาอัตโนมัติ (หรือระบุราคาพิเศษตามสิทธิ์) เลือกช่องทางชำระเงิน (เงินสด/โอน/ใช้เครดิต)
4. **ออกเอกสาร:** พิมพ์ใบรับสินค้า/ใบเสร็จชำระเงินผ่านเครื่องพิมพ์ Thermal 80mm หรือ A4
5. **สร้าง Job:** ระบบเปลี่ยนสถานะเป็นสร้าง Job และส่งเข้าคิวงานตรวจ (Queue Number)

### 2.3 Owner / Manager Flow (ผู้บริหาร)
1. **สรุปยอดขาย:** ดูรายงานรายได้ Daily / Monthly แยกตามสาขา และช่องทางชำระเงิน
2. **สถิติงานตรวจ:** ดูจำนวนสินค้าที่ตรวจผ่าน/ไม่ผ่าน, แบรนด์ที่ถูกส่งตรวจมากที่สุด
3. **จัดการระบบ:** ปรับเปลี่ยนตารางราคา (Package Price Matrix), จัดการสิทธิ์พนักงาน

---

## 3. Feature List (แยก Must-Have / Nice-to-Have)

### 3.1 Must-Have (จำเป็นต้องมีใน Phase 1)
* [x] **ระบบ Booking & Walk-in:** สร้างและจัดการรายการจองคิว อัปโหลดรูปภาพสินค้า
* [x] **ระบบ POS คิดเงิน:** หน้าจอรับเรื่องหน้าร้าน สรุปยอดเงิน ชำระเงินด้วย cash/transfer/credit
* [x] **ระบบคำนวณราคา (Pricing Engine):** คิดราคาอัตโนมัติจากตาราง Package + Brand + Category + Member Tier พร้อมระบบสำรอง (Fallback Prices)
* [x] **ระบบพิมพ์เอกสารและใบเสร็จ (Receipt & Certificate Generator):** 
  - ใบเสร็จ/ใบรับสินค้า ขนาด 80mm thermal slip
  - ใบเสร็จรับเงิน/ใบกำกับภาษีอย่างย่อ ขนาด A4
  - ใบรับรองผลตรวจ (E-Certificate) พร้อม QR Code สแกนตรวจสอบ
* [x] **ระบบจัดการงานตรวจ (Job Workflow):** เปลี่ยนสถานะงาน (Pending -> In Progress -> Completed/Rejected)
* [x] **ระบบจัดการสิทธิ์ผู้ใช้งาน (RBAC):** แยกบทบาท Admin, FrontDesk, Expert, Customer

### 3.2 Nice-to-Have (ฟีเจอร์เพิ่มเติม / Phase 2)
* [ ] **ระบบสะสมแต้ม & สมาชิก (Loyalty Point & Tiers):** คำนวณแต้มอัตโนมัติตามยอดใช้จ่าย เพื่อปรับระดับสมาชิก (Silver/Gold/Platinum)
* [ ] **ระบบแจ้งเตือนอัตโนมัติ (LINE Official Account / WeChat Notification Integration):** แจ้งเตือนสถานะงานตรวจและลิงก์ E-Cert ไปยัง LINE / WeChat ของลูกค้า
* [ ] **ระบบรายงานวิเคราะห์ขั้นสูง (Advanced Analytics Dashboard):** กราฟเปรียบเทียบยอดขายระหว่างสาขา และสถิติแบรนด์สินค้าปลอมที่พบบ่อย
* [ ] **ระบบกระเป๋าเงินเครดิต (Wallet Top-up):** ให้ลูกค้ารายใหญ่/ร้านค้าพันธมิตรเติมเงินเข้า Wallet เพื่อตัดชำระค่านัดตรวจได้ทันที

---

## 4. Business Logic ละเอียด

### 4.1 ประเภทสินค้าและบริการ
* **หมวดสินค้า (Categories):** กระเป๋า (Bags), นาฬิกา (Watches), เสื้อผ้า (Apparel), รองเท้า (Shoes), เครื่องประดับ (Jewelry), อื่นๆ
* **แบรนด์หลัก (Brands):** Hermes, Chanel, Louis Vuitton, Dior, Gucci, Prada, Celine, Loewe, Goyard, Fendi, Balenciaga, Rolex, Cartier ฯลฯ
* **แพ็กเกจบริการ (Service Packages):**
  1. `cert_15d`: ตรวจเช็คพร้อมออกใบรับรองมาตรฐาน (รับประกัน 15 วัน) — ราคาเริ่มต้น ฿1,000
  2. `cert_90d`: ตรวจเช็คพร้อมออกใบรับรองพรีเมียม (รับประกัน 90 วัน) — ราคาเริ่มต้น ฿3,000
  3. `photo_review`: ตรวจสอบเฉพาะรูปภาพออนไลน์ — ราคาเริ่มต้น ฿500

### 4.2 ตรรกะการคิดราคา (Pricing Logic)
$$ Total Price = BasePackagePrice(Category, Brand, Tier) - Discount + ShippingFee $$
* หากพบบันทึกในตาราง `PackagePrice` ให้ใช้ราคาตรงตามเงื่อนไข
* หากไม่มีบันทึกราคาเฉพาะ ให้ใช้ราคาฐานตามแพ็กเกจ (Fallback Price)
* กรณี Walk-in หน้าร้าน เจ้าหน้าที่สามารถเลือกข้ามการยืนยันราคาประเมินล่วงหน้า (Skip Quote Verification) เพื่อคิดเงินสดหน้าร้านได้ทันที

### 4.3 ภาษี ส่วนลด มัดจำ และกรณีพิเศษ
* **VAT / ภาษี:** รองรับทั้งแบบรวมภาษี (Inclusive VAT 7%) และแยกภาษี (Exclusive VAT) ตามการตั้งค่า `CheckoutPolicy`
* **มัดจำ (Deposit):** ลูกค้าสามารถชำระมัดจําก่อน แล้วมาชำระส่วนที่เหลือ ณ หน้าร้านในวันรับสินค้า
* **สินค้าหลายชิ้นใน 1 Booking:** รองรับการผูกสินค้าหลายชิ้นเข้ากับ Booking เดียว โดยระบบจะสร้าง Job งานตรวจแยกรายชิ้น (1 สินค้า = 1 Job ID = 1 Cert ID)
* **การยกเลิก/คืนเงิน (Cancellation & Refund):** มีระบบบันทึก `CancellationRequest` โดยต้องได้รับการอนุมัติจาก Manager/Owner ก่อนทำการคืนเงินหรือคืนเครดิต

---

## 5. Data Structure (ข้อมูลที่ต้องจัดเก็บ)

### 5.1 ข้อมูลหลักในระบบ (Core Entities & Schema)

```mermaid
erDiagram
    CUSTOMER ||--o{ BOOKING : "creates"
    CUSTOMER ||--o{ CREDIT_ENTRY : "has"
    BOOKING ||--o{ JOB : "generates"
    SERVICE_PACKAGE ||--o{ BOOKING : "defines"
    JOB ||--o| CERTIFICATE : "issues"
    BRANCH ||--o{ BOOKING : "locates"

    CUSTOMER {
        int id
        string full_name
        string phone_number
        string email
        string line_id
        string membership_level
        decimal credit_balance
    }

    BOOKING {
        int id
        string booking_no
        string category
        string brand_name
        string model
        json photos
        string payment_method
        string payment_status
        string delivery_method
    }

    JOB {
        int id
        string job_id
        string queue_no
        string serial_number
        string status
        string result
    }

    CERTIFICATE {
        int id
        string certificate_id
        string qr_code_url
        datetime issued_at
    }
```

### 5.2 รายละเอียด Data เก็บอะไรบ้าง

1. **Customer (ลูกค้า):** ชื่อ-นามสกุล, เบอร์โทรศัพท์, อีเมล, LINE ID, เลขผู้เสียภาษี/ที่อยู่ใบกำกับภาษี, ระดับสมาชิก (Tier), ยอดเงินเครดิตคงเหลือ
2. **Booking (รายการจอง):** รหัสบุ๊คกิ้ง, ลูกค้า, สาขา, บริการที่เลือก, หมวดหมู่, แบรนด์, รุ่น, รูปถ่ายสินค้า (Array of URLs), วิธีชำระเงิน, สถานะการชำระเงิน, วิธีรับคืน, ที่อยู่จัดส่ง
3. **Job / Item (สินค้าแต่ละชิ้น):** รหัสงานตรวจ (Job ID), รหัสคิว (Queue No), หมายเลข Serial Number, สี, วัสดุ, อุปกรณ์ที่มาด้วย (กล่อง/ถุงผ้า/การ์ด), รหัส Tag Code, สถานะการตรวจ, ผลการตรวจ (Authentic / Counterfeit / Unknown)
4. **Transaction / Receipt:** เลขที่ใบเสร็จ, ยอดรวมก่อนภาษี, ภาษีมูลค่าเพิ่ม, ยอดส่วนลด, ยอดชำระสุทธิ, ช่องทางการชำระ (Cash/Transfer/Credit Wallet), ผู้ทำรายการ (FrontDesk Staff ID)
5. **Permissions & Access Control:**
   - `admin / manager`: ดูและแก้ไขได้ทุกส่วน อนุมัติการยกเลิก/คืนเงิน
   - `front` (FrontDesk): สร้าง/แก้ไข Booking, ดำเนินการ POS, พิมพ์ใบเสร็จ, สร้าง Job (ไม่สามารถแก้ไขผลการตรวจหรือตารางราคาได้)
   - `expert`: อ่านข้อมูลสินค้า, บันทึกผลการตรวจ และออก Certificate (ไม่สามารถแก้ไขยอดเงิน/ใบเสร็จได้)
   - `customer`: ดูเฉพาะข้อมูลและประวัติงานของตนเอง

---

## 6. UI/UX Design Specifications

### 6.1 หน้าจอหลักในระบบ (App Pages)
1. **Public/Customer Portal:**
   - หน้าจองคิวตรวจสินค้าออนไลน์ (`/booking`): ฟอร์มรับเรื่องจองคิวนัดตรวจสินค้า อัปโหลดรูป คิดยอด และเลือกช่องทางชำระเงิน
   - หน้าตรวจสอบสถานะงานตรวจ / ตรวจสอบ E-Certificate (`/verify-cert/[id]`)
   - หน้าสะสมเครดิต / ประวัติการใช้บริการ (`/dashboard`)
2. **FrontDesk / Admin POS Portal:**
   - หน้าตารางรายการจอง (`/administator/booking-list`)
   - หน้าจอ POS รับเรื่องหน้าร้านและออกใบเสร็จ (`/administator/walk-in`)
   - หน้าติดตามรายการงานตรวจ (`/administator/job-list`)
3. **Expert Inspection Portal:**
   - หน้าจอผู้เชี่ยวชาญบันทึกผลการตรวจและอัปโหลดรูปหลักฐาน (`/expert/inspect/[jobId]`)
4. **Management & Settings:**
   - หน้าจอด้านการเงินและตารางราคา (`/admin/pricing-matrix`)
   - หน้าจอรายงานสรุปผู้บริหาร (`/admin/reports`)

### 6.2 อุปกรณ์และภาษาที่รองรับ
* **อุปกรณ์ที่รองรับ:** Responsive UI รองรับการใช้งานผ่าน Desktop (คอมพิวเตอร์หน้าร้าน), Tablet (iPad สำหรับแอดมิน/ผู้ตรวจ) และ Mobile (สำหรับลูกค้า)
* **ภาษาหลัก:** ภาษาไทยเป็นหลัก (Thai First UI) พร้อมรองรับคำศัพท์ภาษาอังกฤษสำหรับชื่อแบรนด์และหมวดหมู่สินค้าแบรนด์เนม

---

## 7. Technical Architecture & Infrastructure

### 7.1 Tech Stack ปัจจุบัน (Production Stack)
* **Frontend Framework:** Next.js (TypeScript, React 18, Custom CSS/Tailwind)
  - Deployment: **Vercel Platform** (`https://www.trustlabthailand.com`)
* **Backend Framework:** Django 5.0 (Python 3.12, Django REST Framework)
  - Containerization: **Docker & Docker Compose**
  - Deployment: **Cloud VPS** (`app2.tanchonhomserverxxx.online`) ด้วย Gunicorn WSGI Server + Nginx Reverse Proxy
* **Database:** PostgreSQL (Dockerized container บน VPS)
* **Authentication:** JWT (JSON Web Tokens) จัดเก็บใน client localStorage/cookies

> [!NOTE]
> **หมายเหตุเรื่อง Stack (PHP 8 + MySQL vs Django + Next.js):**  
> ปัจจุบันโปรเจกต์ถูกพัฒนาและขึ้นระบบ Production ด้วย **Next.js + Django + PostgreSQL** เรียบร้อยแล้ว ซึ่งมีโครงสร้าง API และ Database Model ครอบคลุมฟังก์ชันทั้งหมดแล้ว การย้ายไปใช้ PHP 8 + MySQL อาจทำให้เสียเวลาในการเขียน Business Logic ใหม่ทั้งหมด จึงแนะนำให้พัฒนาต่อยอดบน Stack เดิม

### 7.2 ระบบการพิมพ์ใบเสร็จ (Printing Architecture)
* ใช้ **Browser Native Print API** ร่วมกับ HTML/CSS Template `@media print`
* รองรับ Layout 2 รูปแบบ:
  1. `Slip 80mm`: ตั้งค่า CSS `@page { size: 80mm auto; margin: 0; }` สำหรับ thermal printer หน้าร้าน
  2. `A4 Document`: ตั้งค่า CSS สำหรับพิมพ์ใบเสร็จรับเงิน/ใบกำกับภาษีอย่างย่อ และใบรับรอง E-Cert

### 7.3 การสำรองข้อมูลและ Logs (Backup & Logging)
* **Database Backup:** Cron job สำรองข้อมูล PostgreSQL ทุกวันไปยัง Cloud Storage / Remote Server
* **Log System:** Django Logging จัดเก็บ error logs และ audit logs การทำรายการของพนักงานย้อนหลัง

---

## 8. Non-Functional Requirements

1. **Multi-Branch Support:** รองรับการขยายสาขาในอนาคต (โครงสร้างข้อมูลมี `branch_id` กำกับทุก Transaction)
2. **Concurrent Users & Volume:** รองรับการทำรายการพร้อมกันมากกว่า 50-100 สถาบัน/สาขา ปริมาณงานตรวจรองรับ 200-500 ชิ้น/วัน
3. **SLA & Performance:**
   - หน้า POS หน้าร้านต้องโหลดข้อมูลและสรุปยอดชำระได้ภายใน 1-2 วินาที
   - การออกใบเสร็จและสร้าง Job งานตรวจต้องเสร็จสิ้นภายในไม่เกิน 3 วินาที
4. **Security & Data Integrity:**
   - รหัสผ่านผู้ใช้เข้ารหัสด้วย PBKDF2/Bcrypt
   - มีระบบ Idempotency Key (`request_key`) ป้องกันการกดสร้าง Booking หรือคิดเงินซ้ำซ้อน

---

## 9. Schedule & Budget (กำหนดการและงบประมาณ)

* **สถานะการพัฒนา:** Phase 1 (Core POS, Booking, Receipt A4/80mm, Pricing, Job Queue) เสร็จสิ้นและเปิดใช้งานแล้ว
* **Phase 2 (ตารางปรับปรุงถัดไป):** ระบบแจ้งเตือน LINE/WeChat OA, สรุปรายงานแดชบอร์ดระดับสูง
* **งบประมาณ & ทีมงาน:** (ระบุรายละเอียดตามข้อตกลงของทีมพัฒนา)

---

## 10. Open Questions & Recommendations (ประเด็นที่ต้องตัดสินใจเพิ่มเติม)

1. **การจัดการตารางราคา (Package Price Matrix UI):**
   - *สถานะปัจจุบัน:* มีตาราง `PackagePrice` ในระบบ แต่ยังใช้ข้อมูลตั้งต้นจาก Backend/Migration
   - *ข้อแนะนำ:* ควรสร้างหน้าจอ UI สำหรับ Admin/Manager ให้สามารถติ๊กเลือก แบรนด์ + หมวดหมู่ + ราคา ได้ง่ายโดยไม่ต้องพึ่งพา Programmer
2. **จุดประสงค์และตำแหน่งของ "บันทึกผลตรวจ":**
   - *สถานะ:* ดำเนินการย้ายออกจากหน้า Walk-in POS แล้ว เพื่อให้การทำรายการหน้าร้านรวดเร็ว
   - *ข้อแนะนำ:* ยืนยันให้กระบวนการบันทึกผลตรวจ (Authentic/Fake) เป็นหน้าที่ของผู้เชี่ยวชาญในหน้า `/expert` หรือ `/administator/job-list` เท่านั้น
3. **การพิมพ์ผ่าน Print Server / Direct Thermal Printer Driver:**
   - *ข้อแนะนำ:* ในอนาคตหากต้องการให้กดปุ่มปุ๊บ เครื่องพิมพ์เด้งพิมพ์ทันทีโดยไม่ต้องผ่าน Print Dialog ของ Web Browser สามารถติดตั้ง QZ Tray หรือ Web Print Server Service เพิ่มเติมที่เครื่อง POS ได้
