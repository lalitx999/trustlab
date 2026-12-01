# Deploy: Vercel frontend + Git-managed Django backend

สถานะ 16 ก.ย. 2569: เตรียมโค้ดและตัวอย่าง config แล้ว ยังไม่ได้ push หรือ deploy และยังต้องตั้งราคา/VAT ที่อนุมัติจริง

## โครงสร้าง repository

frontend อยู่ trustlab/ (โฟลเดอร์ที่มี package.json) และ backend มี Git repository แยกที่ trustlab/backend/ ต้องตรวจ branch/remote ของแต่ละ repository ก่อน commit/push ห้าม git add ทั้ง workspace เพราะมีงานเดิมและ dependency/build ที่ติด index อยู่จำนวนมาก

## Vercel

- เลือก root directory ที่มี package.json; framework Next.js; build `npm run build`
- ตั้ง NEXT_PUBLIC_API_URL เป็น HTTPS backend เช่น https://api.example.com/api ไม่มี slash ท้าย
- ตั้งก่อน build ทุก environment (Production/Preview) เพราะค่าถูกฝังใน JavaScript; เปลี่ยนค่าแล้วต้อง rebuild
- ไม่ใส่ DB password, SECRET_KEY หรือ LINE secret ใน NEXT_PUBLIC_*
- Docker standalone output ใช้เฉพาะเมื่อกำหนด DOCKER_BUILD=true; Vercel ไม่ต้องใช้
- Preview แต่ละโดเมนที่ต้องเข้าถึง API ต้องอยู่ใน CORS_ALLOWED_ORIGINS ฝั่ง backend

## Backend server

1. ตรวจ remote/branch และ working tree ของ backend; push เฉพาะงานที่ตรวจแล้ว จากนั้น server ใช้ git pull --ff-only หรือ deployment hook ที่มีอยู่
2. สำรอง PostgreSQL และ media พร้อมทดสอบ restore; ห้ามลบ volume เดิม
3. คัดลอก .env.example เป็น .env บน server และกรอก secret, database, allowed hosts, CORS, public URL และ PromptPay receiver จริง
4. ถ้ามี PostgreSQL เดิม ให้ใช้ DB_HOST/DB credentials เดิมและปรับ compose ให้ตรง ห้ามสลับไป volume ใหม่โดยคิดว่าข้อมูลจะย้ายเอง
5. Build image: `docker compose build app`
6. ตรวจ migration ก่อน: `docker compose run --rm app python manage.py migrate --plan`
7. เมื่อตรวจ backup และแผนแล้ว: `docker compose run --rm app python manage.py migrate`
8. รวบรวม static: `docker compose run --rm app python manage.py collectstatic --noinput`
9. ตรวจ config: `docker compose run --rm app python manage.py check --deploy`
10. เริ่ม service: `docker compose up -d app`

Compose ไม่รัน migration อัตโนมัติเมื่อ restart; ต้องตรวจและรันในขั้น release เสมอ Dockerfile ใช้ Python 3.14 ตาม runtime ที่ตรวจโค้ดปัจจุบัน ไม่ใช้ Python 3.11 กับ Django 6.1

## Reverse proxy และไฟล์

- ใช้ HTTPS หน้า backend และส่ง Host / X-Forwarded-Proto ให้ Django จาก proxy ที่ไว้ใจได้เท่านั้น
- Proxy /api/ และ /admin/ ไป 127.0.0.1:8000 พร้อมจำกัดขนาด request ให้สอดคล้อง DATA_UPLOAD_MAX_MEMORY_SIZE
- Serve /static/ จาก staticfiles; ปัจจุบันรูปสินค้าเดิมใช้ /media/ ต้องตั้ง proxy/media ตาม deployment เดิม
- ห้ามเปิด listing และห้ามเปิด /media/slips/ ต่อสาธารณะ; สลิปใหม่เก็บแบบ private ผ่าน API ที่ตรวจสิทธิ์
- ตั้ง THAI_FONT_PATH; image มี fonts-thai-tlwg สำหรับ Label ภาษาไทย
- backend/assets มีโลโก้ที่ใช้สร้าง PDF โดยไม่ต้องอ่านไฟล์จาก frontend deployment
- ตั้ง CERTIFICATE_NOTICE, INSTAGRAM_URL, LINE_OFFICIAL_URL หลังได้รับข้อความ/ลิงก์อนุมัติ; ทดสอบความยาวข้อความก่อนใช้จริง

## หลัง migration

- 0015–0018 เพิ่มข้อมูล workflow และแพ็กเกจ โดยไม่แปลงอายุ/ราคาในรายการเดิม
- ตรวจสาขาจริงให้มีข้อมูลและ is_active=True ผ่าน Django Admin; API สาธารณะไม่สร้างสาขาตัวอย่างอัตโนมัติ
- เปิดหน้า /authenzs/administator/settings/checkout ด้วย Admin ตั้งตารางราคาแต่ละ Category/Brand/Member, VAT และค่าส่ง แล้วติ๊กอนุมัตินโยบาย
- Photo ใช้ฐาน 500 บาท; รวม VAT หรือบวก VAT ตามนโยบายที่ Admin ยืนยัน
- รายการเก่าที่ไม่มี price_snapshot ต้องตรวจทานข้อมูลก่อนรับเข้าคิวใหม่ ไม่มีการเหมาจับคู่บริการเก่า
- /authenzs/administator/operations ใช้ตรวจสลิป รับเงินสด/EDC ตรวจงาน ยกเลิก คืนเงิน และส่งคืน
- ยังไม่เปิด Corporate Postpaid หรือ gateway บัตรออนไลน์; endpoint mock ถูกปิด

## การทดสอบก่อน release

- `backend/venv/bin/python -B backend/manage.py test api.tests_workflows --settings=backend_config.test_settings`
- `npm run build` และ `npx tsc --noEmit --incremental false`
- ชุดทดสอบอัตโนมัติใช้ SQLite แยก ไม่แตะ DB จริง; ต้องทดสอบ concurrent approvals และ migration กับ PostgreSQL staging เพิ่มก่อน production
- ทดสอบ browser/mobile และ UAT ด้วยการชำระจำลองในฐานทดสอบ ไม่ส่งเงินจริง
- ติดตาม pending_review, รายการเครดิต, cancellation/refund และสินค้ารอคืนหลังเปิด
