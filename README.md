# Texnologik jarayonlar himoyasi — to'liq stack loyiha

**Loyiha nomi:** Ma'lumotlarni himoya qilishni ta'minlaydigan texnologik jarayonlar bazalarini avtomatlashtirish tizimini loyihalash.

## Texnologiyalar

- **Backend:** Node.js, Express.js, SQLite (`better-sqlite3`), `express-session` + `connect-sqlite3`, Passport.js (local + Google OAuth20), bcrypt, Nodemailer.
- **Frontend:** EJS, Bootstrap 5, Bootstrap Icons, Chart.js (CDN), qorong'i/yorug' mavzu.
- **Ma'lumotlar bazasi:** mahalliy SQLite fayllar (`database/app.sqlite`, `database/sessions.sqlite`).

## O'rnatish

```bash
cd Zavqiddin1
npm install
```

`.env` fayl loyiha ildizida berilgan. Ishlab chiqish uchun `.env.example` ni nusxalash shart emas — `.env` allaqachon mavjud.

## Ishga tushirish

```bash
node server.js
```

Brauzerda oching: **http://localhost:3000**

## Boshlang'ich administrator

| Maydon | Qiymat |
|--------|--------|
| Login | `admin` |
| Parol | `Admin123!` |
| Email | `admin@localhost.local` |

Parolni `.env` ichidagi `DEFAULT_ADMIN_PASSWORD` bilan o'zgartirish mumkin (faqat **birinchi** migratsiya / bo'sh bazada ta'sir qiladi). Bazani qayta yaratish uchun `database/app.sqlite` va `database/sessions.sqlite` fayllarini o'chirib, serverni qayta ishga tushiring.

## Google OAuth

1. [Google Cloud Console](https://console.cloud.google.com/apis/credentials) da OAuth 2.0 Client ID yarating (turi: Web application).
2. **Authorized redirect URI:** `http://localhost:3000/auth/google/callback`
3. `.env` ga `GOOGLE_CLIENT_ID` va `GOOGLE_CLIENT_SECRET` ni yozing.
4. Serverni qayta ishga tushiring. Kirish sahifasida **Google orqali kirish** tugmasi paydo bo'ladi.

## Parolni tiklash (Nodemailer)

`.env` da SMTP maydonlarini to'ldiring (`SMTP_USER`, `SMTP_PASS` va hokazo). Agar SMTP bo'lmasa, tiklash havolasi **server konsoliga** chiqadi (localhost uchun qulay).

## Rollar (RBAC)

| Rol | Huquq |
|-----|--------|
| **admin** | To'liq kirish, barcha modullar |
| **operator** | Jarayonlarni qo'shish/tahrirlash/o'chirish |
| **auditor** | Faqat o'qish (jarayonlar va jurnal), tahrirlash yo'q |

Yangi foydalanuvchilar ro'yxatdan o'tganda standart rol — **operator**. Auditor rolini SQLite vosita (masalan, DB Browser for SQLite) orqali `users` jadvalida `role = 'auditor'` qilib qo'lda berish mumkin.

## Loyiha tuzilishi

```
server.js
package.json
.env / .env.example
database/     — SQLite fayllari va db.js
middleware/   — autentifikatsiya, rollar, validatsiya, flash
routes/       — marshrutlar
controllers/  — biznes logika
models/       — DB so'rovlari (parametrlangan)
views/        — EJS shablonlar
public/       — CSS, JS, rasmlar
logs/         — ixtiyoriy fayl jurnallari uchun papka
```

## Xavfsizlik eslatmalari

- Parollar **bcrypt** bilan xeshlanadi.
- SQL so'rovlar **parametrlangan** (`better-sqlite3` `.prepare().run()`).
- Sessiya: `httpOnly`, `sameSite`, ishlab chiqarishda `secure` cookie.
- Himoyalangan marshrutlar: `requireAuth`, `requireRole`, jarayon yozishlari uchun `requireProcessEditor` + auditor uchun POST bloklash.

## ZIP qilish (Windows)

PowerShell:

```powershell
Compress-Archive -Path * -DestinationPath himoya-tizimi.zip
```

Loyiha papkasidan yuqoridagi buyruqni ishga tushiring (yoki butun `Zavqiddin1` papkasini arxivlang).
