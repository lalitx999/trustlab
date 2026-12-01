# จุดที่ต้องระวัง (Risks & Issues)

> อัปเดตล่าสุด: 2 สิงหาคม 2569 — เขียนใหม่ทั้งหมด ทุกข้อยืนยันได้จากการอ่านโค้ดจริงในเรโปนี้ (มีระบุไฟล์/บรรทัดประกอบ) ไม่มีข้อไหนเป็นการเดา

หมายเหตุ: เอกสารชุดก่อนหน้า (2569-07-29) พูดถึงความเสี่ยงฝั่ง backend PHP เช่น CORS wildcard, JWT fallback secret, SQL error leakage ซึ่ง**ไม่สามารถตรวจสอบได้ในรอบนี้** เพราะโค้ด backend ไม่ได้อยู่ในเรโปนี้ เอกสารฉบับนี้จึงพูดถึงเฉพาะความเสี่ยงที่อยู่ใน**โค้ด frontend ที่มีอยู่จริง** เท่านั้น

---

## 🔴 ความเสี่ยงสูง (High)

### 1. ลิงก์คัดลอกยังฝัง `http://localhost:3000` ตรง ๆ — ยังไม่แก้แม้เอกสารเก่าเคยเตือนไว้แล้ว

พบใน 3 จุด ยืนยันจากโค้ดจริง ณ ปัจจุบัน:

