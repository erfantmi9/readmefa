"use client";

import { Fragment, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import type { IndexBook } from "@/lib/books";
import { fa } from "@/lib/fa";
import { IconSearch, IconClock } from "./Icons";

import { fold as norm, prepare, searchSections, snippet, tokens, type PreparedSection, type Section } from "@/lib/search";

let indexPromise: Promise<IndexBook[]> | null = null;
const loadIndex = () =>
  (indexPromise ??= fetch("/search-index.json")
    .then((r) => r.json() as Promise<IndexBook[]>)
    .catch((e) => {
      indexPromise = null;
      throw e;
    }));

// Full text of every chapter (~2 MB, gzip ~600 KB), fetched the first time the palette opens.
let textPromise: Promise<PreparedSection[]> | null = null;
const loadText = () =>
  (textPromise ??= fetch("/search-text.json")
    .then((r) => r.json() as Promise<Section[]>)
    .then(prepare)
    .catch((e) => {
      textPromise = null;
      throw e;
    }));

function warmSearch() {
  loadIndex().catch(() => {});
  loadText().catch(() => {});
  loadGlossary().catch(() => {});
}

type GTerm = { en: string; fa: { text: string }[]; uses: unknown[] };
let glossaryPromise: Promise<(GTerm & { key: string })[]> | null = null;
const loadGlossary = () =>
  (glossaryPromise ??= fetch("/glossary.json")
    .then((r) => r.json() as Promise<GTerm[]>)
    .then((g) => g.map((t) => ({ ...t, key: norm(`${t.en} ${t.fa.map((x) => x.text).join(" ")}`) })))
    .catch((e) => {
      glossaryPromise = null;
      throw e;
    }));

type Item = { kind: "book"; b: IndexBook } | { kind: "chapter"; h: Hit } | { kind: "term"; t: GTerm } | { kind: "section"; x: PreparedSection };

type Hit = { slug: string; book: string; color: string; file: string; n: number; titleFa: string; title: string; summary: string; minutes: number };

export function CommandPalette() {
  const [index, setIndex] = useState<IndexBook[]>([]);
  const [text, setText] = useState<PreparedSection[] | null>(null);
  const [glossary, setGlossary] = useState<(GTerm & { key: string })[]>([]);
  const ensureIndex = () => {
    loadIndex().then(setIndex, () => {});
    loadText().then(setText, () => {});
    loadGlossary().then(setGlossary, () => {});
  };
  const [open, setOpenRaw] = useState(false);
  const setOpen = (v: boolean | ((o: boolean) => boolean)) =>
    setOpenRaw((o) => {
      const nv = typeof v === "function" ? v(o) : v;
      if (nv && !o) {
        setQ("");
        setSel(0);
      }
      return nv;
    });
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);

  const all = useMemo<(Hit & { hay: string })[]>(
    () =>
      index.flatMap((b) =>
        b.chapters
          .filter((c) => c.ready)
          .map((c) => ({ ...c, slug: b.slug, book: b.titleFa, color: b.color, hay: norm(`${c.titleFa} ${c.title} ${c.summary} ${b.titleFa} ${b.title}`) })),
      ),
    [index],
  );

  const hits = useMemo(() => {
    const words = norm(q).split(" ").filter(Boolean);
    if (!words.length) return all.slice(0, 8);
    return all
      .map((h) => {
        if (!words.every((w) => h.hay.includes(w))) return null;
        const t = norm(`${h.titleFa} ${h.title}`);
        return { h, score: words.reduce((s, w) => s + (t.includes(w) ? 2 : 1), 0) };
      })
      .filter((x): x is { h: Hit & { hay: string }; score: number } => !!x)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map((x) => x.h);
  }, [q, all]);

  // books: by Persian or English title, or author (the only way to find a book by its author)
  const bookHits = useMemo(() => {
    const ws = tokens(q);
    if (!ws.length) return [];
    return index.filter((b) => {
      const hay = norm(`${b.titleFa} ${b.title} ${b.author} ${b.authorFa ?? ""}`);
      return ws.every((w) => hay.includes(w));
    }).slice(0, 3);
  }, [q, index]);

  // section search runs on a deferred query so typing stays smooth on the 1,000+ sections
  const dq = useDeferredValue(q);
  const words = useMemo(() => tokens(dq), [dq]);
  const sectionHits = useMemo(() => (text && words.length ? searchSections(text, dq) : []), [text, dq, words]);
  // glossary: terms whose English or Persian name contains every query word; exact English match first
  const termHits = useMemo(() => {
    const ws = tokens(q);
    if (!ws.length) return [];
    const nq = norm(q);
    return glossary
      .filter((t) => ws.every((w) => t.key.includes(w)))
      .sort((a, b) => Number(norm(b.en) === nq) - Number(norm(a.en) === nq) || a.en.length - b.en.length)
      .slice(0, 3);
  }, [q, glossary]);
  const items: Item[] = useMemo(
    () => [
      ...bookHits.map((b) => ({ kind: "book" as const, b })),
      ...hits.map((h) => ({ kind: "chapter" as const, h })),
      ...termHits.map((t) => ({ kind: "term" as const, t })),
      ...sectionHits.map((x) => ({ kind: "section" as const, x })),
    ],
    [bookHits, hits, termHits, sectionHits],
  );
  const chapterOf = useMemo(() => {
    const m = new Map<string, { book: string; color: string; n: number; titleFa: string }>();
    for (const b of index) {
      m.set(`${b.slug}/overview`, { book: b.titleFa, color: b.color, n: 0, titleFa: "معرفی کتاب" });
      for (const c of b.chapters) m.set(`${b.slug}/${c.file}`, { book: b.titleFa, color: b.color, n: c.n, titleFa: c.titleFa });
    }
    return m;
  }, [index]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        ensureIndex();
        setOpen((o) => !o);
      } else if (e.key === "/" && !open && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        ensureIndex();
        setOpen(true);
      }
    };
    const onOpen = () => {
      ensureIndex();
      setOpen(true);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("open-search", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("open-search", onOpen);
    };
  }, [open]);

  useEffect(() => {
    list.current?.querySelector(`[data-i="${sel}"]`)?.scrollIntoView({ block: "nearest" });
  }, [sel]);

  const go = (it: Item) => {
    setOpen(false);
    if (it.kind === "book") return router.push(`/books/${it.b.slug}`);
    if (it.kind === "chapter") return router.push(`/books/${it.h.slug}/${it.h.file}`);
    if (it.kind === "term") return router.push(`/glossary?q=${encodeURIComponent(it.t.en)}`);
    const { s, f, id } = it.x;
    router.push(`/books/${s}${f === "overview" ? "" : `/${f}`}${id ? `#${id}` : ""}`);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 px-4 pt-[12vh] backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <motion.div
            initial={{ y: -16, scale: 0.98 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: -10, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="w-full max-w-2xl overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl"
            role="dialog"
            aria-label="جستجو در کتاب‌ها و فصل‌ها"
          >
            <div className="flex items-center gap-3 border-b border-line px-5">
              <IconSearch className="h-5 w-5 text-muted" />
              <input
                ref={input}
                autoFocus
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setSel(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setSel((s) => Math.min(items.length - 1, s + 1));
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setSel((s) => Math.max(0, s - 1));
                  } else if (e.key === "Enter" && items[sel]) go(items[sel]);
                  else if (e.key === "Escape") setOpen(false);
                }}
                placeholder="کتاب، نویسنده، اصطلاح یا هر چیزی در متن فصل‌ها: «Kleppmann»، «Raft»، «پایگاه داده»…"
                className="h-14 flex-1 bg-transparent text-base outline-none placeholder:text-muted"
              />
              <kbd className="rounded-md border border-line px-1.5 py-0.5 font-mono text-[10px] text-muted">Esc</kbd>
            </div>
            <div ref={list} className="max-h-[55vh] overflow-y-auto p-2">
              {!q && <div className="px-3 pt-2 pb-1 text-xs font-bold text-muted">چند فصل برای شروع</div>}
              {q && bookHits.length > 0 && <div className="px-3 pt-2 pb-1 text-xs font-bold text-muted">کتاب‌ها</div>}
              {items.map((it, i) => {
                if (it.kind === "book") {
                  const b = it.b;
                  const ready = b.chapters.filter((c) => c.ready).length;
                  return (
                    <button
                      key={`b-${b.slug}`}
                      data-i={i}
                      onMouseEnter={() => setSel(i)}
                      onClick={() => go(it)}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start transition ${i === sel ? "bg-surface-2" : ""}`}
                    >
                      <span className="h-11 w-8 shrink-0 rounded-[2px_5px_5px_2px] shadow-sm" style={{ background: b.color }} aria-hidden />
                      <span className="min-w-0 flex-1">
                        <span className="block font-bold leading-7">{b.titleFa}</span>
                        <span className="block truncate text-xs text-muted" dir="ltr" style={{ textAlign: "right" }}>
                          {b.author} · {b.title}
                        </span>
                      </span>
                      <span className="shrink-0 text-[11px] text-muted">
                        {ready === b.chapters.length ? `${fa(ready)} فصل` : `${fa(ready)} از ${fa(b.chapters.length)} فصل`}
                      </span>
                    </button>
                  );
                }
                if (it.kind === "chapter") {
                  const h = it.h;
                  return (
                    <Fragment key={`c-${h.slug}-${h.file}`}>
                    {q && i === bookHits.length && <div className="px-3 pt-3 pb-1 text-xs font-bold text-muted">فصل‌ها</div>}
                    <button
                      data-i={i}
                      onMouseEnter={() => setSel(i)}
                      onClick={() => go(it)}
                      className={`flex w-full items-start gap-3 rounded-xl px-3 py-3 text-start transition ${i === sel ? "bg-surface-2" : ""}`}
                    >
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-sm font-black text-white" style={{ background: h.color }}>
                        {fa(h.n)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-bold leading-7">{h.titleFa}</span>
                        <span className="block truncate text-xs text-muted">{h.summary}</span>
                      </span>
                      <span className="flex shrink-0 flex-col items-end gap-1 text-[11px] text-muted">
                        <span>{h.book}</span>
                        <span className="flex items-center gap-1">
                          <IconClock className="h-3 w-3" />
                          {fa(h.minutes)} دقیقه
                        </span>
                      </span>
                    </button>
                    </Fragment>
                  );
                }
                if (it.kind === "term") {
                  const t = it.t;
                  return (
                    <Fragment key={`t-${t.en}`}>
                      {i === bookHits.length + hits.length && <div className="px-3 pt-3 pb-1 text-xs font-bold text-muted">واژه‌نامه</div>}
                      <button
                        data-i={i}
                        onMouseEnter={() => setSel(i)}
                        onClick={() => go(it)}
                        className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start transition ${i === sel ? "bg-surface-2" : ""}`}
                      >
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-accent-soft font-mono text-xs font-black text-accent">Aa</span>
                        <span className="min-w-0 flex-1">
                          <span className="font-bold">{t.fa[0]?.text}</span>
                          <span className="mr-2 font-mono text-xs text-muted" dir="ltr">{t.en}</span>
                        </span>
                        <span className="shrink-0 text-[11px] text-muted">{fa(t.uses.length)} جا</span>
                      </button>
                    </Fragment>
                  );
                }
                const x = it.x;
                const c = chapterOf.get(`${x.s}/${x.f}`);
                return (
                  <Fragment key={`s-${x.s}-${x.f}-${x.id}`}>
                    {i === bookHits.length + hits.length + termHits.length && <div className="px-3 pt-3 pb-1 text-xs font-bold text-muted">داخل متن</div>}
                    <button
                      data-i={i}
                      onMouseEnter={() => setSel(i)}
                      onClick={() => go(it)}
                      className={`block w-full rounded-xl px-3 py-2.5 text-start transition ${i === sel ? "bg-surface-2" : ""}`}
                    >
                      <span className="mb-0.5 flex items-center gap-2 text-[11px] text-muted">
                        <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: c?.color }} />
                        <span className="truncate">
                          {c?.book}
                          {c ? ` · ${c.n ? `فصل ${fa(c.n)}: ` : ""}${c.titleFa}` : ""}
                        </span>
                      </span>
                      {x.h && <span className="block font-bold leading-7">{x.h}</span>}
                      <span className="line-clamp-2 block text-[13px] leading-6 text-muted">
                        {snippet(x.t, words).map((p, k) =>
                          p.hit ? (
                            <mark key={k} className="rounded bg-accent-soft px-0.5 font-bold text-ink">{p.text}</mark>
                          ) : (
                            <Fragment key={k}>{p.text}</Fragment>
                          ),
                        )}
                      </span>
                    </button>
                  </Fragment>
                );
              })}
              {q && items.length === 0 && (text || !tokens(q).length) && <div className="px-3 py-10 text-center text-muted">چیزی پیدا نشد. کلمه‌ی دیگری امتحان کن.</div>}
              {q && !text && <div className="px-3 py-4 text-center text-xs text-muted">در حال آماده کردن جستجوی متن کامل…</div>}
            </div>
            <div className="flex items-center gap-4 border-t border-line bg-surface-2/50 px-5 py-2.5 text-[11px] text-muted">
              <span><kbd className="font-mono">↑↓</kbd> جابه‌جایی</span>
              <span><kbd className="font-mono">Enter</kbd> باز کردن</span>
              <span className="mr-auto">{q && text ? `${fa(sectionHits.length)} بخش پیدا شد` : `${fa(all.length)} فصل قابل جستجو`}</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function SearchButton({ wide = false }: { wide?: boolean }) {
  return (
    <button
      onClick={() => window.dispatchEvent(new Event("open-search"))}
      // start downloading the index on hover/focus, so results are ready by the time the palette opens
      onPointerEnter={warmSearch}
      onFocus={warmSearch}
      className={`group flex items-center gap-3 rounded-full border border-line bg-surface text-muted transition hover:border-ink/30 hover:text-ink ${
        wide ? "h-14 w-full max-w-lg px-5 text-base shadow-sm" : "h-9 px-3 text-sm"
      }`}
    >
      <IconSearch className={wide ? "h-5 w-5" : "h-4 w-4"} />
      <span className={wide ? "min-w-0 flex-1 truncate text-start" : "hidden sm:inline"}>{wide ? "نام کتاب یا موضوع موردنظرت را جست‌وجو کن…" : "جستجو"}</span>
      <kbd className="hidden rounded-md border border-line px-1.5 py-0.5 font-mono text-[10px] sm:inline" dir="ltr">
        Ctrl K
      </kbd>
    </button>
  );
}
