# 📍 ROADMAP — TRUST LAB THAILAND

ระบบตรวจสอบรับรองสินค้าแบรนด์เนมสุดหรูแบบครบวงจร (Luxury Authentication Platform)

---

## 📋 1. สรุปภาพรวมโครงการ (Executive Summary)
*   **คำอธิบายโครงการ:** TRUST LAB Thailand คือแพลตฟอร์มสำหรับรับงานตรวจสอบสินค้าแบรนด์เนมแอดมิน, ผู้เชี่ยวชาญ และบริการเช็คผลออนไลน์สำหรับลูกค้าทั่วไปผ่านระบบสแกน QR Code หรือป้อนหมายเลขใบรับรองอิเล็กทรอนิกส์ (Certificate of Authenticity)
*   **สถาปัตยกรรมทางเทคนิค (Decoupled Architecture):**
    *   **ระบบหน้าบ้าน (Frontend):** Next.js 16.2.10 (React 19.2.4) + TypeScript + Tailwind CSS 3.4.19
    *   **ระบบหลังบ้าน (Backend):** Vanilla PHP (Custom MVC Pattern) + MySQL
*   **สถานะปัจจุบัน:** อยู่ในขั้นทดสอบระบบก่อนนำขึ้นใช้งานจริง (ยังตรวจพบลิงก์ Hardcoded `localhost` และจุดเสี่ยงด้านความปลอดภัยบางจุด)

---

## 🗺️ 2. แผนที่นำทางไฟล์สำคัญ (Core Files & Dependency Map)