- `app/authenzs/administator/auth/certificates/page.tsx` บรรทัด 212 (ฟังก์ชัน `handleCopyLink`):
  ```ts
  const url = `http://localhost:3000/verify?id=${verifyId}`;
  ```
- `app/authenzs/administator/auth/certificates/page.tsx` บรรทัด 276 (ตัวแปร `verifyUrl` ที่ใช้แสดงในหน้า UI)
- `app/authenzs/administator/auth/qr/page.tsx` บรรทัด 11 และ 42 (ฟังก์ชัน `handleCopy` และตัวอย่างลิงก์ที่แสดงบนหน้าจอ)

**ผลกระทบ**: เมื่อระบบขึ้น production จริง (เช่นบน Vercel) พนักงานกดปุ่ม "คัดลอกลิงก์ตรวจสอบ" จะได้ลิงก์ที่ชี้กลับไปที่เครื่อง `localhost:3000` ของตัวเอง ทำให้ลูกค้าที่ได้รับลิงก์นี้ไปกดเปิดจากมือถือแล้วเข้าไม่ถึงเว็บจริง

**วิธีแก้ที่แนะนำ**: เปลี่ยนไปใช้ `window.location.origin` แทนค่า hardcode เช่น
```ts
const url = `${window.location.origin}/verify?id=${verifyId}`;
```

### 2. ไม่มี server-side route protection ให้หน้าแอดมินเลย

`app/authenzs/administator/layout.tsx` ตรวจสอบสิทธิ์ด้วยการอ่าน `localStorage.getItem('token')` ใน `useEffect` (client-side) เท่านั้น และไม่มีไฟล์ `middleware.ts` อยู่ในโปรเจกต์เลย (ตรวจสอบแล้วด้วย `find . -iname "middleware.ts"` ไม่พบ)

**ผลกระทบ**: JavaScript bundle ของทุกหน้าในโซนแอดมิน (รวมถึงโครงสร้าง UI, endpoint ที่เรียก, logic การคำนวณราคา ฯลฯ) จะถูกส่งไปให้ browser ของทุกคนที่เข้า URL นั้นโดยตรง ก่อนที่ JS ฝั่ง client จะทันเช็ค token ด้วยซ้ำ (เห็นการกระพริบของหน้า/เนื้อหาก่อน redirect ได้) ผู้ไม่หวังดีสามารถอ่านโค้ดที่ compile แล้วเพื่อศึกษาโครงสร้างระบบได้ง่าย และเนื่องจากการป้องกันจริงต้องพึ่ง backend ภายนอกที่ไม่ได้อยู่ในเรโปนี้ จึงตรวจสอบไม่ได้ว่า backend เช็คสิทธิ์แน่นหนาแค่ไหน

### 3. `NEXT_PUBLIC_API_URL` และตัว backend ถูกเปิดเผยตรงให้ browser เห็นเต็ม ๆ

`lib/api.ts` ใช้ `process.env.NEXT_PUBLIC_API_URL` ซึ่งตามธรรมเนียมของ Next.js ตัวแปรที่ขึ้นต้นด้วย `NEXT_PUBLIC_` จะถูกฝังลงใน JavaScript bundle ฝั่ง client เสมอ (ไม่ใช่ secret) หน้า `app/authenzs/administator/settings/system/page.tsx` ยังเอาไปแสดงตรง ๆ บนหน้าจอด้วย (`<code>{API_BASE_URL}</code>`)

**ผลกระทบ**: URL จริงของ backend (ไม่ว่าจะเป็นโดเมนหรือ IP) จะถูกมองเห็นได้จากทุกคนที่เปิด dev tools ของเบราว์เซอร์ หรือแค่ดูหน้า System Settings ก็เห็นตรง ๆ เลย ซึ่งนี่เป็นพฤติกรรมปกติของสถาปัตยกรรมแบบ "SPA เรียก API ตรง" (ไม่ผ่าน server-side proxy) — ถ้าต้องการซ่อน URL จริงของ backend จำเป็นต้องเพิ่ม API proxy ผ่าน Next.js Route Handler (`app/api/*/route.ts`) ซึ่งปัจจุบันไม่มีอยู่เลยในเรโปนี้

---

## 🟡 ความเสี่ยงปานกลาง (Medium)

### 4. Token เก็บใน `localStorage` — เสี่ยงต่อการขโมยผ่าน XSS

`lib/api.ts`, `app/login/page.tsx`, `app/trustlabcam/page.tsx` ล้วนเก็บ `token` และ `user` ไว้ใน `localStorage` ซึ่ง JavaScript ใด ๆ ที่รันอยู่บนหน้าเว็บนั้น (รวมถึงสคริปต์อันตรายที่หลุดเข้ามาผ่านช่องโหว่ XSS) สามารถอ่านค่าออกไปได้ทันที ต่างจากการเก็บใน httpOnly cookie ที่ JavaScript อ่านไม่ได้

**ผลกระทบ**: ถ้าเว็บมีช่องโหว่ XSS จุดใดจุดหนึ่ง (เช่น render ข้อความจากลูกค้าที่ไม่ผ่านการ sanitize) ผู้โจมตีสามารถขโมย token ของแอดมิน/พนักงานไปใช้ปลอมตัวได้ทันที

### 5. หมายเลขคิว (`queueNo`) hardcode เป็น `'A012'` ตายตัว

`app/authenzs/administator/walk-in/page.tsx` ในฟังก์ชัน `handleCreateJob` บรรทัด 779:
```ts
queueNo: 'A012',
```
ทุกงานที่สร้างผ่านหน้า Walk-in จะแสดงหมายเลขคิว `A012` เหมือนกันหมดในหน้าสรุปผล ไม่ได้ขอเลขคิวจริงจาก backend เลย ถ้าใช้งานจริงพนักงานจะสับสนเรื่องลำดับคิวได้

### 6. หน้า "Customer Directory" แสดงข้อมูล mock ที่ hardcode ไว้ ไม่ใช่ข้อมูลจริง

`app/authenzs/administator/customers/page.tsx` เรียก `api.get('jobs')` แต่ไม่ได้ใช้ผลลัพธ์เลย แล้วตั้งค่า `customers` เป็น array ที่เขียนตรง ๆ ในโค้ด 2 รายการ ("คุณอรทัย จันทร์สว่าง", "คุณวิภาวินทร์ เกียรติทวี") — หน้านี้จะแสดงข้อมูลเดิม 2 แถวตลอดไปไม่ว่าฐานข้อมูลจริงจะมีลูกค้ากี่คนก็ตาม เป็นฟีเจอร์ที่ดูเหมือนใช้งานได้แต่จริง ๆ ยังไม่เสร็จ

### 7. หน้า "Analytics" ไม่เชื่อมกับข้อมูลจริงเลย

`app/authenzs/administator/analytics/page.tsx` ไม่เรียก API ใด ๆ เลย ตัวเลขกราฟ (75% / 15% / 10%) เป็นค่าคงที่ที่เขียนตรง ๆ ในไฟล์ ไม่สะท้อนข้อมูลจริงในระบบ

### 8. QR Code สำหรับชำระเงิน (PromptPay) เป็นของจำลอง ไม่ใช่ QR จริง

ทั้งใน `app/(public)/booking/page.tsx` (Step 7) และ `app/authenzs/administator/walk-in/page.tsx` ใช้รูปภาพจาก Unsplash (`images.unsplash.com`) วางทับด้วยข้อความยอดเงิน ไม่ได้เป็น QR Code PromptPay ที่ generate จริงและสแกนได้ ส่วน URL `${API_BASE_URL}/public/qrcode?text=PROMPTPAY_PAYLOAD_AMOUNT_${finalCost}` ที่ใช้ใน `walk-in/page.tsx` และ `pos-display/page.tsx` ก็เป็นการยิงไป backend ภายนอกที่ตรวจสอบไม่ได้ว่า generate payload ตามมาตรฐาน PromptPay จริงหรือไม่

### 9. ลิงก์ในหน้า Footer ชี้ไปหน้าที่ยังไม่มีอยู่จริง

`components/public/Footer.tsx` มีลิงก์ `/privacy-policy` และ `/terms` แต่ในโฟลเดอร์ `app/(public)/` ไม่มี route เหล่านี้อยู่จริง (ตรวจสอบด้วย `find app -iname "*privacy*" -o -iname "*terms*"` ไม่พบ) กดแล้วจะเจอหน้า 404 มาตรฐานของ Next.js ทุกหน้าในเว็บที่มี Footer จะมีลิงก์เสียนี้ครบ

### 10. Login ด้วย LINE เป็นปุ่ม mock ที่ยังใช้งานจริงไม่ได้

`app/login/page.tsx` มีปุ่ม "LINE Login" ที่ลิงก์ไปยัง:
```
https://access.line.me/oauth2/v2.1/authorize?...&client_id=MOCK_CLIENT_id&...
```
`client_id=MOCK_CLIENT_id` เป็นค่าจำลอง ไม่ใช่ LINE Channel ID จริง กดปุ่มนี้จะพาไปหน้า error ของ LINE OAuth แน่นอน ถ้าไม่ตัดออกก่อนขึ้น production ผู้ใช้จะสับสน

### 11. ไม่มี error boundary — โค้ดพังจุดเดียวหน้าเว็บล่มทั้งหน้า

ไม่พบไฟล์ `error.tsx` ใน `app/` (Next.js App Router รองรับ error boundary ผ่านไฟล์นี้) ถ้าคอมโพเนนต์ใดเกิด runtime error ระหว่าง render ผู้ใช้จะเห็นหน้าจอ error ทั่วไปของ Next.js/React แทนที่จะเป็นข้อความที่ออกแบบมาให้เข้ากับธีมเว็บ และผู้ใช้จะไม่มีทางกู้คืนหน้าได้ง่าย ๆ นอกจาก refresh

### 12. Route ของแอดมินใช้ "การสะกดผิดโดยตั้งใจ" เป็นมาตรการความปลอดภัย (security by obscurity)

`app/authenzs/administator/` (สะกดผิดทั้ง `authenzs` และ `administator`) — หน้า `settings/system/page.tsx` ในระบบเรียกสิ่งนี้ตรง ๆ ว่า "Admin Path Cloaking" และบอกว่า "เปิดใช้งาน (Active)" นี่ไม่ใช่การป้องกันความปลอดภัยที่แท้จริง เพราะ URL path ถูกส่งไปให้ browser ของทุกคนอยู่ดี (ปรากฏใน network tab, ปรากฏใน source ของ JS bundle, และเดี๋ยวก็หลุดไปอยู่ใน browser history/bookmark ของพนักงานเอง) ไม่ควรใช้แทนการยืนยันสิทธิ์จริง

---

## 🟢 ความเสี่ยงต่ำ / จุดสังเกต (Low / Notes)

### 13. โค้ดที่ติดตั้งไว้แต่ไม่ได้ใช้งาน (dead code)

- `components/ui/Button.tsx` และฟังก์ชัน `cn()` ใน `lib/utils.ts` — grep แล้วไม่มีไฟล์ใน `app/` import ไปใช้เลยสักที่ ทุกหน้าเขียน `<button className="...">` แบบ inline เอง ทำให้สไตล์ปุ่มไม่สอดคล้องกันในหลายหน้า (ปุ่มแต่ละหน้าดูคล้ายกันแต่โค้ด duplicate กันหมด)

### 14. รูปภาพที่อัปโหลดถูกส่งเป็น base64 ใน JSON body แทน multipart/form-data

ทั้งหน้า booking (สูงสุด 20 รูป) และหน้า walk-in/trustlabcam (สูงสุด 20 รูป) แปลงรูปเป็น base64 string แล้วส่งรวมไปกับ JSON — วิธีนี้ทำให้ payload มีขนาดใหญ่กว่าการส่งไฟล์แบบ multipart ประมาณ 33% และเสี่ยงชนกับ limit ขนาด request body ของ backend/proxy ได้ง่ายกว่าถ้ารูปมีความละเอียดสูง

### 15. การ validate ฟอร์มใช้ `alert()`/`confirm()` ของเบราว์เซอร์เป็นหลักในหลายหน้า

หน้าในโซนแอดมิน (`jobs/page.tsx`, `settings/pricing/page.tsx`, `settings/users/page.tsx`, `membership/page.tsx`) ใช้ `alert()` และ `confirm()` มาตรฐานของเบราว์เซอร์แทนที่จะใช้ระบบ Toast ที่มีอยู่แล้วในโปรเจกต์ (`useToast` จาก layout) ทำให้ประสบการณ์ใช้งานไม่สม่ำเสมอ (บางหน้าใช้ Toast สวย ๆ บางหน้าเด้ง popup แบบเบราว์เซอร์)

### 16. `.env.production` มีแค่ตัวแปรเดียว ไม่มีการตรวจสอบว่าตั้งค่าครบ

ไฟล์ `.env.production` มีเฉพาะ `NEXT_PUBLIC_API_URL` ไม่มีกลไกใดตรวจสอบว่าตัวแปรนี้ถูกตั้งค่าไว้ถูกต้องก่อน build/deploy หากลืมตั้งค่าไว้ แอปจะ fallback ไปที่ `http://localhost/trust_backend` แบบเงียบ ๆ โดยไม่มี warning ตอน build เลย ซึ่งจะทำให้แอป production ทั้งเว็บใช้งานไม่ได้เพราะยิง request ไปที่ localhost ของเครื่อง user เอง
