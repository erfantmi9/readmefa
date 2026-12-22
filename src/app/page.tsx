import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { getBooks, getIndex, fa } from "@/lib/books";
import { getDemoUses } from "@/lib/demos";
import { getPaths } from "@/lib/paths";
import { Book3D } from "@/components/BookCover";
import { ChapterTicks } from "@/components/Progress";
import { ContinueReading } from "@/components/ContinueReading";
import { SearchButton } from "@/components/CommandPalette";
import { IconArrow, IconBolt, IconBook, IconCards, IconCheck, IconClock, IconLayers, IconPen, IconPuzzle } from "@/components/Icons";
import { HeroVisual } from "@/components/HeroVisual";
import { websiteLd, ldJson } from "@/lib/seo";

function SectionHead({ id, kicker, title, children }: { id: string; kicker: string; title: string; children?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-b border-line pb-4">
      <div>
        <div className="mb-1 text-sm font-bold text-accent">{kicker}</div>
        <h2 id={id} className="text-2xl font-black sm:text-3xl">{title}</h2>
      </div>
      {children}
    </div>
  );
}

const WHY: { icon: (p: { className?: string }) => ReactNode; title: string; text: string; href?: string; link?: string }[] = [
  { icon: IconBook, title: "توضیح، نه خلاصه", text: "هر فصل ایده‌های اصلی کتاب را با زبان ساده و مثال توضیح می‌دهد و اصطلاح انگلیسی را کنار معادل فارسی نگه می‌دارد." },
  { icon: IconPuzzle, title: "دیاگرام و دموی تعاملی", text: "مفهوم‌های سخت مثل رونویسی، درخت LSM یا دایکسترا را خودت اجرا می‌کنی و نتیجه را می‌بینی.", href: "/lab", link: "آزمایشگاه" },
  { icon: IconCards, title: "مرور فاصله‌دار", text: "آخر هر فصل کارت‌های مرور هست؛ سایت یادت نگه می‌دارد کدام را کِی دوباره ببینی.", href: "/review", link: "مرور امروز" },
  { icon: IconLayers, title: "واژه‌نامه و نقشه‌ی مفهومی", text: "اصطلاح‌ها با جمله‌ای که در آن معرفی شده‌اند جمع شده‌اند و مفهوم‌های مشترک بین کتاب‌ها به هم وصل‌اند.", href: "/glossary", link: "واژه‌نامه" },
];

