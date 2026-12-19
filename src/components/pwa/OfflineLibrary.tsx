"use client";

import { useEffect, useState } from "react";
import type { IndexBook } from "@/lib/books";
import { DATA_CACHE, PAGES_CACHE } from "@/lib/offline";
import { fa } from "@/lib/fa";

type Saved = { slug: string; titleFa: string; color: string; pages: { href: string; label: string }[] };

async function loadIndex(): Promise<IndexBook[]> {
  const cached = await (await caches.open(DATA_CACHE)).match("/search-index.json");
  const res = cached ?? (await fetch("/search-index.json").catch(() => null));
  return res?.ok ? res.json() : [];
}

/** The book pages and chapters in the offline cache, grouped by book. Links are plain <a> so they load as full pages. */
async function savedPages(): Promise<Saved[]> {
  const [keys, index] = await Promise.all([caches.open(PAGES_CACHE).then((c) => c.keys()), loadIndex()]);
  const paths = new Set(keys.map((r) => new URL(r.url).pathname).filter((p) => !p.endsWith(".txt")));
  return index
    .map((b) => {
      const pages: Saved["pages"] = [];
      if (paths.has(`/books/${b.slug}`)) pages.push({ href: `/books/${b.slug}`, label: "معرفی کتاب" });
      for (const c of b.chapters) {
        const href = `/books/${b.slug}/${c.file}`;
        if (paths.has(href)) pages.push({ href, label: `فصل ${fa(c.n)}: ${c.titleFa}` });
      }
      return { slug: b.slug, titleFa: b.titleFa, color: b.color, pages };
    })
    .filter((b) => b.pages.length);
}

export function OfflineLibrary() {
  const [books, setBooks] = useState<Saved[] | null>(null);

  useEffect(() => {
    let live = true;
    ("caches" in window ? savedPages() : Promise.resolve([]))
      .then((b) => live && setBooks(b))
      .catch(() => live && setBooks([]));
    return () => {
      live = false;
    };
  }, []);

  if (!books) return null;
  if (!books.length) {
    return <p className="leading-8 text-muted">هنوز صفحه‌ای ذخیره نشده. دفعه‌ی بعد که آنلاین بودی، در صفحه‌ی هر کتاب «ذخیره برای آفلاین» را بزن.</p>;
  }
  return (
    <div className="space-y-8">
      {books.map((b) => (
        <section key={b.slug}>
          <h2 className="mb-3 flex items-center gap-2 text-xl font-black">
            <span className="h-3 w-3 rounded-full" style={{ background: b.color }} />
            {b.titleFa}
          </h2>
          <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
            {b.pages.map((p) => (
              <li key={p.href}>
                <a href={p.href} className="block px-5 py-3 hover:bg-surface-2">
                  {p.label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
