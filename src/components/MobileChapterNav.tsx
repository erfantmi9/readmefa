"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { fa } from "@/lib/fa";

type TocItem = { depth: 2 | 3; text: string; id: string };
type ChapterItem = { n: number; file: string; titleFa: string; ready: boolean };

/** Floating button + bottom sheet with "in this chapter" and the chapter list; only below lg, where the side rails are hidden. */
export function MobileChapterNav({
  slug,
  current,
  bookTitle,
  toc,
  chapters,
}: {
  slug: string;
  current: string;
  bookTitle: string;
  toc: TocItem[];
  chapters: ChapterItem[];
}) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"toc" | "chapters">(toc.length ? "toc" : "chapters");
  // heading to jump to once the sheet has closed and the page can scroll again
  const pending = useRef<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      const el = pending.current && document.getElementById(pending.current);
      pending.current = null;
      // window.scrollTo instead of scrollIntoView: it moves only the page, never an embedding frame
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 80, behavior: "smooth" });
    };
  }, [open]);

  const goTo = (id: string) => {
    pending.current = id;
    history.replaceState(null, "", `#${id}`);
    setOpen(false);
  };

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="فهرست فصل"
        aria-expanded={open}
        className="fixed bottom-5 right-4 z-40 grid h-12 w-12 place-items-center rounded-full bg-accent text-white shadow-xl shadow-black/20 transition active:scale-95"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round">
          <path d="M4 6h16M4 12h10M4 18h13" />
        </svg>
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="backdrop"
              className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.div
              key="sheet"
              role="dialog"
              aria-modal="true"
              aria-label="فهرست"
              className="fixed inset-x-0 bottom-0 z-50 flex max-h-[80vh] flex-col rounded-t-3xl border-t border-line bg-surface shadow-2xl"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 38 }}
            >
              <div className="mx-auto mt-3 h-1.5 w-10 shrink-0 rounded-full bg-line" />
              <div className="flex shrink-0 items-center gap-2 px-5 pb-3 pt-4">
                <div className="inline-flex flex-1 rounded-xl border border-line bg-surface-2 p-1">
                  {toc.length > 0 && (
                    <button onClick={() => setTab("toc")} className={`flex-1 rounded-lg px-3 py-2 text-sm font-bold ${tab === "toc" ? "bg-surface text-accent shadow-sm" : "text-muted"}`}>
                      در این فصل
                    </button>
                  )}
                  <button onClick={() => setTab("chapters")} className={`flex-1 rounded-lg px-3 py-2 text-sm font-bold ${tab === "chapters" ? "bg-surface text-accent shadow-sm" : "text-muted"}`}>
                    فصل‌های کتاب
                  </button>
                </div>
                <button onClick={() => setOpen(false)} aria-label="بستن" className="grid h-10 w-10 place-items-center rounded-xl text-muted hover:text-ink">
                  ✕
                </button>
              </div>

              <div className="overflow-y-auto overscroll-contain px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
                {tab === "toc" ? (
                  <nav className="border-r border-line">
                    {toc.map((i) => (
                      <button
                        key={i.id}
                        onClick={() => goTo(i.id)}
                        className={`-mr-px block w-full border-r-2 border-transparent py-2.5 text-start leading-7 hover:border-accent hover:text-accent ${i.depth === 3 ? "pr-7 text-sm text-muted" : "pr-4 font-bold"}`}
                      >
                        {i.text}
                      </button>
                    ))}
                  </nav>
                ) : (
                  <nav>
                    <Link href={`/books/${slug}`} className="mb-2 block text-xs font-bold text-muted hover:text-accent">
                      {bookTitle} ←
                    </Link>
                    {chapters.map((c) => {
                      const active = c.file === current;
                      const cls = `flex items-center gap-3 rounded-xl px-2 py-2.5 leading-7 ${active ? "bg-accent-soft font-bold text-ink" : "text-muted"} ${c.ready ? "hover:text-ink" : "opacity-40"}`;
                      const inner = (
                        <>
                          <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${active ? "bg-accent text-white" : "border-2 border-line"}`}>{fa(c.n)}</span>
                          <span className="flex-1">{c.titleFa}</span>
                          {!c.ready && <span className="text-[11px]">به‌زودی</span>}
                        </>
                      );
                      return c.ready ? (
                        <Link key={c.file} href={`/books/${slug}/${c.file}`} className={cls} aria-current={active ? "page" : undefined}>
                          {inner}
                        </Link>
                      ) : (
                        <div key={c.file} className={cls}>{inner}</div>
                      );
                    })}
                  </nav>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
