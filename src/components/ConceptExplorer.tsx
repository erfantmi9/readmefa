"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { ConceptMap, MapBook, MapLink, MapTerm } from "@/lib/conceptMap";
import { fa } from "@/lib/fa";
import { ConceptMapView } from "./ConceptMapView";

/**
 * The /map page, from simple to exploratory: compare two books, follow the concepts that recur across
 * books in reading order, then (for the curious) the whole network. "Show on the map" in the first two
 * sections focuses the concept in the network below.
 */
export function ConceptExplorer({ map }: { map: ConceptMap }) {
  const [request, setRequest] = useState<{ key: string; n: number } | null>(null);
  const bookAt = useMemo(() => new Map(map.books.map((b) => [b.slug, b])), [map.books]);
  const order = useMemo(() => new Map(map.books.map((b, i) => [b.slug, i])), [map.books]);

  const showOnMap = (key: string) => {
    setRequest({ key, n: Date.now() });
    document.getElementById("network")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="space-y-16">
      <BookPair map={map} bookAt={bookAt} onShow={showOnMap} />
      <BridgeCards map={map} bookAt={bookAt} order={order} onShow={showOnMap} />
      <section id="network" className="scroll-mt-20">
        <SectionTitle n={3} title="نمای شبکه" text="همه‌ی مفهوم‌ها و کتاب‌ها روی یک نقشه، برای گشتن آزاد. روی یک کتاب بزن تا مفهوم‌هایش پررنگ شوند، یا روی یک مفهوم تا ببینی کجاها آمده." />
        <ConceptMapView map={map} request={request} />
      </section>
    </div>
  );
}

function SectionTitle({ n, title, text }: { n: number; title: string; text: string }) {
  return (
    <div className="mb-5 flex gap-4">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-soft font-black text-accent">{fa(n)}</span>
      <div>
        <h2 className="text-2xl font-black">{title}</h2>
        <p className="mt-1 max-w-3xl leading-7 text-muted">{text}</p>
      </div>
    </div>
  );
}

const href = (l: MapLink) => `/books/${l.book}/${l.f}${l.id ? `#${l.id}` : ""}`;
const where = (l: MapLink) => [l.label, l.h].filter(Boolean).join(" · ");

/* ---------------------------------------------------------------- 1. two books */

const PAIR_PREVIEW = 6;

