# เทคโนโลยีที่ใช้ (Tech Stack)

> อัปเดตล่าสุด: 2 สิงหาคม 2569 — เขียนใหม่ทั้งหมดจากเนื้อหาจริงใน `package.json` (ไม่ใช่เดา/คาดการณ์)

## Dependencies (ของจริง — ใช้งานตอนรัน production)

จากไฟล์ `package.json`:

| แพ็กเกจ | เวอร์ชัน | ใช้ทำอะไรในโปรเจกต์นี้ |
| :--- | :--- | :--- |
| `next` | `16.2.10` | เฟรมเวิร์กหลัก ใช้ App Router (`app/` directory), image optimization (`next/image`), font optimization (`next/font/google`) |
| `react` | `19.2.4` | UI library หลัก ทุกหน้าเป็น Client Component (`'use client'`) เกือบทั้งหมด ยกเว้นหน้า static บางหน้าอย่าง `app/(public)/page.tsx` |
| `react-dom` | `19.2.4` | คู่กับ React สำหรับ render บน DOM |
| `tailwind-merge` | `^3.6.0` | ใช้รวม/แก้ conflict ของ Tailwind class — แต่จริง ๆ ใช้อยู่จุดเดียวคือใน `lib/utils.ts` ฟังก์ชัน `cn()` ซึ่งไม่มีไฟล์ไหน import ไปใช้เลย (ดูหัวข้อ "สิ่งที่ติดตั้งแต่ไม่ได้ใช้" ด้านล่าง) |
| `clsx` | `^2.1.1` | ใช้คู่กับ `tailwind-merge` ใน `lib/utils.ts` เช่นกัน — สถานะเดียวกันคือถูกติดตั้งแต่แทบไม่ได้ใช้จริง |
| `lucide-react` | `^1.25.0` | ชุดไอคอน SVG ใช้จริงในหลายหน้า โดยเฉพาะ `app/authenzs/administator/layout.tsx` (เมนู sidebar), `walk-in/page.tsx`, `auth/certificates/page.tsx`, `contacts/page.tsx`, และหน้าต่าง ๆ ในแอป `trustlabcam` |

## devDependencies (เครื่องมือช่วยพัฒนา — ไม่ได้ bundle ลง production)

| แพ็กเกจ | เวอร์ชัน | ใช้ทำอะไร |
| :--- | :--- | :--- |
| `typescript` | `^5` | ภาษาหลักของทั้งโปรเจกต์ ทุกไฟล์เป็น `.ts`/`.tsx` |
| `@types/node`, `@types/react`, `@types/react-dom` | `^20`, `^19`, `^19` | type definitions |
| `eslint` | `^9` | ตรวจสอบคุณภาพโค้ด |
| `eslint-config-next` | `16.2.10` | กติกา lint เฉพาะของ Next.js |
| `tailwindcss` | `^3.4.19` | Utility-first CSS framework — เป็นวิธีจัดสไตล์เดียวที่ใช้ทั้งโปรเจกต์ (ไม่มี CSS Module, styled-components, หรือ CSS-in-JS อื่นเลย) |
| `postcss` | `^8.5.16` | ตัวประมวลผล CSS ที่ Tailwind ใช้เบื้องหลัง |
| `autoprefixer` | `^10.5.2` | เติม vendor prefix อัตโนมัติให้ CSS |

## เครื่องมือ/รูปแบบที่ใช้จริงในโค้ดแต่ไม่ใช่ npm package

- **`fetch()` (built-in ของเบราว์เซอร์)** — ทุกการเรียก API ผ่าน `lib/api.ts` ใช้ `fetch` ของเบราว์เซอร์ล้วน ๆ ไม่มี axios, ky, หรือ HTTP client library ใด ๆ ติดตั้งเลย
- **`localStorage`** — ใช้เก็บ `token`, `user`, ค่าภาษา (`lang`), และสถานะ POS (`last_pos_state`) — เป็นกลไกเดียวที่ใช้เก็บ session/state ข้าม request ทั้งหมด ไม่มีการใช้ cookie หรือ sessionStorage เลยในเรโปนี้
- **`BroadcastChannel` (Web API มาตรฐาน)** — ใช้ส่งข้อมูลระหว่างแท็บเบราว์เซอร์แบบเรียลไทม์ (หน้า walk-in → หน้า pos-display) โดยไม่ผ่าน backend
- **`MediaDevices.getUserMedia`** — ใช้เปิดกล้องเว็บ/มือถือในหน้า `app/trustlabcam/jobs/[jobId]/page.tsx` และ modal กล้องใน `walk-in/page.tsx`
- **`FileReader`** — ใช้แปลงไฟล์รูปที่อัปโหลดเป็น base64 data URI ก่อนส่งเข้า API (ทั้งหน้า booking และ walk-in)

