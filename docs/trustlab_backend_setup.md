# 🚀 TrustLab Backend Setup & Deployment Guide

เอกสารสรุปสเปกและไฟล์คอนฟิกสำหรับยก Backend ของโปรเจกต์ **TrustLab** ไปรันบนเครื่องใหม่หรือเซิร์ฟเวอร์ใหม่

---

## 1. Tech Stack & Architecture

* **Framework:** Django `6.1` + Django REST Framework (DRF) `3.18.0`
* **Python Version:** Python `3.11` หรือ `3.12`
* **WSGI Application Server:** Gunicorn `23.0.0`
* **Authentication:** JWT Authentication (`djangorestframework_simplejwt 5.5.1`)
* **Background Worker / Third-Party Services:**
  * **ReportLab `5.0.1` + QRCode `8.2`:** ใช้สร้างเอกสารใบรับรอง PDF และสร้าง QR Code แท็กสินค้า
  * **Pillow `12.3.0`:** จัดการไฟล์รูปภาพสินค้าและหลักฐานการตรวจสอบ
  * **Requests `2.34.2`:** ส่ง Webhook การแจ้งเตือนเข้า **LINE Group** และ **WeChat Work Group**
  * **Omise Payment SDK:** เชื่อมต่อระบบชำระเงิน Omise Gateway

---

## 2. Environment Variables (`.env.example`)

สร้างไฟล์ `.env` ไว้ที่โฟลเดอร์ `/backend/.env` โดยระบุ Key ทั้งหมดดังนี้:

```env
# Database Configuration (PostgreSQL)
DB_NAME=trustlab_db
DB_USER=postgres
DB_PASSWORD=your_secure_db_password
DB_HOST=127.0.0.1  # หรือชื่อ service ใน docker เช่น db
DB_PORT=5432

# Django Core Settings
DEBUG=False
SECRET_KEY=django-insecure-your-production-secret-key-here

# SMTP Mail Configurations
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USE_TLS=True
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_app_password
SMTP_FROM_EMAIL=info@trustlabthailand.com

# LINE API Credentials
LINE_CLIENT_ID=2006394541
LINE_CLIENT_SECRET=your_line_client_secret
LINE_CHANNEL_ACCESS_TOKEN=your_line_channel_access_token

# WeChat Work Group Webhook Key
WECHAT_WORK_WEBHOOK_KEY=your_wechat_webhook_key

# Omise Payment Gateway Keys
OMISE_PUBLIC_KEY=pkey_test_xxxxxxxxxxxx
OMISE_SECRET_KEY=skey_test_xxxxxxxxxxxx
```

---

## 3. Database & Migrations

* **Database Engine:** PostgreSQL 15+ / 16 (`django.db.backends.postgresql` ผ่าน `psycopg2-binary 2.9.12`)
* **Custom User Model:** `api.StaffUser`
* **Command Migration:**
  ```bash
  python manage.py makemigrations
  python manage.py migrate
  ```
* **Initial / Seed Data:**
  ในโปรเจกต์มีสคริปต์สร้างข้อมูลเริ่มต้น (สาขา, บัญชีแอดมินทดสอบ):
  ```bash
  python seed_data.py
  ```

---

## 4. Container & Deployment Setup

### 📄 `backend/Dockerfile`
```dockerfile
FROM python:3.11-slim

# Set environment variables
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

WORKDIR /app

# Install system dependencies for psycopg2 and ReportLab
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libpq-dev \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Install python dependencies
COPY requirements.txt /app/
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend application files
COPY . /app/

# Expose Django port
EXPOSE 8000

# Start Gunicorn server
CMD ["gunicorn", "--bind", "0.0.0.0:8000", "--workers", "3", "backend_config.wsgi:application"]
```

### 📄 `docker-compose.yml`
```yaml
version: '3.8'

services:
  db:
    image: postgres:16-alpine
    container_name: trust_backend_db
    restart: always
    environment:
      POSTGRES_DB: trustlab_db
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres_secure_password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  app:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: trust_backend_app
    restart: always
    command: >
      sh -c "python manage.py migrate &&
             gunicorn --bind 0.0.0.0:8000 --workers 3 backend_config.wsgi:application"
    volumes:
      - ./backend/media:/app/media
      - ./backend/staticfiles:/app/staticfiles
    ports:
      - "8000:8000"
    environment:
      - DB_HOST=db
      - DB_NAME=trustlab_db
      - DB_USER=postgres
      - DB_PASSWORD=postgres_secure_password
      - DB_PORT=5432
    depends_on:
      - db

volumes:
  postgres_data:
```

### 📄 `backend/requirements.txt`
```text
Django==6.1
djangorestframework==3.18.0
djangorestframework_simplejwt==5.5.1
django-cors-headers==4.9.0
psycopg2-binary==2.9.12
gunicorn==23.0.0
whitenoise==6.8.2
python-dotenv==1.2.3
pillow==12.3.0
reportlab==5.0.1
qrcode==8.2
requests==2.34.2
PyJWT==2.13.0
asgiref==3.12.1
sqlparse==0.6.0
certifi==2026.7.22
charset-normalizer==3.5.1
idna==3.19
urllib3==2.7.0
```

---

## 5. Run Steps (วิธีสั่งรันระบบ)

### Option A: รันด้วย Docker Compose (แนะนำสำหรับเซิร์ฟเวอร์)

```bash
# 1. Start containers
docker compose up -d --build

# 2. ตรวจสอบสถานะการทำงาน
docker compose ps

# 3. รัน Migration (ถ้าไม่ได้ใส่ใน startup command)
docker exec -it trust_backend_app python manage.py migrate

# 4. ลงข้อมูล Seed Data เริ่มต้น
docker exec -it trust_backend_app python seed_data.py

# 5. ดู Log การทำงาน
docker logs -f trust_backend_app --tail 50
```

### Option B: รันแบบ Local Direct (Python Virtual Environment)

```bash
# 1. เข้าไปที่โฟลเดอร์ backend
cd backend

# 2. สร้างและ Activate Virtual Environment
python3 -m venv venv
source venv/bin/activate  # บน macOS/Linux

# 3. ติดตั้ง Dependencies
pip install -r requirements.txt

# 4. รัน Database Migrations & Seed Data
python manage.py migrate
python seed_data.py

# 5. Start Development Server
python manage.py runserver 0.0.0.0:8000
```

* **Standard Port:** Port `8000` (API & Admin) และ Database Port `5432`