### 📂 ไฟล์แกนหลัก 20% (Core Cores)
1.  **REST API Client:** [lib/api.ts](file:///Users/tanchonl/Documents/trustlab/trustlab/lib/api.ts) — จัดการ HTTP requests ส่งหาเซิร์ฟเวอร์หลังบ้าน ควบคุมการแนบ Bearer Token และ Auto-Logout เมื่อโทเค็นหมดอายุ (401 Unauthorized)
2.  **Admin Console Layout:** [app/authenzs/administator/layout.tsx](file:///Users/tanchonl/Documents/trustlab/trustlab/app/authenzs/administator/layout.tsx) — ดักกรองเซสชันผู้ใช้อยู่แผงแอดมิน จัดหา Sidebar เมนูนำทาง และระบบแสดง Toast สไลด์แจ้งเตือนความสำเร็จ/ล้มเหลว
3.  **Public Verification Page:** [app/(public)/verify/page.tsx](file:///Users/tanchonl/Documents/trustlab/trustlab/app/%28public%29/verify/page.tsx) — หน้าเว็บสาธารณะสำหรับให้บุคคลภายนอกป้อน Certificate ID หรือแสกนสัญญางานเพื่อตรวจสอบข้อมูลของแท้ (AUTHENTIC)
4.  **Admin Certificate Office:** [app/authenzs/administator/auth/certificates/page.tsx](file:///Users/tanchonl/Documents/trustlab/trustlab/app/authenzs/administator/auth/certificates/page.tsx) — แผงควบคุมออกเอกสาร คัดลอกลิงก์ตรวจสอบผล และระงับใบรับรองสินค้า

### 🔄 แผนภาพการเชื่อมโยงระบบ (Dependency Map)
```text
[verify/page.tsx] (ลูกค้าสแกน QR / ค้นหา)
   │
   ▼
[lib/api.ts] (ส่ง HTTP Requests ไปยังหลังบ้าน)
   │
   ├─► [index.php] (Backend Entry Point - API Gateway)
   │       │
   │       ├─► [src/Config/Database.php] (เชื่อมฐานข้อมูล MySQL PDO)
   │       │
   │       ├─► [src/Routes/api.php] (Router นำคำขอไป Controller)
   │       │       │
   │       │       ├─► [src/Middleware/AuthMiddleware.php] (ถอดรหัสและเช็คสิทธิ์ JWT)
   │       │       │
   │       │       └─► [src/Controllers/CertificateController.php] (ออกใบรับรองสินค้า)
   │       │                ├─► [src/Models/Certificate.php]
   │       │                └─► [src/Libraries/fpdf.php]
```

---

## 🚨 3. จุดที่ต้องระวังและปรับปรุงด่วน (Risks & Critical Issues)

| ลำดับ | จุดที่พบปัญหา | รายละเอียดความเสี่ยง | แนวทางการปรับปรุงแก้ไข |
| :--- | :--- | :--- | :--- |
| 1 | **Hardcode `localhost:3000`** | พบลิงก์ URL ตรวจสอบชี้หา localhost ตรงๆ ในปุ่มคัดลอกแผงแอดมิน:<br>- [certificates/page.tsx#L212](file:///Users/tanchonl/Documents/trustlab/trustlab/app/authenzs/administator/auth/certificates/page.tsx#L212)<br>- [certificates/page.tsx#L276](file:///Users/tanchonl/Documents/trustlab/trustlab/app/authenzs/administator/auth/certificates/page.tsx#L276)<br>- [qr/page.tsx#L11](file:///Users/tanchonl/Documents/trustlab/trustlab/app/authenzs/administator/auth/qr/page.tsx#L11)<br>- [qr/page.tsx#L42](file:///Users/tanchonl/Documents/trustlab/trustlab/app/authenzs/administator/auth/qr/page.tsx#L42) | ปรับปรุงให้ดึงค่าโดเมนปัจจุบันแบบไดนามิก:<br>`const verifyUrl = \`\${window.location.origin}/verify?id=\${verifyId}\`;` |
| 2 | **CORS Wildcard (`*`) ในฝั่ง API** | หลังบ้านเปิดสิทธิ์ `Access-Control-Allow-Origin: *` หลวมเกินไป เสี่ยงต่อการโดนโจมตีแบบแอบดึงข้อมูลลูกค้า | ดึงค่าโดเมนของหน้าบ้านจากไฟล์สภาพแวดล้อม `.env` มากำหนดใน HTTP Header ของ `CorsMiddleware.php` และ `index.php` |
| 3 | **ข้อมูล SQL Error รั่วไหล** | ระบบส่งคืนข้อความ SQL Error ละเอียดตรงไปยังฝั่ง Client เมื่อเกิดปัญหารัน SQL ไม่ได้ เสี่ยงต่อการโดนเจาะระบบ | ตรวจสอบตัวแปรสภาพแวดล้อม `APP_DEBUG` หากรันบนโปรดักชัน ให้ซ่อนข้อมูล MySQL Error และพ่นเฉพาะข้อความทั่วไป |
| 4 | **Fallback JWT Secret Key หละหลวม** | หากไม่มีการประกาศ `JWT_SECRET` ใน `.env` หลังบ้านจะใช้คีย์ดีฟอลต์ `'default-secret'` คลุมระบบความปลอดภัย | ลบค่า Fallback หากตัวแปร JWT_SECRET ใน `.env` ว่าง ให้ยกเลิกประมวลผลระบบและพ่น Error เพื่อความปลอดภัยสูงสุด |

---

## 🛠️ 4. แผนงานการพัฒนาในอนาคต (Future Enhancements Roadmap)

### 💬 ฟีเจอร์ที่ 1: ระบบส่งใบรับรองด้วย LINE Official Account (LINE OA Bot)
*   **เมื่อต้องการพัฒนา:** 
    1.  ระบุคีย์ `LINE_CHANNEL_ACCESS_TOKEN` ใน `.env` ของเซิร์ฟเวอร์หลังบ้าน
    2.  สร้างคลาสผู้ช่วยส่งคำขอที่ `src/Services/LineOAService.php`
    3.  ปรับปรุงคำสั่งส่งในฟังก์ชัน `send()` ของ `src/Controllers/CertificateController.php`

### 🧠 ฟีเจอร์ที่ 2: ระบบตรวจหาจุดปลอมแปลงด้วย AI (AI-Powered Counterfeit Assistant)
*   **เมื่อต้องการพัฒนา:**
    1.  สร้างตารางฐานข้อมูลและเขียน Endpoint `POST /jobs/{id}/ai-analyze` ใน `src/Routes/api.php`
    2.  สร้าง `AIAnalysisController.php` เพื่อสั่งส่งรูป Close-up ไปวิเคราะห์ที่ Cloud Vision API หรือ API โมเดลเฉพาะ
    3.  เพิ่ม UI ปุ่ม **"ตรวจด้วย AI Assistant"** ที่หน้าควบคุมประวัติงานตรวจสอบเพื่อแสดงสเตตัสความถูกต้อง

### 📜 ฟีเจอร์ที่ 3: ระบบตรวจสอบสิทธิ์พนักงานอย่างละเอียด (Audit Trail System)
*   **เมื่อต้องการพัฒนา:**
    1.  สร้างฟังก์ชันสำหรับบันทึกการทำงานใน `src/Helpers/AuditLogger.php`
    2.  เรียกบันทึกทุกครั้งที่มีการเปลี่ยนสถานะใบรับรองหรือแก้ไขราคาบริการลูกค้า
    3.  สร้างหน้าจอแสดงตารางประวัติผู้ใช้งานที่แอดมินเข้าถึงได้ที่ `/app/authenzs/administator/reports/audit/page.tsx`
