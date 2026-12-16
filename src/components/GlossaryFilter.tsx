"use client";

import { useEffect, useRef, useState } from "react";
import { fold } from "@/lib/search";
import { fa } from "@/lib/fa";
import { IconSearch } from "./Icons";

/**
 * Filters the server-rendered glossary in place (show/hide by data attributes),
 * so the 700+ entries are sent once as HTML instead of again as client data.
 */
export function GlossaryFilter({ books, mixed, total }: { books: { slug: string; titleFa: string; color: string }[]; mixed: number; total: number }) {
  const [q, setQ] = useState("");
  const [book, setBook] = useState<string | null>(null);
  const [onlyMixed, setOnlyMixed] = useState(false);
  // the count is written straight into the DOM along with the show/hide pass, not kept in state
  const countRef = useRef<HTMLSpanElement>(null);

  // ?q= deep link (from the search palette)
  useEffect(() => {
    const v = new URLSearchParams(location.search).get("q");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of the URL after mount
    if (v) setQ(v);
  }, []);

  useEffect(() => {
    const words = fold(q).split(" ").filter(Boolean);
    let n = 0;
    document.querySelectorAll<HTMLElement>("#glossary-list [data-g]").forEach((el) => {
      const ok =
        words.every((w) => el.dataset.g!.includes(w)) &&
        (!book || el.dataset.b!.split(" ").includes(book)) &&
        (!onlyMixed || el.dataset.mixed === "1");
      el.hidden = !ok;
      if (ok) n++;
    });
    document.querySelectorAll<HTMLElement>("#glossary-list [data-letter]").forEach((sec) => {
      const any = !!sec.querySelector("[data-g]:not([hidden])");
      sec.hidden = !any;
      const link = document.querySelector<HTMLElement>(`[data-letter-link="${sec.dataset.letter}"]`);
      if (link) link.style.opacity = any ? "" : "0.3";
    });
    const empty = document.getElementById("glossary-empty");
    if (empty) empty.hidden = n > 0;
    if (countRef.current) countRef.current.textContent = `${fa(n)} از ${fa(total)}`;
  }, [q, book, onlyMixed, total]);

  return (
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
        <span ref={countRef} className="text-xs text-muted tabular-nums">{fa(total)} از {fa(total)}</span>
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
  );
}
