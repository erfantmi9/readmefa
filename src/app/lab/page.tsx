import Link from "next/link";
import type { CSSProperties } from "react";
import { getBooks, fa } from "@/lib/books";
import { getDemoUses, type DemoUse } from "@/lib/demos";
import { pageMeta } from "@/lib/seo";
import { LabDemo } from "@/components/LabDemo";
import { IconArrow } from "@/components/Icons";

export const metadata = pageMeta({
  title: "آزمایشگاه",
  description: "دموهای تعاملی Readme.fa در یک جا: جست‌وجوی دودویی، دایکسترا، درخت LSM، رونویسی Leader/Follower، سطوح جداسازی و بیشتر؛ هر کدام با پیوند به فصلی که توضیحش می‌دهد.",
  path: "/lab",
});

export default function LabPage() {
  const books = getBooks();
  const uses = getDemoUses();
  // each demo once, at its first chapter; later chapters that reuse it are listed under it
  const first = new Map<string, { use: DemoUse; also: DemoUse[] }>();
  for (const u of uses) {
    const seen = first.get(u.name);
    if (seen) seen.also.push(u);
    else first.set(u.name, { use: u, also: [] });
  }
  const groups = books
    .map((b) => ({ book: b, demos: [...first.values()].filter((d) => d.use.bookSlug === b.slug) }))
    .filter((g) => g.demos.length > 0);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 md:py-16">
      <header className="mb-12 max-w-3xl">
        <div className="mb-2 text-sm font-bold text-accent">آزمایشگاه</div>
        <h1 className="mb-4 text-4xl font-black leading-tight sm:text-5xl">مفهوم را اجرا کن، نه فقط بخوان</h1>
        <p className="text-lg leading-9 text-muted">
          {fa(first.size)} دموی تعاملی که داخل فصل‌ها هستند، این‌جا یک‌جا. هر کدام را همین‌جا اجرا کن، یا برو سراغ فصلی که مفهومش را از اول توضیح می‌دهد.
        </p>
      </header>

      <nav aria-label="کتاب‌ها" className="mb-12 flex flex-wrap gap-2">
        {groups.map(({ book, demos }) => (
          <a
            key={book.slug}
            href={`#${book.slug}`}
            className="rounded-full border border-line px-3 py-1.5 text-sm text-muted transition hover:border-ink/30 hover:text-ink"
          >
            {book.titleFa} <span className="opacity-60">({fa(demos.length)})</span>
          </a>
        ))}
      </nav>

      <div className="space-y-16">
        {groups.map(({ book, demos }) => (
          <section key={book.slug} id={book.slug} className="scroll-mt-24" style={{ "--accent": book.color } as CSSProperties} aria-labelledby={`${book.slug}-title`}>
            <div className="mb-6 flex items-baseline justify-between gap-4 border-b border-line pb-3">
              <h2 id={`${book.slug}-title`} className="text-2xl font-black">{book.titleFa}</h2>
              <Link href={`/books/${book.slug}`} className="shrink-0 text-sm text-muted hover:text-accent">صفحه‌ی کتاب</Link>
            </div>
            <ul className="space-y-4">
              {demos.map(({ use, also }) => (
                <li key={use.name} className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
                  <h3 className="mb-2 text-lg font-extrabold">{use.title}</h3>
                  <p className="max-w-3xl leading-8 text-muted">{use.teaches}</p>
                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
                    {[use, ...also].map((u) => (
                      <Link key={`${u.bookSlug}/${u.chapter}`} href={`/books/${u.bookSlug}/${u.chapter}`} className="inline-flex items-center gap-1 font-bold text-accent hover:underline">
                        {u.bookSlug === use.bookSlug ? "" : `${u.book} · `}فصل {fa(u.n)}: {u.chapterTitle}
                        <IconArrow className="h-3.5 w-3.5" />
                      </Link>
                    ))}
                  </div>
                  <LabDemo name={use.name} props={use.props} title={use.title} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