export default function Home() {
  const books = getBooks();
  const index = getIndex();
  // every number below is computed from the content, so nothing goes stale
  const ready = index.flatMap((b) => b.chapters.filter((c) => c.ready));
  const hours = Math.round(ready.reduce((s, c) => s + c.minutes, 0) / 60);
  const paths = getPaths();
  const demos = getDemoUses();
  const demoKinds = new Set(demos.map((d) => d.name)).size;
  // a hand-picked spread across the library (algorithms, data systems, AI); only those really used in a chapter
  const featured = ["GraphSearchDemo", "ReplicationDemo", "LSMTreeDemo", "RAGDemo"]
    .map((name) => demos.find((d) => d.name === name))
    .filter((d) => d !== undefined);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(websiteLd)} />
      {/* ---------- hero ---------- */}
      <section className="hero-shell" aria-labelledby="hero-title">
        <div className="hero-backdrop" aria-hidden="true" />
        <div className="hero-inner">
          <div className="hero-copy">
            <p className="hero-kicker">
              <span className="hero-kicker-line" aria-hidden="true" />
              کتابخانه‌ی تخصصی مهندسی نرم‌افزار
            </p>
            <h1 id="hero-title" className="hero-title">
              دانش مهندسی نرم‌افزار،{" "}
              <span className="hero-title-accent">به زبان فارسی.</span>
            </h1>
            <p className="hero-subtitle">
              کتاب‌های معتبر مهندسی نرم‌افزار را فصل‌به‌فصل مطالعه کن؛ همراه با توضیحات عمیق، نمودارها و تجربه‌های تعاملی.
            </p>
            <div className="hero-actions">
              <Link href="#books" className="hero-primary-action group">
                مشاهده‌ی کتابخانه
                <IconArrow className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
              </Link>
              <Link href="/about" className="hero-secondary-action">
                درباره‌ی کتابخانه
              </Link>
            </div>
            <div className="hero-search">
              <SearchButton wide />
            </div>
          </div>

          <HeroVisual books={books.slice(0, 3)} />
        </div>
      </section>

      {/* ---------- library stats, all computed ---------- */}
      <dl className="stats-strip" aria-label="کتابخانه در یک نگاه">
        <div><dd>{fa(books.length)}</dd><dt>کتاب</dt></div>
        <div><dd>{fa(ready.length)}</dd><dt>فصل منتشرشده</dt></div>
        <div><dd>{fa(hours)}</dd><dt>ساعت مطالعه</dt></div>
        <div><dd>{fa(demoKinds)}</dd><dt>دموی تعاملی</dt></div>
      </dl>

      <div className="mb-16 max-w-3xl">
        <ContinueReading index={index} />
      </div>

      {/* ---------- the library ---------- */}
      <section id="books" className="scroll-mt-24" aria-labelledby="books-title">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-b border-line pb-4">
          <div>
            <div className="mb-1 text-sm font-bold text-accent">کتابخانه</div>
            <h2 id="books-title" className="text-2xl font-black sm:text-3xl">روی قفسه</h2>
          </div>
          <p className="max-w-md text-sm leading-7 text-muted">ترتیب پیشنهادی، از پایه به عمیق. کنار هر کتاب نوشته چرا آن‌جاست و چه چیزی از کتاب‌های قبلی به کارش می‌آید.</p>
        </div>
        <div className="divide-y divide-line">
          {books.map((b, i) => {
            const chapters = index[i].chapters;
            const written = chapters.filter((c) => c.ready);
            const complete = written.length === chapters.length;
            const minutes = written.reduce((s, c) => s + c.minutes, 0);
            return (
            <Link
              key={b.slug}
              href={`/books/${b.slug}`}
              className="group grid items-center gap-8 py-10 md:grid-cols-[4rem_auto_1fr_auto]"
              style={{ "--accent": b.color } as CSSProperties}
            >
              <div className="hidden text-6xl font-black numeral-outline md:block" aria-hidden>{fa(String(i + 1).padStart(2, "0"))}</div>
              <div className="flex justify-center px-6 md:px-2">
                <Book3D book={b} size="md" />
              </div>
              <div className="min-w-0">
                <h3 className="text-3xl font-black leading-snug transition group-hover:text-accent">{b.titleFa}</h3>
                <div className="mb-4 mt-1 text-sm text-muted" dir="ltr" style={{ textAlign: "right" }}>
                  {b.title}
                </div>
                <p className={`max-w-2xl text-lg leading-9 ${b.shelfNote ? "mb-3" : "mb-5"}`}>{b.tagline}</p>
                {b.shelfNote && (
                  <p className="mb-5 max-w-2xl border-r-2 border-accent/60 pr-3 text-sm leading-7 text-muted">
                    <span className="font-bold text-ink">چرا این‌جای قفسه: </span>
                    {b.shelfNote}
                  </p>
                )}
                <div className="mb-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted">
                  <span className="flex items-center gap-1.5"><IconPen className="h-4 w-4" />{b.authorFa ?? b.author}</span>
                  <span className="flex items-center gap-1.5"><IconBook className="h-4 w-4" />{fa(chapters.length)} فصل</span>
                  <span className="flex items-center gap-1.5"><IconClock className="h-4 w-4" />حدود {fa(Math.max(1, Math.round(minutes / 60)))} ساعت</span>
                  {b.level && <span className="flex items-center gap-1.5"><IconLayers className="h-4 w-4" />{b.level}</span>}
                  {/* publication status of the content, never the reader's own progress (that is the ticks below) */}
                  {complete ? (
                    <span className="flex items-center gap-1 rounded-full border border-line px-2.5 py-0.5 text-xs font-bold text-ink">
                      <IconCheck className="h-3.5 w-3.5 text-accent" />همه‌ی فصل‌ها منتشر شده
                    </span>
                  ) : (
                    <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-bold text-accent">
                      در حال نگارش · {fa(written.length)} از {fa(chapters.length)} فصل
                    </span>
                  )}
                </div>
                <ChapterTicks slug={b.slug} files={b.chapters.map((c) => c.file)} color={b.color} className="max-w-md" />
              </div>
              <span className="hidden h-14 w-14 place-items-center rounded-full border border-line transition group-hover:-translate-x-2 group-hover:border-accent group-hover:bg-accent group-hover:text-white md:grid" aria-hidden>
                <IconArrow className="h-6 w-6" />
              </span>
            </Link>
            );
          })}
        </div>
      </section>

      {/* ---------- why ---------- */}
      <section className="mt-24" aria-labelledby="why-title">
        <SectionHead id="why-title" kicker="چرا Readme.fa" title="یک فصل اینجا چه دارد؟" />
        <ul className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
          {WHY.map(({ icon: Icon, title, text, href, link }) => (
            <li key={title} className="flex flex-col bg-bg p-6 sm:p-8">
              <Icon className="mb-4 h-6 w-6 text-accent" />
              <h3 className="mb-2 text-lg font-extrabold">{title}</h3>
              <p className="flex-1 leading-8 text-muted">{text}</p>
              {href && (
                <Link href={href} className="mt-4 inline-flex items-center gap-1.5 self-start text-sm font-bold text-accent hover:underline">
                  {link} <IconArrow className="h-3.5 w-3.5" />
                </Link>
              )}
            </li>
          ))}
        </ul>
      </section>

      {/* ---------- lab teaser ---------- */}
      {featured.length > 0 && (
        <section className="mt-24" aria-labelledby="lab-title">
          <SectionHead id="lab-title" kicker="آزمایشگاه" title="مفهوم را اجرا کن، نه فقط بخوان">
            <Link href="/lab" className="inline-flex items-center gap-1.5 text-sm font-bold text-accent hover:underline">
              همه‌ی {fa(demoKinds)} دمو <IconArrow className="h-3.5 w-3.5" />
            </Link>
          </SectionHead>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((d) => (
              <li key={d.name}>
                <Link
                  href={`/books/${d.bookSlug}/${d.chapter}`}
                  className="group flex h-full flex-col rounded-2xl border border-line bg-surface p-5 transition hover:border-accent/60"
                >
                  <IconBolt className="mb-3 h-5 w-5 text-accent" />
                  <h3 className="mb-2 font-extrabold group-hover:text-accent">{d.title}</h3>
                  <p className="mb-4 flex-1 text-sm leading-7 text-muted">{d.teaches}</p>
                  <span className="text-xs text-muted">{d.book} · فصل {fa(d.n)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ---------- reading paths ---------- */}
      <section className="mt-24" aria-labelledby="paths-title">
        <SectionHead id="paths-title" kicker="مسیرهای مطالعه" title="از کدام فصل‌ها، به چه ترتیبی؟">
          <Link href="/paths" className="inline-flex items-center gap-1.5 text-sm font-bold text-accent hover:underline">
            همه‌ی مسیرها <IconArrow className="h-3.5 w-3.5" />
          </Link>
        </SectionHead>
        <ol className="grid gap-4 md:grid-cols-3">
          {paths.map((p, i) => {
            const count = p.steps.filter((s) => !s.optional).reduce((t, s) => t + s.chapters.length, 0);
            const books = [...new Set(p.steps.map((s) => s.bookTitle))];
            return (
              <li key={p.slug}>
                <Link href={`/paths#${p.slug}`} className="group flex h-full flex-col rounded-2xl border border-line bg-surface p-5 transition hover:border-accent/60">
                  <span className="mb-2 text-xs font-bold text-muted">مسیر {fa(i + 1)}</span>
                  <h3 className="mb-2 text-lg font-extrabold group-hover:text-accent">{p.titleFa}</h3>
                  <p className="mb-4 flex-1 text-sm leading-7 text-muted">{p.goal}</p>
                  <span className="text-xs text-muted">{fa(count)} فصل از {fa(books.length)} کتاب</span>
                </Link>
              </li>
            );
          })}
        </ol>
      </section>

      {/* ---------- about, briefly ---------- */}
      <section className="mt-24 rounded-2xl border border-line bg-surface p-6 sm:p-10" aria-labelledby="about-title">
        <h2 id="about-title" className="mb-3 text-xl font-black">Readme.fa ترجمه نیست</h2>
        <p className="max-w-3xl leading-8 text-muted">
          متن‌ها توضیح آموزشی فارسی‌اند که فصل‌به‌فصل کنار کتاب اصلی نوشته شده‌اند؛ بخشی از کتاب نقل یا ترجمه نمی‌شود و این سایت وابسته به ناشرها نیست. اگر کتابی به کارت آمد، نسخه‌ی اصلی‌اش را بخر.
        </p>
        <Link href="/about" className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-accent hover:underline">
          درباره‌ی کتابخانه <IconArrow className="h-3.5 w-3.5" />
        </Link>
      </section>
    </div>
  );
}
