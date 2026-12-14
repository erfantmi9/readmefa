"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import type { IndexBook } from "@/lib/books";
import { fa } from "@/lib/fa";
import { IconSearch, IconClock } from "./Icons";

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[‌ً-ٟ]/g, "")
    .replace(/\s+/g, " ")
    .trim();

let indexPromise: Promise<IndexBook[]> | null = null;
const loadIndex = () =>
  (indexPromise ??= fetch("/search-index.json")
    .then((r) => r.json() as Promise<IndexBook[]>)
    .catch((e) => {
      indexPromise = null;
      throw e;
    }));

type Hit = { slug: string; book: string; color: string; file: string; n: number; titleFa: string; title: string; summary: string; minutes: number };

export function CommandPalette() {
  const [index, setIndex] = useState<IndexBook[]>([]);
  const ensureIndex = () => loadIndex().then(setIndex, () => {});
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
      .slice(0, 20)
      .map((x) => x.h);
  }, [q, all]);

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

  const go = (h: Hit) => {
    setOpen(false);
    router.push(`/books/${h.slug}/${h.file}`);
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
            aria-label="جستجو در فصل‌ها"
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
                    setSel((s) => Math.min(hits.length - 1, s + 1));
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setSel((s) => Math.max(0, s - 1));
                  } else if (e.key === "Enter" && hits[sel]) go(hits[sel]);
                  else if (e.key === "Escape") setOpen(false);
                }}
                placeholder="دنبال چه می‌گردی؟ مثلاً «تکثیر»، «تست» یا «LSM»"
                className="h-14 flex-1 bg-transparent text-base outline-none placeholder:text-muted"
              />
              <kbd className="rounded-md border border-line px-1.5 py-0.5 font-mono text-[10px] text-muted">Esc</kbd>
            </div>
            <div ref={list} className="max-h-[55vh] overflow-y-auto p-2">
              {!q && <div className="px-3 pt-2 pb-1 text-xs font-bold text-muted">چند فصل برای شروع</div>}
              {hits.length === 0 && <div className="px-3 py-10 text-center text-muted">چیزی پیدا نشد. کلمه‌ی دیگری امتحان کن.</div>}
              {hits.map((h, i) => (
                <button
                  key={`${h.slug}-${h.file}`}
                  data-i={i}
                  onMouseEnter={() => setSel(i)}
                  onClick={() => go(h)}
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
              ))}
            </div>
            <div className="flex items-center gap-4 border-t border-line bg-surface-2/50 px-5 py-2.5 text-[11px] text-muted">
              <span><kbd className="font-mono">↑↓</kbd> جابه‌جایی</span>
              <span><kbd className="font-mono">Enter</kbd> باز کردن</span>
              <span className="mr-auto">{fa(all.length)} فصل قابل جستجو</span>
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
      className={`group flex items-center gap-3 rounded-full border border-line bg-surface text-muted transition hover:border-ink/30 hover:text-ink ${
        wide ? "h-14 w-full max-w-lg px-5 text-base shadow-sm" : "h-9 px-3 text-sm"
      }`}
    >
      <IconSearch className={wide ? "h-5 w-5" : "h-4 w-4"} />
      <span className={wide ? "flex-1 text-start" : "hidden sm:inline"}>{wide ? "جستجو در همه‌ی فصل‌ها…" : "جستجو"}</span>
      <kbd className="hidden rounded-md border border-line px-1.5 py-0.5 font-mono text-[10px] sm:inline" dir="ltr">
        Ctrl K
      </kbd>
    </button>
  );
}