## สิ่งที่ "ไม่มี" ในโปรเจกต์นี้ — และทำไมถึงสำคัญ

การไม่มีสิ่งเหล่านี้ไม่ใช่เรื่องผิดเสมอไปสำหรับโปรเจกต์ขนาดเล็ก แต่เป็นจุดที่ควรรู้ไว้ก่อนจะขยายระบบต่อ:

1. **ไม่มี State Management library** (ไม่มี Redux, Zustand, Jotai, Recoil) — ทุกหน้าใช้ `useState`/`useEffect` ของ React ตรง ๆ ในแต่ละไฟล์ ทำให้ state ไม่ถูก share ข้ามหน้า (ยกเว้นที่ตั้งใจ share ผ่าน localStorage/BroadcastChannel อย่างที่อธิบายใน `DATA_FLOW.md`) — เหมาะกับแอปขนาดนี้ แต่ถ้าระบบโตขึ้นจะเริ่มเห็นปัญหาการดึงข้อมูลซ้ำ ๆ หลายหน้า (เช่นหลายหน้าเรียก `GET jobs` แล้วกรองเอาเองฝั่ง client)
2. **ไม่มี data-fetching library** (ไม่มี SWR, React Query/TanStack Query) — ทุกหน้าเขียน `useEffect` + `useState` (`loading`, `error`, `data`) เองมือ ๆ ซ้ำ ๆ กันเกือบทุกไฟล์ ไม่มี caching, retry, หรือ deduplication ของ request ใด ๆ
3. **ไม่มี ORM หรือ database client ใด ๆ** — สอดคล้องกับข้อเท็จจริงที่ว่าเรโปนี้เป็น frontend ล้วน ไม่มีการต่อฐานข้อมูลโดยตรงเลย
4. **ไม่มี CSS-in-JS อื่นนอกจาก Tailwind** — ไม่มี styled-components, emotion เป็นต้น ทุกอย่างเป็น Tailwind utility class ล้วน (บางไฟล์เขียน class ยาวมากในบรรทัดเดียว)
5. **ไม่มี testing framework ใด ๆ** — ไม่พบ Jest, Vitest, Playwright, Cypress หรือไฟล์ทดสอบใด ๆ ในเรโปนี้ (`package.json` ไม่มี script `test`) หมายความว่าไม่มี automated test คุ้มครองโค้ดเลย การเปลี่ยนแปลงใด ๆ ต้องทดสอบด้วยมือทั้งหมด
6. **ไม่มี `middleware.ts`** — ไม่มีการป้องกันเส้นทางระดับ Next.js middleware เลย การป้องกันหน้าแอดมินทำผ่าน client-side check ใน layout เท่านั้น (ดู `docs/RISKS_AND_ISSUES.md`)
7. **ไม่มี environment variable validation** (เช่น zod schema, `@t3-oss/env-nextjs`) — ตัวแปร `NEXT_PUBLIC_API_URL` ถ้าไม่ได้ตั้งค่าจะ fallback ไปที่ `http://localhost/trust_backend` เงียบ ๆ โดยไม่มี warning หรือ error ใด ๆ แจ้งนักพัฒนา
8. **ไม่มี error boundary** (`error.tsx` ของ Next.js App Router) — ไม่พบไฟล์ `error.tsx` ใน `app/` เลยสักที่ หมายความว่าถ้าคอมโพเนนต์ใดพังระหว่าง render ผู้ใช้จะเห็นหน้าจอขาว/error ทั่วไปของ Next.js แทนที่จะเป็นหน้า error ที่ออกแบบมาให้เข้ากับธีมของเว็บ

## เวอร์ชันของภาษา/รันไทม์ที่เกี่ยวข้อง

- **TypeScript**: `target: ES2017`, `strict: true` (เปิดโหมดเข้มงวดใน `tsconfig.json`) แต่ในทางปฏิบัติหลายไฟล์ใช้ `any` เยอะมาก (เช่น `useState<any[]>([])`) ซึ่งลดประโยชน์ของ `strict: true` ไปมาก
- **Module resolution**: `bundler` (ตาม `tsconfig.json`) — สอดคล้องกับ Next.js 16 รุ่นใหม่
- **Path alias**: `@/*` ชี้ไปที่ root ของโปรเจกต์ (เช่น `@/lib/api` = `lib/api.ts`)
