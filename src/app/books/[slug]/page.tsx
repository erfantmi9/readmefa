import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { pageMeta, learningResource, ldJson } from "@/lib/seo";
import type { CSSProperties } from "react";
import { getBook, getBooks, hasContent, totalMinutes, fa } from "@/lib/books";
import { Book3D, CoverFace } from "@/components/BookCover";
import { CoverArt } from "@/components/CoverArt";
import { ChapterTicks } from "@/components/Progress";
import { BookCTA, ChapterRoute } from "@/components/ChapterRoute";
import { SaveOffline } from "@/components/pwa/SaveOffline";
import { getDemoUses } from "@/lib/demos";

// static export: only the pages generated at build time exist
export const dynamicParams = false;

export function generateStaticParams() {
  return getBooks().map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: PageProps<"/books/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const book = getBook(slug);
  return pageMeta({ title: book?.titleFa ?? "کتاب", description: book?.tagline, path: `/books/${slug}` });
}

export default async function BookPage({ params }: PageProps<"/books/[slug]">) {
  const { slug } = await params;
  const book = getBook(slug);
  if (!book) notFound();

  const Overview = hasContent(slug, "overview") ? (await import(`@content/books/${slug}/overview.mdx`)).default : null;
  const chapters = book.chapters.map((c) => ({ ...c, minutes: c.minutes ?? 10, ready: hasContent(slug, c.file) }));
  const rawParts = book.parts?.length ? book.parts : [{ titleFa: "فصل‌ها", chapters: book.chapters.map((c) => c.n) }];
  const parts = rawParts.map((p) => ({ titleFa: p.titleFa, chapters: p.chapters.map((n) => chapters.find((c) => c.n === n)!).filter(Boolean) }));

  const demos = getDemoUses().filter((d) => d.bookSlug === slug);

  const stats: [string, string][] = [
    [fa(book.chapters.length), "فصل"],
    [fa(Math.round(totalMinutes(book) / 60)), "ساعت مطالعه"],
    ...(book.year ? [[fa(book.year), book.edition || "سال انتشار"] as [string, string]] : []),
    ...(book.level ? [[book.level, "سطح"] as [string, string]] : []),
  ];

  return (
    <div style={{ "--accent": book.color } as CSSProperties}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={ldJson(learningResource({ name: book.titleFa, description: book.tagline, path: `/books/${slug}`, book, level: book.level }))}
      />
      {/* ---------- hero ---------- */}
      <section className="relative overflow-hidden border-b border-line" style={{ background: `color-mix(in oklab, ${book.color} 9%, var(--bg))` }}>
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-2/3 opacity-25 dark:opacity-30"
          style={{ maskImage: "linear-gradient(to right, black, transparent)", WebkitMaskImage: "linear-gradient(to right, black, transparent)" }}
        >
          <CoverArt slug={book.slug} color={book.color} className="h-full w-full" />
        </div>
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 md:grid-cols-[1fr_auto] md:py-20">
          <div>
            <Link href="/#books" className="mb-8 inline-flex items-center gap-2 text-sm text-muted hover:text-ink">→ همه‌ی کتاب‌ها</Link>
            <div className="mb-6 w-28 md:hidden"><CoverFace book={book} size="sm" /></div>
            <div className="mb-3 text-sm font-bold text-accent">{book.authorFa ?? book.author}</div>
            <h1 className="mb-3 text-4xl font-black leading-[1.3] tracking-tight sm:text-6xl">{book.titleFa}</h1>
            <div className="mb-6 text-muted" dir="ltr" style={{ textAlign: "right" }}>
              {book.title}
              {book.subtitle && <span className="opacity-70"> — {book.subtitle}</span>}
            </div>
            <p className="mb-8 max-w-2xl text-lg leading-9">{book.description ?? book.tagline}</p>

            <dl className="mb-8 flex flex-wrap divide-x divide-x-reverse divide-line">
              {stats.map(([v, l]) => (
                <div key={l} className="px-6 first:pr-0">
                  <dt className="text-2xl font-black">{v}</dt>
                  <dd className="mt-0.5 text-xs text-muted">{l}</dd>
                </div>
              ))}
            </dl>

            <div className="flex flex-wrap items-center gap-4">
              <BookCTA slug={slug} chapters={chapters} />
              <a href="#chapters" className="rounded-full border border-line bg-surface/70 px-6 py-3.5 font-bold backdrop-blur hover:bg-surface">
                نقشه‌ی فصل‌ها
              </a>
              <SaveOffline slug={slug} files={chapters.filter((c) => c.ready).map((c) => c.file)} />
            </div>
            <ChapterTicks slug={slug} files={book.chapters.map((c) => c.file)} color={book.color} className="mt-8 max-w-md" />
          </div>
          <div className="hidden justify-center md:flex">
            <Book3D book={book} size="lg" />
          </div>
        </div>
      </section>

      {Overview && (
        <article className="prose-fa mx-auto max-w-3xl px-4 py-14 sm:px-6">
          <Overview />
        </article>
      )}

      <section id="chapters" className="mx-auto max-w-3xl scroll-mt-24 px-4 pb-10 sm:px-6">
        <div className="mb-10">
          <div className="mb-2 text-sm font-bold text-accent">مسیر مطالعه</div>
          <h2 className="text-3xl font-black">نقشه‌ی فصل‌ها</h2>
          <p className="mt-2 text-muted">هر ایستگاه یک فصل است. فصل‌هایی که تمام کنی، خط را رنگی می‌کنند.</p>
        </div>
        <ChapterRoute slug={slug} parts={parts} />
      </section>

      {demos.length > 0 && (
        <section className="mx-auto max-w-3xl px-4 pb-10 sm:px-6" aria-labelledby="book-demos-title">
          <div className="mb-2 text-sm font-bold text-accent">آزمایشگاه</div>
          <h2 id="book-demos-title" className="mb-6 text-3xl font-black">دموهای تعاملی این کتاب</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {demos.map((d) => (
              <li key={`${d.name}-${d.chapter}`}>
                <Link href={`/books/${slug}/${d.chapter}`} className="group flex h-full flex-col rounded-2xl border border-line bg-surface p-4 transition hover:border-accent/60">
                  <span className="mb-1 font-extrabold group-hover:text-accent">{d.title}</span>
                  <span className="mb-3 flex-1 text-sm leading-7 text-muted">{d.teaches}</span>
                  <span className="text-xs text-muted">فصل {fa(d.n)}: {d.chapterTitle}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
