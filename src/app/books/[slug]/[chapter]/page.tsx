import Link from "next/link";
import { ChapterConnections } from "@/components/ChapterConnections";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { pageMeta, learningResource, ldJson } from "@/lib/seo";
import type { CSSProperties } from "react";
import { getBook, getBooks, hasContent, fa } from "@/lib/books";
import { getToc } from "@/lib/toc";
import { MarkRead, ReadDot, ScrollProgress } from "@/components/Progress";
import { BookmarkScope } from "@/components/Bookmarks";
import { TocNav } from "@/components/TocNav";
import { MobileChapterNav } from "@/components/MobileChapterNav";
import { CoverFace } from "@/components/BookCover";
import { IconArrow, IconClock, IconLayers } from "@/components/Icons";

// static export: only the pages generated at build time exist
export const dynamicParams = false;

export function generateStaticParams() {
  return getBooks().flatMap((b) => b.chapters.filter((c) => hasContent(b.slug, c.file)).map((c) => ({ slug: b.slug, chapter: c.file })));
}

export async function generateMetadata({ params }: PageProps<"/books/[slug]/[chapter]">): Promise<Metadata> {
  const { slug, chapter } = await params;
  const book = getBook(slug);
  const c = book?.chapters.find((x) => x.file === chapter);
  return pageMeta({ title: c ? `فصل ${fa(c.n)}: ${c.titleFa} · ${book!.titleFa}` : "فصل", description: c?.summary, path: `/books/${slug}/${chapter}` });
}

