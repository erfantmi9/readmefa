# Readme.fa

توضیح فارسی و تعاملی کتاب‌های مهندسی نرم‌افزار: متن، دیاگرام (Mermaid)، چارت (Recharts)، انیمیشن (Motion)، دموی تعاملی، کوئیز و فلش‌کارت.

## اجرا

```bash
npm install
npm run dev      # http://localhost:3000
npm run check    # همه‌ی فایل‌های MDX را کامپایل و اعتبارسنجی می‌کند
npm run build
```

> **ویندوز:** `npm run build` را از مسیری با حرف درایو بزرگ اجرا کن (`C:\Projects\...`). اگر مسیر جاری با `c:` کوچک باشد (مثلاً ترمینال VS Code)، Node ماژول React را دو بار بار می‌کند و پیش‌رندر با خطای `Cannot read properties of null (reading 'useContext')` می‌شکند. راه سریع: `cd C:\Projects\mine\ketab` قبل از build.

## ساختار

```
content/books/<slug>/
  book.json        مشخصات کتاب و فهرست فصل‌ها
  overview.mdx     صفحه‌ی معرفی کتاب
  ch01.mdx …       فصل‌ها
src/components/mdx/    کامپوننت‌های متن، چارت، دیاگرام، کوئیز
src/components/demos/  دموهای تعاملی (Replication، Sharding، LSM-Tree، …)
src/app/playground     صفحه‌ای برای دیدن همه‌ی دموها با هم
```

## افزودن کتاب جدید

1. پوشه‌ی `content/books/<slug>` را بساز و `book.json` را مثل کتاب‌های موجود پر کن.
2. `overview.mdx` و فایل هر فصل را بنویس. همه‌ی کامپوننت‌ها و قواعد MDX در [CONTENT_GUIDE.md](CONTENT_GUIDE.md) آمده‌اند.
3. `npm run check -- <slug>` را اجرا کن تا خطاها پیدا شوند.
4. (اختیاری) ترتیب نمایش کتاب‌ها در `src/lib/books.ts` (آرایه‌ی `ORDER`) است.

## آفلاین (PWA)

سایت قابل نصب است و صفحه‌ها بدون اینترنت هم باز می‌شوند:

- `public/sw.js` سرویس‌ورکر دست‌نویس است: صفحه‌ها اول از شبکه و بعد از کش، فایل‌های `/_next/static` اول از کش، و JSONها از کش با به‌روزرسانی در پس‌زمینه. صفحه‌ای که در کش نیست، `/offline` را نشان می‌دهد.
- دکمه‌ی «ذخیره برای آفلاین» در صفحه‌ی هر کتاب، همه‌ی فصل‌های نوشته‌شده و اسکریپت‌ها، دموها و فونت‌هایشان را ذخیره می‌کند.
- نام کش‌ها در `public/sw.js` و `src/lib/offline.ts` یکی است. پسوند نسخه (`-v1`) را فقط وقتی قواعد کش عوض شد بالا ببر؛ دیپلوی معمولی لازم ندارد.
- سرویس‌ورکر در `next dev` ثبت نمی‌شود. برای تست: `npm run build` و بعد `npx serve out`.
- آیکون‌ها با `node scripts/make-icons.mjs` از روی لوگو ساخته می‌شوند.