function BookPair({ map, bookAt, onShow }: { map: ConceptMap; bookAt: Map<string, MapBook>; onShow: (key: string) => void }) {
  const shared = (a: string, b: string) => map.terms.filter((t) => t.links.some((l) => l.book === a) && t.links.some((l) => l.book === b));

  // start with the pair that has the most in common
  const [first, second] = useMemo(() => {
    let best: [string, string] = [map.books[0].slug, map.books[1].slug];
    let most = -1;
    for (const a of map.books)
      for (const b of map.books) {
        if (a.slug >= b.slug) continue;
        const n = map.terms.filter((t) => t.links.some((l) => l.book === a.slug) && t.links.some((l) => l.book === b.slug)).length;
        if (n > most) [most, best] = [n, [a.slug, b.slug]];
      }
    // keep the site's book order within the pair
    const idx = (s: string) => map.books.findIndex((b) => b.slug === s);
    return idx(best[0]) < idx(best[1]) ? best : [best[1], best[0]];
  }, [map]);
  const [a, setA] = useState(first);
  const [b, setB] = useState(second);
  const [more, setMore] = useState(false);

  const pickA = (s: string) => {
    setA(s);
    if (s === b) setB(map.books.find((x) => x.slug !== s)!.slug);
  };
  const terms = shared(a, b).sort((x, y) => y.links.length - x.links.length);
  const A = bookAt.get(a)!, B = bookAt.get(b)!;

  return (
    <section>
      <SectionTitle n={1} title="این دو کتاب چه چیزهای مشترکی دارند؟" text="دو کتاب انتخاب کن تا مفهوم‌هایی را ببینی که در هر دو آمده‌اند، با لینک به همان بخش در هر کتاب." />

      <div className="rounded-2xl border border-line bg-surface p-5">
        <div className="grid gap-4 md:grid-cols-2">
          <BookChips label="کتاب اول" books={map.books} value={a} onPick={pickA} />
          <BookChips
            label="کتاب دوم"
            books={map.books}
            value={b}
            onPick={setB}
            disabled={a}
            count={(s) => shared(a, s).length}
          />
        </div>

        <div className="mt-6 border-t border-line pt-5">
          <p className="mb-4 font-bold">
            {terms.length ? `${fa(terms.length)} مفهوم مشترک بین «${A.titleFa}» و «${B.titleFa}»` : `«${A.titleFa}» و «${B.titleFa}» مفهوم مشترکی ندارند.`}
          </p>
          <ul className="divide-y divide-line">
            {(more ? terms : terms.slice(0, PAIR_PREVIEW)).map((t) => {
              const la = t.links.find((l) => l.book === a)!, lb = t.links.find((l) => l.book === b)!;
              return (
                <li key={t.key} className="grid gap-3 py-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,1.3fr)_auto] md:items-center">
                  <div>
                    <div className="font-bold">{t.fa}</div>
                    {t.en !== t.fa && <div dir="ltr" className="text-right text-xs text-muted">{t.en}</div>}
                  </div>
                  <PairLink link={la} book={A} />
                  <PairLink link={lb} book={B} />
                  <button onClick={() => onShow(t.key)} className="justify-self-start text-xs font-bold text-muted hover:text-accent md:justify-self-end">
                    روی نقشه
                  </button>
                </li>
              );
            })}
          </ul>
          {terms.length > PAIR_PREVIEW && (
            <button onClick={() => setMore((v) => !v)} className="mt-3 text-sm font-bold text-accent hover:underline">
              {more ? "کمتر" : `${fa(terms.length - PAIR_PREVIEW)} مفهوم دیگر`}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

function BookChips({
  label, books, value, onPick, disabled, count,
}: {
  label: string;
  books: MapBook[];
  value: string;
  onPick: (s: string) => void;
  disabled?: string;
  count?: (s: string) => number;
}) {
  return (
    <div>
      <div className="mb-2 text-sm font-bold text-muted">{label}</div>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={label}>
        {books.map((x) => {
          const on = x.slug === value;
          const off = x.slug === disabled;
          return (
            <button
              key={x.slug}
              role="radio"
              aria-checked={on}
              disabled={off}
              onClick={() => onPick(x.slug)}
              className="flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition disabled:opacity-30"
              style={on ? { borderColor: x.color, background: `color-mix(in oklab, ${x.color} 14%, transparent)`, fontWeight: 700 } : { borderColor: "var(--line)" }}
            >
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: x.color }} />
              {x.titleFa}
              {count && !off && <span className="text-xs text-muted">({fa(count(x.slug))})</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function PairLink({ link, book }: { link: MapLink; book: MapBook }) {
  return (
    <Link href={href(link)} className="group flex items-start gap-2 rounded-xl border border-line px-3 py-2 text-sm hover:border-accent">
      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ background: book.color }} />
      <span className="min-w-0 flex-1 overflow-hidden">
        <span className="block text-xs text-muted">{link.kind === "intro" ? "معرفی شده در" : `${fa(link.n)} بار آمده، اولی در`}</span>
        <span className="block truncate group-hover:text-accent">{where(link) || book.titleFa} ←</span>
      </span>
    </Link>
  );
}

/* ---------------------------------------------------------------- 2. concepts across books */

const PREVIEW = 9;

function BridgeCards({
  map, bookAt, order, onShow,
}: {
  map: ConceptMap;
  bookAt: Map<string, MapBook>;
  order: Map<string, number>;
  onShow: (key: string) => void;
}) {
  const [all, setAll] = useState(false);
  const ranked = useMemo(() => {
    const score = (t: MapTerm) => t.links.filter((l) => l.kind === "intro").length * 2 + t.links.filter((l) => l.kind === "mention").length;
    return [...map.terms].sort((x, y) => score(y) - score(x) || y.links.length - x.links.length);
  }, [map.terms]);
  const shown = all ? ranked : ranked.slice(0, PREVIEW);

  return (
    <section>
      <SectionTitle
        n={2}
        title="مفهوم‌هایی که در چند کتاب تکرار می‌شوند"
        text="هر کارت یک مفهوم را از ساده به عمیق دنبال می‌کند: از کتابی که ساده‌تر معرفی‌اش کرده تا کتابی که در سیستم‌های واقعی به کارش می‌برد."
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {shown.map((t) => (
          <BridgeCard key={t.key} term={t} bookAt={bookAt} order={order} onShow={onShow} />
        ))}
      </div>
      {ranked.length > PREVIEW && (
        <button onClick={() => setAll((v) => !v)} className="mt-5 rounded-xl border border-line px-4 py-2 text-sm font-bold hover:border-accent hover:text-accent">
          {all ? "کمتر" : `همه‌ی ${fa(ranked.length)} مفهوم`}
        </button>
      )}
    </section>
  );
}

function BridgeCard({ term, bookAt, order, onShow }: { term: MapTerm; bookAt: Map<string, MapBook>; order: Map<string, number>; onShow: (key: string) => void }) {
  const byOrder = (x: MapLink, y: MapLink) => order.get(x.book)! - order.get(y.book)!;
  const steps = term.links.filter((l) => l.kind === "intro").sort(byOrder);
  const mentions = term.links.filter((l) => l.kind === "mention").sort(byOrder);
  const books = new Set(term.links.map((l) => l.book)).size;

  return (
    <article className="flex flex-col rounded-2xl border border-line bg-surface p-5">
      <header className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-black">{term.fa}</h3>
          {term.en !== term.fa && <div dir="ltr" className="text-right text-xs text-muted">{term.en}</div>}
        </div>
        <span className="shrink-0 rounded-full bg-accent-soft px-2.5 py-1 text-xs font-bold text-accent">در {fa(books)} کتاب</span>
      </header>

      <ol className="relative flex-1 space-y-3">
        {steps.map((l, i) => {
          const b = bookAt.get(l.book)!;
          return (
            <li key={l.book} className="relative flex gap-3">
              {i < steps.length - 1 && <span className="absolute right-[11px] top-7 bottom-[-14px] w-px bg-line" aria-hidden />}
              <span className="relative z-[1] flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-black text-white" style={{ background: b.color }}>
                {fa(i + 1)}
              </span>
              <Link href={href(l)} className="group min-w-0 flex-1">
                <span className="block text-sm font-bold group-hover:text-accent">{b.titleFa}</span>
                <span className="block text-xs text-muted">{where(l)} ←</span>
                {l.ctx && <span className="mt-1 line-clamp-2 block text-xs leading-6 text-muted/90">{l.ctx}</span>}
              </Link>
            </li>
          );
        })}
      </ol>

      <footer className="mt-4 border-t border-line pt-3 text-xs text-muted">
        {mentions.length > 0 && (
          <p className="mb-2 leading-6">
            کتاب‌های دیگری که به آن برمی‌گردند:{" "}
            {mentions.map((l, i) => (
              <span key={l.book}>
                {i > 0 && "، "}
                <Link href={href(l)} className="font-bold hover:text-accent">{bookAt.get(l.book)!.titleFa}</Link>
              </span>
            ))}
          </p>
        )}
        <button onClick={() => onShow(term.key)} className="font-bold hover:text-accent">روی نقشه ببین ←</button>
      </footer>
    </article>
  );
}