export default async function ChapterPage({ params }: PageProps<"/books/[slug]/[chapter]">) {
  const { slug, chapter } = await params;
  const book = getBook(slug);
  const idx = book?.chapters.findIndex((c) => c.file === chapter) ?? -1;
  if (!book || idx < 0 || !hasContent(slug, chapter)) notFound();

  const c = book.chapters[idx];
  const prev = book.chapters[idx - 1];
  const next = book.chapters[idx + 1];
  const nextReady = next && hasContent(slug, next.file);
  const Content = (await import(`@content/books/${slug}/${chapter}.mdx`)).default;
  const toc = getToc(slug, chapter);
  const sections = toc.filter((t) => t.depth === 2).length;
  const minutes = c.minutes ?? 10;

  return (
    <div style={{ "--accent": book.color } as CSSProperties}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={ldJson(
          learningResource({ name: `${c.titleFa} · ${book.titleFa}`, description: c.summary, path: `/books/${slug}/${chapter}`, book, minutes, partOf: `/books/${slug}` }),
        )}
      />
      <ScrollProgress key={`${slug}/${chapter}`} slug={slug} file={chapter} minutes={minutes} />
      {/* keyed by chapter so the sheet closes after navigating to another chapter */}
      <MobileChapterNav
        key={chapter}
        slug={slug}
        current={chapter}
        bookTitle={book.titleFa}
        toc={toc}
        chapters={book.chapters.map((x) => ({ n: x.n, file: x.file, titleFa: x.titleFa, ready: hasContent(slug, x.file) }))}
      />

      {/* ---------- chapter hero ---------- */}
      <header className="relative overflow-hidden border-b border-line" style={{ background: `color-mix(in oklab, ${book.color} 7%, var(--bg))` }}>
        <div className="pointer-events-none absolute left-2 top-1/2 hidden -translate-y-1/2 select-none text-[14rem] font-black leading-none numeral-outline sm:block sm:text-[22rem]" aria-hidden>
          {fa(c.n)}
        </div>
        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16">
          <div className="max-w-3xl">
            <div className="mb-6 flex items-center gap-2 text-sm text-muted">
              <Link href={`/books/${slug}`} className="hover:text-ink">{book.titleFa}</Link>
              <span className="opacity-50">/</span>
              <span>فصل {fa(c.n)}</span>
            </div>
            <div className="mb-3 flex items-center gap-3 text-sm font-bold text-accent">
              <span className="h-px w-8 bg-accent" />
              فصل {fa(c.n)} از {fa(book.chapters.length)}
            </div>
            <h1 className="mb-3 text-4xl font-black leading-[1.35] tracking-tight sm:text-5xl">{c.titleFa}</h1>
            <div className="mb-6 text-muted" dir="ltr" style={{ textAlign: "right" }}>
              Chapter {c.n} · {c.title}
            </div>
            <p className="mb-6 border-r-[3px] border-accent pr-5 text-xl leading-10">{c.summary}</p>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
              <span className="flex items-center gap-1.5"><IconClock className="h-4 w-4" />حدود {fa(minutes)} دقیقه</span>
              {sections > 0 && <span className="flex items-center gap-1.5"><IconLayers className="h-4 w-4" />{fa(sections)} بخش</span>}
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[15rem_minmax(0,1fr)] xl:grid-cols-[15rem_minmax(0,1fr)_14rem]">
        {/* chapters rail (right in RTL) */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pb-6">
            <Link href={`/books/${slug}`} className="group mb-6 flex items-center gap-3">
              <div className="w-12 shrink-0 transition group-hover:-rotate-3"><CoverFace book={book} size="sm" /></div>
              <div className="min-w-0">
                <div className="text-xs text-muted">کتاب</div>
                <div className="font-extrabold leading-6 group-hover:text-accent">{book.titleFa}</div>
              </div>
            </Link>
            <nav className="relative">
              <div className="absolute right-[11px] top-3 bottom-3 w-0.5 bg-line" />
              {book.chapters.map((x) => {
                const active = x.file === chapter;
                const ready = hasContent(slug, x.file);
                return (
                  <Link
                    key={x.file}
                    href={`/books/${slug}/${x.file}`}
                    className={`relative flex items-start gap-3 rounded-lg py-1.5 pl-2 text-sm leading-6 transition ${
                      active ? "font-bold text-ink" : "text-muted hover:text-ink"
                    } ${ready ? "" : "pointer-events-none opacity-40"}`}
                  >
                    <span
                      className={`relative z-10 mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-[10px] font-bold ${
                        active ? "bg-accent text-white ring-4 ring-accent-soft" : "border-2 border-line bg-bg"
                      }`}
                    >
                      {fa(x.n)}
                    </span>
                    <span className="flex-1">{x.titleFa}</span>
                    <ReadDot slug={slug} file={x.file} />
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        <article className="min-w-0">
          <div className="prose-fa">
            <BookmarkScope chapter={`${slug}/${chapter}`}>
              <Content />
            </BookmarkScope>
          </div>

          <ChapterConnections slug={slug} chapter={chapter} />

          <div className="mt-16">
            <MarkRead slug={slug} file={chapter} n={c.n} total={book.chapters.length} />
          </div>

          <nav className="mt-6 grid gap-4 sm:grid-cols-2">
            {prev ? (
              <Link href={`/books/${slug}/${prev.file}`} className="group rounded-2xl border border-line bg-surface p-5 transition hover:border-accent/50">
                <div className="mb-1 text-xs text-muted">→ فصل {fa(prev.n)}</div>
                <div className="font-bold leading-7 group-hover:text-accent">{prev.titleFa}</div>
              </Link>
            ) : (
              <div />
            )}
            {nextReady && (
              <Link
                href={`/books/${slug}/${next.file}`}
                className="group relative overflow-hidden rounded-2xl bg-accent p-5 text-white shadow-xl shadow-accent/20 transition hover:shadow-accent/40"
              >
                <div className="pointer-events-none absolute -left-4 -bottom-10 text-[8rem] font-black leading-none opacity-15">{fa(next.n)}</div>
                <div className="relative mb-1 flex items-center gap-2 text-xs opacity-80">
                  فصل بعدی <IconArrow className="h-3.5 w-3.5 transition group-hover:-translate-x-1" />
                </div>
                <div className="relative text-lg font-extrabold leading-7">{next.titleFa}</div>
                <div className="relative mt-1 line-clamp-2 text-sm leading-7 opacity-85">{next.summary}</div>
              </Link>
            )}
          </nav>
        </article>

        {/* on-this-page (left in RTL) */}
        <aside className="hidden xl:block">
          <TocNav items={toc} />
        </aside>
      </div>
    </div>
  );
}
