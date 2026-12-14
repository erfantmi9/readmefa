# کتاب‌خانه (ketab)

توضیح فارسی و تعاملی کتاب‌های مهندسی نرم‌افزار: متن، دیاگرام (Mermaid)، چارت (Recharts)، انیمیشن (Motion)، دموی تعاملی، کوئیز و فلش‌کارت.

## اجرا

```bash
npm install
npm run dev      # http://localhost:3000
npm run check    # همه‌ی فایل‌های MDX را کامپایل و اعتبارسنجی می‌کند
npm run build
```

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
