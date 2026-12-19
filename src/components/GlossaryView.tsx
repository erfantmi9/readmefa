"use client";

import Link from "next/link";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { fold } from "@/lib/search";
import { fa } from "@/lib/fa";
import { IconSearch } from "./Icons";

type Use = { s: string; f: string; id: string; fa: string; ctx: string; l: string };
type Entry = { en: string; fa: { text: string; n: number }[]; uses: Use[] };
type Row = Entry & { key: string; books: string[]; letter: string };
type BookInfo = { slug: string; titleFa: string; color: string };

const hrefOf = (u: Use) => `/books/${u.s}${u.f === "overview" ? "" : `/${u.f}`}${u.id ? `#${u.id}` : ""}`;
const letterOf = (en: string) => (/^[a-z]/i.test(en) ? en[0].toUpperCase() : "#");

/**
 * The glossary list, built in the browser from /glossary.json. That file is also what term previews in the
 * chapters use, so the 700+ entries are downloaded once for the whole site instead of being sent again as
 * page HTML plus its RSC copy (about 2 MB).
 */
export function GlossaryView({ books }: { books: BookInfo[] }) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [q, setQ] = useState("");
  const [book, setBook] = useState<string | null>(null);
  const [onlyMixed, setOnlyMixed] = useState(false);
  const query = useDeferredValue(q);

  useEffect(() => {
    let live = true;
    fetch("/glossary.json")
      .then((r) => (r.ok ? (r.json() as Promise<Entry[]>) : Promise.reject(r.status)))
      .then((all) => {
        if (!live) return;
        setRows(
          all.map((t) => ({
            ...t,
            key: fold(`${t.en} ${t.fa.map((x) => x.text).join(" ")}`),
            books: [...new Set(t.uses.map((u) => u.s))],
            letter: letterOf(t.en),
          })),
        );
      })
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, []);

  // ?q= deep link (from the search palette)
  useEffect(() => {
    const v = new URLSearchParams(location.search).get("q");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of the URL after mount
    if (v) setQ(v);
  }, []);

  // #letter-X links: the target exists only once the list has rendered
  useEffect(() => {
    if (rows && location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
  }, [rows]);

  const letters = useMemo(() => {
    const all = [...new Set((rows ?? []).map((r) => r.letter))];
    return all.sort((a, b) => (a === "#" ? 1 : b === "#" ? -1 : a.localeCompare(b)));
  }, [rows]);

  const groups = useMemo(() => {
    const words = fold(query).split(" ").filter(Boolean);
    const m = new Map<string, Row[]>();
    for (const r of rows ?? []) {
      if (!words.every((w) => r.key.includes(w))) continue;
      if (book && !r.books.includes(book)) continue;
      if (onlyMixed && r.fa.length < 2) continue;
      m.set(r.letter, [...(m.get(r.letter) ?? []), r]);
    }
    return m;
  }, [rows, query, book, onlyMixed]);

  const total = rows?.length ?? 0;
  const shown = [...groups.values()].reduce((s, g) => s + g.length, 0);
  const mixed = rows?.filter((r) => r.fa.length > 1).length ?? 0;
  const bookOf = new Map(books.map((b) => [b.slug, b]));

  return (
    <>
      <div className="mb-4 space-y-3">
        <label className="flex h-12 items-center gap-3 rounded-2xl border border-line bg-surface px-4 focus-within:border-accent">
          <IconSearch className="h-5 w-5 text-muted" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="جستجوی اصطلاح، فارسی یا انگلیسی…"
            className="flex-1 bg-transparent outline-none placeholder:text-muted"
            aria-label="جستجو در واژه‌نامه"
          />
          {rows && <span className="text-xs text-muted tabular-nums">{fa(shown)} از {fa(total)}</span>}
        </label>
        <div className="flex flex-wrap gap-2 text-sm">
          <button onClick={() => setBook(null)} className={`rounded-full border px-3 py-1 font-bold ${!book ? "border-transparent bg-ink text-bg" : "border-line text-muted hover:text-ink"}`}>
            همه
          </button>
          {books.map((b) => (
            <button
              key={b.slug}
              onClick={() => setBook(book === b.slug ? null : b.slug)}
              className={`rounded-full border px-3 py-1 font-bold transition ${book === b.slug ? "border-transparent text-white" : "border-line text-muted hover:text-ink"}`}
              style={book === b.slug ? { background: b.color } : undefined}
            >
              {b.titleFa}
            </button>
          ))}
          {mixed > 0 && (
            <button
              onClick={() => setOnlyMixed((v) => !v)}
              className={`rounded-full border px-3 py-1 font-bold ${onlyMixed ? "border-transparent bg-amber-500 text-white" : "border-amber-500/40 text-amber-700 dark:text-amber-400"}`}
              title="اصطلاح‌هایی که در جاهای مختلف با معادل فارسی متفاوت آمده‌اند"
            >
              معادل‌های ناهماهنگ ({fa(mixed)})
            </button>
          )}
        </div>
      </div>

      <nav className="sticky top-16 z-20 -mx-4 mb-8 flex min-h-12 flex-wrap gap-1 border-b border-line bg-bg/90 px-4 py-2 backdrop-blur sm:-mx-6 sm:px-6" dir="ltr" aria-label="حروف">
        {letters.map((l) => (
          <a
            key={l}
            href={`#letter-${l}`}
            className="grid h-8 min-w-8 place-items-center rounded-lg font-mono text-sm font-bold text-muted hover:bg-surface-2 hover:text-accent"
            style={groups.has(l) ? undefined : { opacity: 0.3 }}
          >
            {l}
          </a>
        ))}
      </nav>

      {failed ? (
        <p className="py-16 text-center text-muted">واژه‌نامه بارگذاری نشد. اتصال را بررسی کن و صفحه را دوباره باز کن.</p>
      ) : !rows ? (
        <p className="py-16 text-center text-muted" role="status">در حال بارگذاری واژه‌نامه…</p>
      ) : shown === 0 ? (
        <p className="py-16 text-center text-muted">اصطلاحی پیدا نشد.</p>
      ) : (
        <div>
          {letters
            .filter((l) => groups.has(l))
            .map((l) => (
              <section key={l} id={`letter-${l}`} className="mb-10 scroll-mt-32">
                <h2 className="mb-3 font-mono text-3xl font-black text-accent" dir="ltr" style={{ textAlign: "right" }}>
                  {l}
                </h2>
                <div className="divide-y divide-line rounded-2xl border border-line bg-surface">
                  {groups.get(l)!.map((t) => (
                    <TermRow key={t.en} t={t} bookOf={bookOf} />
                  ))}
                </div>
              </section>
            ))}
        </div>
      )}
    </>
  );
}

function TermRow({ t, bookOf }: { t: Row; bookOf: Map<string, BookInfo> }) {
  const use = (u: Use, i: number, cls: string) => (
    <li key={i} className={cls}>
      <span className="text-ink/85">{u.ctx}</span>{" "}
      <Link href={hrefOf(u)} className="whitespace-nowrap text-xs font-bold text-accent hover:underline">
        {u.l} ←
      </Link>
    </li>
  );
  return (
    <article className="px-5 py-4">
      <div className="mb-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h3 className="text-lg font-extrabold">{t.fa[0].text}</h3>
        <span className="font-mono text-sm font-bold text-muted" dir="ltr">
          {t.en}
        </span>
        {t.fa.length > 1 && (
          <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-bold text-amber-700 dark:text-amber-400" title="این اصطلاح در جاهای مختلف با معادل‌های متفاوت آمده">
            {fa(t.fa.length)} معادل
          </span>
        )}
        <span className="ms-auto flex gap-1">
          {t.books.map((s) => (
            <span key={s} className="h-2 w-2 rounded-full" style={{ background: bookOf.get(s)?.color }} title={bookOf.get(s)?.titleFa} />
          ))}
        </span>
      </div>
      {t.fa.length > 1 && (
        <div className="mb-2 text-sm text-muted">
          همچنین:{" "}
          {t.fa
            .slice(1)
            .map((x) => x.text)
            .join("، ")}
        </div>
      )}
      <ul className="space-y-2">{t.uses.slice(0, 3).map((u, i) => use(u, i, "text-[0.95rem] leading-8"))}</ul>
      {t.uses.length > 3 && (
        <details className="mt-2 text-sm">
          <summary className="cursor-pointer text-muted hover:text-ink">{fa(t.uses.length - 3)} جای دیگر</summary>
          <ul className="mt-2 space-y-2">{t.uses.slice(3).map((u, i) => use(u, i, "leading-8"))}</ul>
        </details>
      )}
    </article>
  );
}
