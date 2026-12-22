import Link from "next/link";
import type { CSSProperties } from "react";
import { fa } from "@/lib/books";
import { getPaths } from "@/lib/paths";
import { pageMeta } from "@/lib/seo";
import { ReadDot } from "@/components/Progress";
import { PathProgress } from "@/components/PathProgress";
import { IconClock, IconTarget } from "@/components/Icons";

export const metadata = pageMeta({
  title: "مسیرهای مطالعه",
  description: "چند مسیر پیشنهادی از فصل‌های کتاب‌های مختلف، به ترتیب: پایه‌ی بک‌اند و سیستم‌های داده، معماری و طراحی سیستم، و مهندسی محصول با هوش مصنوعی.",
  path: "/paths",
});

const hours = (m: number) => (m < 90 ? `${fa(m)} دقیقه` : `حدود ${fa(Math.round(m / 60))} ساعت`);

export default function PathsPage() {
  const paths = getPaths();

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 md:py-16">
      <header className="mb-10 max-w-3xl">
        <div className="mb-2 text-sm font-bold text-accent">مسیرهای مطالعه</div>
        <h1 className="mb-4 text-4xl font-black leading-tight sm:text-5xl">از کدام فصل‌ها، به چه ترتیبی؟</h1>
        <p className="text-lg leading-9 text-muted">
          هر مسیر چند فصل از کتاب‌های مختلف را کنار هم می‌گذارد تا به یک هدف مشخص برسی. ترتیب‌ها پیشنهادند و از محتوای خود فصل‌ها
          درآمده‌اند: هر قدم می‌گوید چرا آن‌جاست و از قدم قبلی چه چیزی لازم دارد.
        </p>
      </header>

      <nav aria-label="مسیرها" className="mb-12 flex flex-wrap gap-2">
        {paths.map((p) => (
          <a key={p.slug} href={`#${p.slug}`} className="rounded-full border border-line px-3 py-1.5 text-sm text-muted transition hover:border-ink/30 hover:text-ink">
            {p.titleFa}
          </a>
        ))}
      </nav>

      <div className="space-y-20">
        {paths.map((p, i) => {
          const all = p.steps.filter((s) => !s.optional).flatMap((s) => s.chapters);
          return (
            <section key={p.slug} id={p.slug} className="scroll-mt-24" aria-labelledby={`${p.slug}-title`}>
              <div className="mb-1 text-sm font-bold text-muted">مسیر {fa(i + 1)}</div>
              <h2 id={`${p.slug}-title`} className="mb-4 text-3xl font-black">{p.titleFa}</h2>
              <dl className="mb-5 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-line bg-surface p-4">
                  <dt className="mb-1 text-xs font-bold text-muted">برای چه کسی</dt>
                  <dd className="leading-8">{p.for}</dd>
                </div>
                <div className="rounded-2xl border border-line bg-surface p-4">
                  <dt className="mb-1 flex items-center gap-1.5 text-xs font-bold text-muted"><IconTarget className="h-3.5 w-3.5" />آخر مسیر</dt>
                  <dd className="leading-8">{p.goal}</dd>
                </div>
              </dl>
              <div className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-muted">
                <span className="flex items-center gap-1.5"><IconClock className="h-4 w-4" />{fa(all.length)} فصل · {hours(p.minutes)}</span>
                {p.requires && (
                  <span>
                    بهتر است بعد از{" "}
                    <a href={`#${p.requires}`} className="font-bold text-accent hover:underline">{p.requiresTitle}</a>
                  </span>
                )}
              </div>
              <div className="mb-8 max-w-md"><PathProgress chapters={all} /></div>

              <ol className="relative space-y-6 border-r-2 border-line pr-6">
                {p.steps.map((s, k) => (
                  <li key={k} className="relative" style={{ "--accent": s.color } as CSSProperties}>
                    <span className="absolute -right-[33px] top-1 grid h-4 w-4 place-items-center rounded-full border-2 border-bg bg-accent" aria-hidden />
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <span className="font-extrabold">{s.bookTitle}</span>
                      {s.optional && <span className="rounded-full border border-line px-2 py-0.5 text-[11px] text-muted">اختیاری</span>}
                    </div>
                    <p className="mb-3 text-sm leading-7 text-muted">{s.why}</p>
                    <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line">
                      {s.chapters.map((c) => (
                        <li key={c.file}>
                          <Link href={`/books/${c.slug}/${c.file}`} className="group flex items-center gap-3 bg-surface px-4 py-3 transition hover:bg-surface-2">
                            <span className="w-14 shrink-0 text-xs text-muted">فصل {fa(c.n)}</span>
                            <span className="flex-1 font-bold leading-7 group-hover:text-accent">{c.titleFa}</span>
                            <ReadDot slug={c.slug} file={c.file} />
                            <span className="shrink-0 text-xs text-muted">{fa(c.minutes)} دقیقه</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
            </section>
          );
        })}
      </div>
    </div>
  );
}
