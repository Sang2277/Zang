# การเชื่อมต่อ Gemini ผ่าน Serverless Function

โครงสร้างไฟล์:
```
index.html        <- หน้าเว็บแอปเดิม (ตัด API key ฝั่ง browser ออกแล้ว)
api/gemini.js      <- Serverless Function ที่เรียก Gemini แทน browser
package.json
```

`index.html` จะเรียก `POST /api/gemini` แทนที่จะเรียก
`generativelanguage.googleapis.com` ตรง ๆ จากเบราว์เซอร์เหมือนเดิม
ทำให้ **Gemini API key ไม่ถูกเก็บหรือส่งผ่าน localStorage/browser อีกต่อไป**
คีย์จะถูกอ่านจาก environment variable `GEMINI_API_KEY` บนเซิร์ฟเวอร์เท่านั้น

โมเดลที่เลือกได้จากหน้า "ตั้งค่า" ในแอป (client ส่งแค่ชื่อโมเดลไปให้ endpoint,
endpoint จะ allow-list เฉพาะ 2 โมเดลนี้เท่านั้น กันคนแก้ค่าจาก devtools มาสั่งโมเดลอื่น):

- `gemini-3-flash-preview` — Gemini 3 Flash
- `gemini-3.1-flash-lite` — Gemini 3.1 Flash-Lite

## Deploy ด้วย Vercel (ค่าเริ่มต้นของโค้ดชุดนี้)

1. ติดตั้ง Vercel CLI (ถ้ายังไม่มี): `npm i -g vercel`
2. ในโฟลเดอร์นี้ รัน `vercel` แล้วทำตามขั้นตอน (หรือ push ขึ้น GitHub แล้ว import
   repo ผ่านหน้าเว็บ vercel.com)
3. ไปที่ Project Settings → Environment Variables แล้วเพิ่ม:
   - Key: `GEMINI_API_KEY`
   - Value: API key จาก Google AI Studio
4. Deploy อีกครั้ง (`vercel --prod`) เพื่อให้ env var มีผล
5. Vercel จะ serve `index.html` เป็นหน้าแรก และ `api/gemini.js` จะกลายเป็น
   endpoint ที่ `https://<your-app>.vercel.app/api/gemini` โดยอัตโนมัติ
   (ไม่ต้องตั้งค่า route เพิ่มเติม)

## ถ้าจะ deploy บน Netlify แทน

Netlify ใช้โครงสร้างต่างออกไปเล็กน้อย ต้องย้ายไฟล์ไปที่
`netlify/functions/gemini.js` และเปลี่ยน signature ฟังก์ชันเป็น
`exports.handler = async (event) => {...}` (รับ `event.body` แทน `req.body`,
คืนค่าด้วย `{ statusCode, body: JSON.stringify(...) }` แทน `res.json(...)`)
พร้อมตั้งค่า `GEMINI_API_KEY` ใน Site settings → Environment variables เช่นกัน
แจ้งได้หากต้องการให้แปลงโค้ดเป็นเวอร์ชัน Netlify ให้

## ทดสอบบนเครื่องตัวเอง

```
npm i -g vercel
vercel dev
```

จะรันทั้ง static file และ `/api/gemini` ที่ `http://localhost:3000`
(ต้องตั้งค่า `GEMINI_API_KEY` ในไฟล์ `.env` หรือ export เป็น env var ก่อนรัน)
