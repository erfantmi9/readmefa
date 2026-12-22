import Link from "next/link";
import type { CSSProperties } from "react";
import { getBooks, getIndex, totalMinutes, fa } from "@/lib/books";
import { Book3D } from "@/components/BookCover";
import { ChapterTicks } from "@/components/Progress";
import { ContinueReading } from "@/components/ContinueReading";
import { SearchButton } from "@/components/CommandPalette";
import { IconArrow, IconClock, IconLayers, IconPen } from "@/components/Icons";
import { HeroVisual } from "@/components/HeroVisual";

export default function Home() {
  const books = getBooks();
  const index = getIndex();
  // count only chapters that are actually written, so the hero never promises more than exists
  const ready = index.flatMap((b) => b.chapters.filter((c) => c.ready));
  const chapters = ready.length;
  const hours = Math.round(ready.reduce((s, c) => s + c.minutes, 0) / 60);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      {/* ---------- hero ---------- */}
      <section className="hero-shell" aria-labelledby="hero-title">
        <div className="hero-backdrop" aria-hidden="true" />
        <div className="hero-inner">
          <div className="hero-copy">
            <p className="hero-kicker">
              <span className="hero-kicker-line" aria-hidden="true" />
              کتاب‌های مرجع مهندسی نرم‌افزار، به فارسی
            </p>
            <h1 id="hero-title" className="hero-title">
              کتاب ۶۰۰ صفحه‌ای انگلیسی؟
              <br />
              <span className="whitespace-nowrap"><span className="hero-title-accent">فصلی ربع ساعت</span>،</span>{" "}
              <span className="whitespace-nowrap">به فارسی.</span>
            </h1>
            <p className="hero-subtitle">
              خلاصه نیست، توضیح است: هر فصل با زبان ساده، نمودار و دموی تعاملی. آخرش هم مرور فاصله‌دار، که نمی‌گذارد فراموش کنی.
            </p>
            <div className="hero-actions">
              <SearchButton wide />
              <Link href="#books" className="hero-secondary-action group">
                از یک کتاب شروع کن
                <IconArrow className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
              </Link>
            </div>
            <dl className="hero-stats">
              <div>
                <dt>کتاب مرجع</dt>
                <dd>{fa(books.length)}</dd>
              </div>
              <div>
                <dt>فصل آماده</dt>
                <dd>{fa(chapters)}</dd>
              </div>
              <div>
                <dt>ساعت محتوا</dt>
                <dd>{fa(hours)}</dd>
              </div>
            </dl>
          </div>

          <HeroVisual books={books.slice(0, 3)} />
        </div>
      </section>

      <div className="mb-16 max-w-3xl">
        <ContinueReading index={index} />
      </div>

      {/* ---------- the books ---------- */}
      <section id="books">
        <div className="mb-8 flex items-baseline justify-between border-b border-line pb-4">
          <h2 className="text-2xl font-black">روی قفسه</h2>
          <span className="text-sm text-muted">ترتیب پیشنهادی برای خواندن</span>
        </div>
        <div className="divide-y divide-line">
          {books.map((b, i) => {
            const readyCount = index[i].chapters.filter((c) => c.ready).length;
            return (
            <Link
              key={b.slug}
              href={`/books/${b.slug}`}
              className="group grid items-center gap-8 py-10 md:grid-cols-[4rem_auto_1fr_auto]"
              style={{ "--accent": b.color } as CSSProperties}
            >
              <div className="hidden text-6xl font-black numeral-outline md:block">{fa(String(i + 1).padStart(2, "0"))}</div>
              <div className="flex justify-center px-6 md:px-2">
                <Book3D book={b} size="md" />
              </div>
              <div className="min-w-0">
                <h3 className="text-3xl font-black leading-snug transition group-hover:text-accent">{b.titleFa}</h3>
                <div className="mb-4 mt-1 text-sm text-muted" dir="ltr" style={{ textAlign: "right" }}>
                  {b.title}
                </div>
                <p className="mb-5 max-w-2xl text-lg leading-9">{b.tagline}</p>
                <div className="mb-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
                  <span className="flex items-center gap-1.5"><IconPen className="h-4 w-4" />{b.authorFa ?? b.author}</span>
                  <span className="flex items-center gap-1.5"><IconClock className="h-4 w-4" />حدود {fa(Math.round(totalMinutes(b) / 60))} ساعت</span>
                  {b.level && <span className="flex items-center gap-1.5"><IconLayers className="h-4 w-4" />{b.level}</span>}
                  {readyCount < b.chapters.length && (
                    <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-bold text-accent">
                      در حال نگارش · {fa(readyCount)} از {fa(b.chapters.length)} فصل
                    </span>
                  )}
                </div>
                <ChapterTicks slug={b.slug} files={b.chapters.map((c) => c.file)} color={b.color} className="max-w-md" />
              </div>
              <span className="hidden h-14 w-14 place-items-center rounded-full border border-line transition group-hover:-translate-x-2 group-hover:border-accent group-hover:bg-accent group-hover:text-white md:grid">
                <IconArrow className="h-6 w-6" />
              </span>
            </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
