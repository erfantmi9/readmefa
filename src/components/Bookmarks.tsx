"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useState, type CSSProperties, type ReactNode } from "react";
import type { IndexBook } from "@/lib/books";
import { fa } from "@/lib/fa";
import { emit, useStored } from "./Progress";
import { IconArrow, IconBookmark } from "./Icons";

/* ---------- store: "slug/file#heading-id" -> Mark; the "ketab:" prefix puts it in the backup file too ---------- */
const MARKS = "ketab:marks";
/** h: heading text, i: its order in the chapter, t: when it was saved. */
type Mark = { h: string; i: number; t: number };
type Marks = Record<string, Mark>;

function parse(raw: string): Marks {
  try {
    return (JSON.parse(raw) as Marks | null) ?? {};
  } catch {
    return {};
  }
}

function setMark(key: string, mark: Mark | null) {
  const all = parse(localStorage.getItem(MARKS) ?? "{}");
  if (mark) all[key] = mark;
  else delete all[key];
  localStorage.setItem(MARKS, JSON.stringify(all));
  emit();
}

const useMarks = () => parse(useStored(MARKS, "{}"));

/* ---------- the button on every section heading of a chapter ---------- */
const ChapterKey = createContext<string | null>(null);

export function BookmarkScope({ chapter, children }: { chapter: string; children: ReactNode }) {
  return <ChapterKey.Provider value={chapter}>{children}</ChapterKey.Provider>;
}

/** Renders nothing outside a chapter (the book overview uses the same headings). */
export function BookmarkButton({ id }: { id?: string }) {
  const chapter = useContext(ChapterKey);
  const marks = useMarks();
  if (!chapter || !id) return null;
  const key = `${chapter}#${id}`;
  const on = key in marks;

  const toggle = () => {
    if (on) return setMark(key, null);
    const headings = [...document.querySelectorAll<HTMLElement>(".prose-fa h2[id], .prose-fa h3[id]")];
    const i = headings.findIndex((el) => el.id === id);
    setMark(key, { h: headings[i]?.textContent?.trim() ?? id, i, t: Date.now() });
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={on}
      aria-label="نشانک این بخش"
      title={on ? "برداشتن نشانک" : "نشانک بگذار"}
      className={`ms-1 inline-grid h-9 w-9 place-items-center rounded-full align-middle transition hover:bg-surface-2 ${on ? "text-accent" : "text-muted opacity-60 hover:opacity-100 focus-visible:opacity-100"}`}
    >
      <IconBookmark className="h-5 w-5" fill={on ? "currentColor" : "none"} />
    </button>
  );
}

/* ---------- header link ---------- */
export function BookmarksLink() {
  const active = usePathname() === "/bookmarks";
  return (
    <Link
      href="/bookmarks"
      aria-label="نشانک‌ها"
      title="نشانک‌ها"
      // the narrowest phones have no room for it; the footer link is always there
      className={`grid h-9 w-9 place-items-center rounded-full border bg-surface transition hover:bg-surface-2 max-[359px]:hidden ${active ? "border-accent text-accent" : "border-line"}`}
    >
      <IconBookmark className="h-4.5 w-4.5" />
    </Link>
  );
}

/* ---------- /bookmarks ---------- */
export function BookmarksView({ index }: { index: IndexBook[] }) {
  const marks = useMarks();
  const [removed, setRemoved] = useState<{ key: string; mark: Mark } | null>(null);

  const books = index
    .map((b) => ({
      ...b,
      chapters: b.chapters
        .map((c) => {
          const prefix = `${b.slug}/${c.file}#`;
          const items = Object.entries(marks)
            .filter(([key]) => key.startsWith(prefix))
            .map(([key, mark]) => ({ key, mark, id: key.slice(prefix.length) }))
            .sort((x, y) => x.mark.i - y.mark.i);
          return { ...c, items };
        })
        .filter((c) => c.items.length > 0),
    }))
    .filter((b) => b.chapters.length > 0);

  const remove = (key: string, mark: Mark) => {
    setMark(key, null);
    setRemoved({ key, mark });
  };
  const undo = () => {
    if (removed) setMark(removed.key, removed.mark);
    setRemoved(null);
  };

  return (
    <div className="space-y-12">
      <div role="status">
        {removed && !(removed.key in marks) && (
          <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-2 text-sm">
            <span className="min-w-0 flex-1 truncate">نشانک «{removed.mark.h}» برداشته شد.</span>
            <button type="button" onClick={undo} className="shrink-0 rounded-lg px-3 py-1.5 font-bold text-accent hover:bg-accent-soft">برگردان</button>
          </div>
        )}
      </div>

      {books.length === 0 && (
        <div className="rounded-3xl border border-dashed border-line px-6 py-14 text-center">
          <IconBookmark className="mx-auto mb-4 h-12 w-12 text-accent" />
          <div className="mb-2 text-xl font-black">هنوز نشانکی نداری</div>
          <p className="mx-auto mb-6 max-w-md leading-8 text-muted">کنار تیتر هر بخش از فصل‌ها یک دکمه‌ی نشانک هست. بخش‌هایی که نشان کنی این‌جا جمع می‌شوند.</p>
          <Link href="/#books" className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 font-bold text-bg">
            انتخاب یک کتاب <IconArrow className="h-4 w-4" />
          </Link>
        </div>
      )}

      {books.map((b) => (
        <section key={b.slug} aria-labelledby={`marks-${b.slug}`} style={{ "--accent": b.color } as CSSProperties}>
          <h2 id={`marks-${b.slug}`} className="mb-5 border-b border-line pb-3 text-2xl font-black">{b.titleFa}</h2>
          <div className="space-y-6">
            {b.chapters.map((c) => (
              <div key={c.file}>
                <h3 className="mb-2 text-sm font-bold text-muted">فصل {fa(c.n)}: {c.titleFa}</h3>
                <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
                  {c.items.map(({ key, mark, id }) => (
                    <li key={key} className="flex items-center">
                      <Link href={`/books/${b.slug}/${c.file}#${id}`} className="min-w-0 flex-1 px-4 py-3 font-bold leading-7 transition hover:text-accent">
                        {mark.h}
                      </Link>
                      <button
                        type="button"
                        onClick={() => remove(key, mark)}
                        aria-label={`برداشتن نشانک «${mark.h}»`}
                        title="برداشتن نشانک"
                        className="grid h-11 w-11 shrink-0 place-items-center text-accent transition hover:bg-surface-2"
                      >
                        <IconBookmark className="h-5 w-5" fill="currentColor" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
