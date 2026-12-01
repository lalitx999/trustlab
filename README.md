# TRUST LAB THAILAND

ระบบหลังบ้านและเว็บไซต์ของ **TRUST LAB THAILAND** สำหรับบริการตรวจสอบความแท้ของสินค้าแบรนด์เนม (Luxury Authentication)

ระบบครอบคลุมงานตั้งแต่ลูกค้าจองคิวออนไลน์หรือส่งของหน้าร้าน (Walk-in) ไปจนถึงชำระเงิน ถ่ายภาพและตรวจสอบสินค้า ออกใบรับรอง (Certificate) เป็น PDF พร้อม QR สำหรับตรวจสอบ และส่งสินค้าคืนลูกค้า

---

## สารบัญ

- [ภาพรวมระบบ](#ภาพรวมระบบ)
- [เทคโนโลยีที่ใช้](#เทคโนโลยีที่ใช้)
- [โครงสร้างโปรเจค](#โครงสร้างโปรเจค)
- [เริ่มต้นพัฒนาบนเครื่อง](#เริ่มต้นพัฒนาบนเครื่อง)
- [ตัวแปร Environment](#ตัวแปร-environment)
- [การทดสอบ](#การทดสอบ)
- [การ Deploy](#การ-deploy)
- [หน้าหลักของระบบ](#หน้าหลักของระบบ)
- [เอกสารเพิ่มเติม](#เอกสารเพิ่มเติม)
- [ข้อควรระวัง](#ข้อควรระวัง)

---

## ภาพรวมระบบ

```
ลูกค้า / พนักงาน
      │
      ▼
Frontend (Next.js บน Vercel)
      │  HTTPS  ·  NEXT_PUBLIC_API_URL
      ▼
Cloudflare Tunnel
      │
      ▼
Backend (Django REST API ใน Docker บน VPS)  ──►  PostgreSQL
      │
      ├─► LINE Messaging / LINE Login
      ├─► WeChat Work webhook
      ├─► EasySlip (ตรวจสลิป) · PromptPay QR · Omise
      └─► SMTP (ส่งอีเมล)
```

ผู้ใช้แบ่งเป็น 4 กลุ่ม:

| กลุ่ม | ใช้ทำอะไร |
|---|---|
| ลูกค้า | จองคิว ติดตามงาน เติมเครดิตสมาชิก ตรวจสอบใบรับรอง |
| พนักงานหน้าร้าน | รับงาน Walk-in รับชำระเงิน จัดคิว ส่งคืนสินค้า |
| ผู้เชี่ยวชาญ (Expert) | ถ่ายภาพผ่าน Lab Cam บันทึกผลตรวจ |
| แอดมิน | ตั้งราคา VAT แพ็กเกจ โปรโมโค้ด ผู้ใช้ และดูรายงาน |

---

## เทคโนโลยีที่ใช้

| ส่วน | เทคโนโลยี |
|---|---|
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 3, lucide-react |
| Backend | Python 3.14, Django 6.1, Django REST Framework, SimpleJWT |
| ฐานข้อมูล | PostgreSQL 16 |
| เอกสาร PDF | ReportLab (ใช้ฟอนต์ไทย Garuda จาก `fonts-thai-tlwg`) |
| ชำระเงิน | PromptPay QR, EasySlip, Omise |
| แจ้งเตือน | LINE Messaging API, WeChat Work |
| Deploy | Vercel (frontend), Docker + gunicorn + Cloudflare Tunnel (backend) |

> ⚠️ Next.js เวอร์ชันนี้มี breaking changes หลายจุด ก่อนแก้โค้ดฝั่ง frontend ให้อ่านคู่มือใน `node_modules/next/dist/docs/` ก่อน (ดู [AGENTS.md](AGENTS.md))

---

## โครงสร้างโปรเจค

repo นี้รวม frontend และ backend ไว้ในที่เดียว

```
.
├── app/                    # หน้าเว็บ Next.js (App Router)
│   ├── (public)/           #   หน้าสำหรับลูกค้า: หน้าแรก, booking, verify, member ...
│   ├── authenzs/
│   │   ├── administator/   #   หลังบ้านแอดมินและพนักงาน
│   │   └── expert/         #   หน้าสำหรับผู้เชี่ยวชาญ
│   ├── trustlabcam/        #   Lab Cam สำหรับถ่ายภาพงาน
│   └── login/              #   ล็อกอิน (รวม LINE Login callback)
├── components/             # React components (public/, workflow/, ui/)
├── lib/                    # API client และ helper ฝั่ง frontend
├── public/                 # รูปภาพและไฟล์ static ของเว็บ
│
├── api/                    # Django app หลัก
│   ├── models.py           #   โมเดลข้อมูล (ตั้งชื่อตารางเอง เช่น customers, bookings, jobs)
│   ├── views.py            #   API endpoints ทั่วไป
│   ├── workflows.py        #   workflow รับงาน ชำระเงิน ยกเลิก คืนเงิน ส่งคืน
│   ├── commerce.py         #   คำนวณราคา VAT และเครดิต
│   ├── pdf_generator.py    #   สร้าง PDF ใบรับรอง
│   ├── documents.py        #   Label ส่งคืนและเอกสารอื่น
│   ├── services/           #   LINE และ WeChat
│   ├── migrations/         #   Django migrations
│   └── tests_workflows.py  #   ชุดทดสอบ backend
├── backend_config/         # settings, urls, wsgi ของ Django
├── docs/                   # เอกสารโปรเจค
├── Dockerfile              # image ของ backend
├── docker-compose.yml      # backend + PostgreSQL สำหรับรันบนเครื่องหรือ server
├── requirements.txt        # Python dependencies
├── package.json            # Node dependencies
├── seed_data.py            # ใส่ข้อมูลตั้งต้น (ระดับสมาชิก, บริการ, ราคา ...)
└── manage.py
```

---

## เริ่มต้นพัฒนาบนเครื่อง

### สิ่งที่ต้องมี

- Node.js 20 ขึ้นไป
- Python 3.14
- Docker (แนะนำ สำหรับรัน PostgreSQL) หรือ PostgreSQL 16 ที่ติดตั้งเอง

### 1. Backend

**วิธีที่ 1: รันด้วย Docker (ง่ายที่สุด)**

```bash
cp .env.example .env          # แล้วแก้ค่าใน .env ตามหัวข้อ "ตัวแปร Environment"
docker compose up -d --build
docker compose exec app python manage.py migrate
docker compose exec app python manage.py createsuperuser
docker compose exec app python seed_data.py
```

backend จะเปิดที่ `http://127.0.0.1:8000` (API อยู่ที่ `/api/` และ Django Admin อยู่ที่ `/admin/`)

**วิธีที่ 2: รันด้วย virtualenv**

```bash
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env          # ตั้ง DB_HOST=localhost และชี้ไปที่ PostgreSQL ของคุณ
python manage.py migrate
python manage.py createsuperuser
python seed_data.py
python manage.py runserver
```

### 2. Frontend

```bash
npm install
echo "NEXT_PUBLIC_API_URL=http://localhost:8000/api" > .env.local
npm run dev
```

เปิด `http://localhost:3000`

| คำสั่ง | ใช้ทำอะไร |
|---|---|
| `npm run dev` | รัน dev server |
| `npm run build` | build สำหรับ production |
| `npm run start` | รันตัวที่ build แล้ว |
| `npm run lint` | ตรวจโค้ดด้วย ESLint |

---

## ตัวแปร Environment

### Backend (`.env`)

ดูตัวอย่างครบชุดได้ที่ [.env.example](.env.example)

| ตัวแปร | คำอธิบาย |
|---|---|
| `DEBUG` | `False` บน production |
| `SECRET_KEY` | ข้อความสุ่มยาว ๆ สำหรับ Django ห้ามใช้ซ้ำข้ามระบบ |
| `ALLOWED_HOSTS` | โดเมนของ backend คั่นด้วย `,` |
| `CORS_ALLOWED_ORIGINS` | โดเมนของ frontend ที่อนุญาตให้เรียก API |
| `CSRF_TRUSTED_ORIGINS` | โดเมนที่อนุญาตให้ส่งฟอร์ม (เช่นหน้า Django Admin) |
| `PUBLIC_SITE_URL` | URL หน้าเว็บ ใช้สร้างลิงก์ Verify ใน QR ของใบรับรอง |
| `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT` | การเชื่อมต่อ PostgreSQL |
| `PROMPTPAY_RECEIVER_ID` | เบอร์หรือเลขผู้เสียภาษีของบัญชีรับเงิน PromptPay |
| `THAI_FONT_PATH` | ฟอนต์ไทยสำหรับ PDF (ใน Docker image ตั้งไว้แล้ว) |
| `PAYMENT_BANK_NAME`, `PAYMENT_ACCOUNT_NAME`, `PAYMENT_ACCOUNT_NUMBER` | บัญชีรับโอน ถ้าเว้นว่างจะปิดช่องทางโอนเงิน |
| `LINE_CLIENT_ID`, `LINE_CLIENT_SECRET`, `LINE_CALLBACK_URL` | LINE Login |
| `LINE_CHANNEL_ACCESS_TOKEN`, `LINE_NOTIFY_TARGET_ID` | ส่งแจ้งเตือนผ่าน LINE |
| `WECHAT_WORK_WEBHOOK_URL` | ส่งแจ้งเตือนเข้ากลุ่ม WeChat Work |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM_EMAIL` | ส่งอีเมล |
| `OMISE_PUBLIC_KEY`, `OMISE_SECRET_KEY` | รับชำระผ่านบัตร |
| `INSTAGRAM_URL`, `LINE_OFFICIAL_URL`, `CERTIFICATE_NOTICE` | ลิงก์และข้อความที่แสดงในใบรับรอง |

### Frontend (`.env.local` หรือตั้งใน Vercel)

| ตัวแปร | คำอธิบาย |
|---|---|
| `NEXT_PUBLIC_API_URL` | URL ของ backend ลงท้ายด้วย `/api` เช่น `https://api.your-domain.example/api` |

> 🔐 ห้าม commit ไฟล์ `.env`, `.env.local` หรือ `.env.production` ขึ้น git เด็ดขาด ไฟล์เหล่านี้ถูกกันไว้ใน `.gitignore` แล้ว

---

## การทดสอบ

```bash
python manage.py test api.tests_workflows --settings=backend_config.test_settings
```

ชุดทดสอบใช้ SQLite แยกจากฐานข้อมูลจริง ไม่กระทบข้อมูลใน PostgreSQL

> หมายเหตุ: ณ ธันวาคม 2569 มีเคสทดสอบที่ยัง fail อยู่ 20 ข้อ (fail มาก่อนหน้าแล้ว) ต้องตามแก้ต่อ

---

## การ Deploy

### Frontend: Vercel

1. ผูกโปรเจคกับ Vercel
2. ตั้ง `NEXT_PUBLIC_API_URL` ใน **Vercel → Settings → Environment Variables**
3. Deploy (ค่า `NEXT_PUBLIC_*` ถูกฝังตอน build ถ้าแก้ค่าต้อง deploy ใหม่)

### Backend: Docker บน VPS

backend รันด้วย Docker Compose 3 ส่วน: PostgreSQL, Django (gunicorn) และ `cloudflared` ที่ต่อ Cloudflare Tunnel ออกอินเทอร์เน็ต จึงไม่ต้องเปิด port ของ server และไม่ต้องตั้ง SSL เอง

**อัปเดตโค้ดบน server:**

```bash
cd /path/to/trustlab
git pull
docker compose -f <compose-file> up -d --build backend
docker compose -f <compose-file> exec backend python manage.py migrate
docker compose -f <compose-file> exec backend python manage.py collectstatic --noinput
```

**ข้อควรทำก่อน deploy ทุกครั้ง:**

- backup ฐานข้อมูลก่อน migrate:
  ```bash
  docker exec <db-container> pg_dump -U <db-user> -Fc <db-name> > backup_$(date +%Y%m%d).dump
  ```
- ดู migration ที่จะรันก่อนด้วย `python manage.py migrate --plan`
- ตั้ง Cloudflare Tunnel ให้ชี้ไปที่ service `backend:8000`

รายละเอียดเพิ่มเติม: [DEPLOYMENT.md](DEPLOYMENT.md) และ [docs/DEPLOYMENT_VERCEL_BACKEND.md](docs/DEPLOYMENT_VERCEL_BACKEND.md)

---

## หน้าหลักของระบบ

| เส้นทาง | สำหรับ | ใช้ทำอะไร |
|---|---|---|
| `/` | ลูกค้า | หน้าแรก |
| `/services` | ลูกค้า | บริการและราคา |
| `/booking` | ลูกค้า | จองคิวออนไลน์ |
| `/booking/result?token=...` | ลูกค้า | ลิงก์ติดตามงานส่วนตัว |
| `/verify` | ทุกคน | ตรวจสอบใบรับรอง |
| `/member` | ลูกค้า | หน้าสมาชิกและเครดิต |
| `/authenzs/administator/dashboard` | แอดมิน | ภาพรวม |
| `/authenzs/administator/walk-in` | พนักงาน | รับงานหน้าร้าน |
| `/authenzs/administator/operations` | พนักงาน | คิว ตรวจเงิน บันทึกผล ยกเลิก คืนเงิน ส่งคืน |
| `/authenzs/administator/settings/*` | แอดมิน | ราคา VAT แพ็กเกจ โปรโมโค้ด ผู้ใช้ |
| `/authenzs/expert/jobs` | ผู้เชี่ยวชาญ | งานที่ต้องตรวจ |
| `/trustlabcam` | ผู้เชี่ยวชาญ | ถ่ายภาพงาน |
| `/admin/` (บน backend) | แอดมิน | Django Admin |

รายการ API ทั้งหมดอยู่ที่ [docs/API_ENDPOINTS.md](docs/API_ENDPOINTS.md)

---

## เอกสารเพิ่มเติม

| เอกสาร | เนื้อหา |
|---|---|
| [docs/SUMMARY.md](docs/SUMMARY.md) | สรุปโปรเจค |
| [docs/PROJECT_STRUCTURE.md](docs/PROJECT_STRUCTURE.md) | โครงสร้างโค้ดแบบละเอียด |
| [docs/DATA_FLOW.md](docs/DATA_FLOW.md) | การไหลของข้อมูล |
| [docs/API_ENDPOINTS.md](docs/API_ENDPOINTS.md) | รายการ API |
| [docs/STAFF_NOTIFICATIONS.md](docs/STAFF_NOTIFICATIONS.md) | ระบบแจ้งเตือนพนักงาน |
| [docs/RISKS_AND_ISSUES.md](docs/RISKS_AND_ISSUES.md) | ความเสี่ยงและปัญหาที่รู้อยู่ |
| [docs/FUTURE_FEATURES.md](docs/FUTURE_FEATURES.md) | ฟีเจอร์ที่วางแผนไว้ |
| [ROADMAP.md](ROADMAP.md) | แผนพัฒนา |

---

## ข้อควรระวัง

- **ข้อมูลลูกค้าอยู่ภายใต้ PDPA** ห้ามนำไฟล์ backup ฐานข้อมูล สลิป หรือรูปสินค้าของลูกค้าขึ้น git หรือที่สาธารณะ โฟลเดอร์ `media/`, `private/` และไฟล์ `.env*` ถูกกันไว้ใน `.gitignore` แล้ว
- **ราคาเก็บเป็น snapshot** ราคาที่ลูกค้าเห็นอ่านจาก `price_snapshot` ของ Booking และ Job ถ้าแก้ราคาใน Django Admin ให้แก้ที่ Job แล้วกด Save ระบบจะซิงก์ snapshot ให้เอง
- **ชื่อตารางในฐานข้อมูลตั้งเอง** (`customers`, `bookings`, `jobs`, `certificates`, `staff_users` ...) ไม่ใช่ชื่อแบบปกติของ Django (`api_*`)
- **backup ฐานข้อมูลก่อน migrate ทุกครั้ง** บน production
