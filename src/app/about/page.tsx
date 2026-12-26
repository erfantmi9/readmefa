import Link from "next/link";
import { getBooks, getIndex, fa } from "@/lib/books";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "درباره‌ی کتابخانه",
  description: "Readme.fa چیست و چه نیست: توضیح آموزشی فارسی کتاب‌های معتبر مهندسی نرم‌افزار، فصل‌به‌فصل. ترجمه نیست و وابسته به ناشرها نیست.",
  path: "/about",
});

const CHAPTER_PARTS: [string, string][] = [
  ["خلاصه و ایده‌ی اصلی", "بالای هر فصل یک جمله می‌گوید فصل درباره‌ی چیست؛ بعد ایده‌های کلیدی با زبان ساده و مثال."],
  ["اصطلاح‌ها", "اصطلاح انگلیسی کنار معادل فارسی می‌ماند تا وقتی منبع انگلیسی یا مصاحبه‌ی شغلی دیدی، غریبه نباشد."],
  ["دیاگرام، نمودار و دمو", "هر جا مفهومی با تصویر یا اجرا بهتر فهمیده می‌شود، دیاگرام یا دموی تعاملی کنارش هست."],
  ["تمرین، آزمونک و کارت مرور", "آخر فصل چند سؤال و کارت هست؛ کارت‌ها وارد مرور فاصله‌دار می‌شوند."],
];

export default function AboutPage() {
  const books = getBooks();
  const index = getIndex();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 md:py-16">
      <div className="mb-2 text-sm font-bold text-accent">درباره‌ی کتابخانه</div>
      <h1 className="mb-6 text-4xl font-black leading-tight sm:text-5xl">Readme.fa چیست؟</h1>

      <div className="prose-fa">
        <p>
          Readme.fa کتابخانه‌ای از کتاب‌های معتبر مهندسی نرم‌افزار است که فصل‌به‌فصل به فارسی توضیح داده شده‌اند. هدفش این است که
          ایده‌های این کتاب‌ها را بدون سد زبان و با عمق کافی بفهمی: نه یک خلاصه‌ی چندخطی، و نه جایگزین خود کتاب.
        </p>

        <h2>یک فصل از چه ساخته شده؟</h2>
        <dl className="grid gap-4 sm:grid-cols-2">
          {CHAPTER_PARTS.map(([t, d]) => (
            <div key={t} className="rounded-2xl border border-line bg-surface p-5">
              <dt className="mb-1 font-extrabold">{t}</dt>
              <dd className="text-sm leading-7 text-muted">{d}</dd>
            </div>
          ))}
        </dl>

        <h2>این متن‌ها چه نیستند</h2>
        <ul>
          <li><strong>ترجمه نیستند.</strong> متن‌ها توضیح آموزشی تازه‌اند که ساختار فصل‌های کتاب را دنبال می‌کنند؛ بخشی از کتاب نقل یا ترجمه نمی‌شود.</li>
          <li><strong>وابسته به نویسنده‌ها یا ناشرها نیستند.</strong> نام و جلد کتاب فقط برای معرفی آن آمده است.</li>
          <li><strong>جایگزین کتاب اصلی نیستند.</strong> اگر کتابی به کارت آمد، نسخه‌ی اصلی‌اش جزئیات و مثال‌های بیشتری دارد.</li>
        </ul>
        <p>اگر جایی توضیح این‌جا با کتاب نمی‌خواند، حق با کتاب است.</p>

        <h2>کتاب‌های قفسه</h2>
      </div>

      <ul className="mt-6 divide-y divide-line border-y border-line">
        {books.map((b, i) => {
          const written = index[i].chapters.filter((c) => c.ready).length;
          return (
            <li key={b.slug} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4">
              <div className="min-w-0">
                <Link href={`/books/${b.slug}`} className="font-extrabold hover:text-accent">{b.titleFa}</Link>
                <div className="text-sm text-muted" dir="ltr" style={{ textAlign: "right" }}>
                  {b.title}
                  {b.subtitle ? `: ${b.subtitle}` : ""} · {b.author}
                  {b.year ? ` · ${b.year}` : ""}
                </div>
              </div>
              <div className="shrink-0 text-sm text-muted">
                {b.edition ? `${b.edition} · ` : ""}
                {written === b.chapters.length ? `${fa(b.chapters.length)} فصل` : `${fa(written)} از ${fa(b.chapters.length)} فصل`}
              </div>
            </li>
          );
        })}
      </ul>

      <div className="prose-fa mt-12">
        <h2>چطور استفاده کنی</h2>
        <ul>
          <li>از <Link href="/#books">کتابخانه</Link> یک کتاب انتخاب کن؛ ترتیب قفسه از پایه به عمیق است.</li>
          <li>با <kbd>Ctrl K</kbd> در متن همه‌ی فصل‌ها، اصطلاح‌ها و عنوان‌ها جست‌وجو کن.</li>
          <li>هر روز چند دقیقه <Link href="/review">مرور امروز</Link> را بزن تا کارت‌های فصل‌هایی که خوانده‌ای یادت بماند.</li>
          <li>مفهومی که در چند کتاب تکرار شده را در <Link href="/map">نقشه‌ی مفهومی</Link> دنبال کن.</li>
        </ul>
        <p className="text-sm text-muted">
          پیشرفت خواندن، نشانک‌ها و کارت‌های مرور فقط در همین مرورگر ذخیره می‌شوند؛ حساب کاربری و ارسال داده‌ای در کار نیست.
        </p>
      </div>
    </div>
  );
}
