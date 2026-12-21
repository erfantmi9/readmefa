"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import type { ConceptMap, MapTerm } from "@/lib/conceptMap";
import { fa } from "@/lib/fa";
import { BOOK_R, TERM_FONT, bookLabelY, labelX, termRadius } from "@/lib/conceptMapGeometry";

type View = { x: number; y: number; k: number };
type Focus = { kind: "term"; key: string } | { kind: "book"; slug: string } | null;

const MIN_K = 0.6;
const MAX_K = 4;
const clampK = (k: number) => Math.min(MAX_K, Math.max(MIN_K, k));
const radius = (t: MapTerm) => termRadius(t.links.length);

/** How many of the most connected terms stay bold while nothing is selected, as places to start. */
const STARTERS = 8;

/**
 * `request` comes from the sections above the map ("show on the map"): each new value focuses that term
 * and centers it.
 */
export function ConceptMapView({ map, request }: { map: ConceptMap; request?: { key: string; n: number } | null }) {
  const { books, terms, width: W, height: H } = map;
  const bookAt = useMemo(() => new Map(books.map((b) => [b.slug, b])), [books]);
  const termAt = useMemo(() => new Map(terms.map((t) => [t.key, t])), [terms]);

  const [view, setView] = useState<View>({ x: 0, y: 0, k: 1 });
  const [focus, setFocus] = useState<Focus>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [showMentions, setShowMentions] = useState(true);
  const [query, setQuery] = useState("");
  // the first-visit hint stays until the reader picks something
  const [touched, setTouched] = useState(false);
  const starters = useMemo(
    () => new Set([...terms].sort((a, b) => b.links.length - a.links.length).slice(0, STARTERS).map((t) => t.key)),
    [terms],
  );
  const svgRef = useRef<SVGSVGElement>(null);

  // what is highlighted: the focused (or hovered) term with its books, or a book with its terms
  const lit = useMemo(() => {
    const key = hover ?? (focus?.kind === "term" ? focus.key : null);
    if (key) {
      const t = termAt.get(key);
      if (t) return { terms: new Set([key]), books: new Set(t.links.filter((l) => showMentions || l.kind === "intro").map((l) => l.book)) };
    }
    if (focus?.kind === "book") {
      const ts = terms.filter((t) => t.links.some((l) => l.book === focus.slug && (showMentions || l.kind === "intro")));
      return { terms: new Set(ts.map((t) => t.key)), books: new Set([focus.slug]) };
    }
    return null;
  }, [hover, focus, termAt, terms, showMentions]);

  // ---------- pan & zoom (viewBox units) ----------
  // client point -> viewBox point; the drawing is letterboxed when the box's shape differs from W×H ("meet")
  const toSvg = (clientX: number, clientY: number) => {
    const r = svgRef.current!.getBoundingClientRect();
    const s = Math.min(r.width / W, r.height / H);
    return { x: (clientX - r.left - (r.width - W * s) / 2) / s, y: (clientY - r.top - (r.height - H * s) / 2) / s };
  };
  const toSvgRef = useRef(toSvg);
  useEffect(() => {
    toSvgRef.current = toSvg;
  });

  // phones get a square map; start zoomed in on the middle so the labels are readable, and let them pan
  useEffect(() => {
    if (!matchMedia("(max-width: 639px)").matches) return;
    const id = requestAnimationFrame(() => setView({ k: 1.7, x: W / 2 - (W / 2) * 1.7, y: H / 2 - (H / 2) * 1.7 }));
    return () => cancelAnimationFrame(id);
  }, [W, H]);
  const zoomAt = (p: { x: number; y: number }, factor: number) =>
    setView((v) => {
      const k = clampK(v.k * factor);
      return { k, x: p.x - ((p.x - v.x) * k) / v.k, y: p.y - ((p.y - v.y) * k) / v.k };
    });

  // ctrl/⌘ + wheel (and trackpad pinch, which arrives as ctrl + wheel) zooms; a plain wheel keeps scrolling the page
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const p = toSvgRef.current(e.clientX, e.clientY);
      setView((v) => {
        const k = clampK(v.k * Math.exp(-e.deltaY * 0.004));
        return { k, x: p.x - ((p.x - v.x) * k) / v.k, y: p.y - ((p.y - v.y) * k) / v.k };
      });
    };
    svg.addEventListener("wheel", onWheel, { passive: false });
    return () => svg.removeEventListener("wheel", onWheel);
  }, [W, H]);

  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ moved: number; pinch?: number }>({ moved: 0 });

  const onPointerDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    // no pointer capture yet: capturing here would retarget the click to the svg and break node selection
    pointers.current.set(e.pointerId, toSvg(e.clientX, e.clientY));
    gesture.current = { moved: 0 };
  };
  const onPointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    const p = toSvg(e.clientX, e.clientY);
    pointers.current.set(e.pointerId, p);
    const pts = [...pointers.current.values()];
    if (pts.length === 2) {
      const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const g = gesture.current;
      if (g.pinch) zoomAt({ x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 }, d / g.pinch);
      g.pinch = d;
      g.moved += 10;
      return;
    }
    const dx = p.x - prev.x, dy = p.y - prev.y;
    gesture.current.moved += Math.abs(dx) + Math.abs(dy);
    if (gesture.current.moved > 4 && !e.currentTarget.hasPointerCapture(e.pointerId)) {
      try {
        e.currentTarget.setPointerCapture(e.pointerId); // keep panning when the pointer leaves the map
      } catch {
        // the pointer is already gone (or synthetic); panning still works while it stays over the map
      }
    }
    if (gesture.current.moved > 4) setView((v) => ({ ...v, x: v.x + dx, y: v.y + dy }));
  };
  const onPointerUp = (e: ReactPointerEvent<SVGSVGElement>) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) gesture.current.pinch = undefined;
  };
  // a click that ended a drag is not a selection
  const tap = (fn: () => void) => () => {
    if (gesture.current.moved <= 4) fn();
  };

  const centerOn = (x: number, y: number, k = 1.8) => setView({ k, x: W / 2 - x * k, y: H / 2 - y * k });

  // a new request from above: adjust state while rendering (React's pattern for reacting to a prop change)
  const [seenRequest, setSeenRequest] = useState(request?.n);
  if (request && request.n !== seenRequest) {
    setSeenRequest(request.n);
    const t = termAt.get(request.key);
    if (t) {
      setFocus({ kind: "term", key: t.key });
      setTouched(true);
      centerOn(t.x, t.y);
    }
  }

  const pickTerm = (key: string) => {
    setFocus({ kind: "term", key });
    setTouched(true);
    setQuery("");
    const t = termAt.get(key);
    if (t && view.k < 1.4) centerOn(t.x, t.y);
  };

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return terms.filter((t) => t.en.toLowerCase().includes(q) || t.fa.includes(q)).slice(0, 8);
  }, [query, terms]);

  const dim = (on: boolean, key: string) => (lit ? (on ? 1 : 0.12) : starters.has(key) ? 1 : 0.5);
  const focusedTerm = focus?.kind === "term" ? termAt.get(focus.key) : undefined;
  const focusedBook = focus?.kind === "book" ? bookAt.get(focus.slug) : undefined;

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      <div className="overflow-hidden rounded-2xl border border-line bg-surface">
        {/* toolbar */}
        <div className="relative z-10 flex flex-wrap items-start gap-2 border-b border-line p-3">
          <div className="relative w-56 max-w-full">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && matches[0] && pickTerm(matches[0].key)}
              placeholder="پیدا کردن مفهوم…"
              aria-label="پیدا کردن مفهوم"
              className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-accent"
            />
            {matches.length > 0 && (
              <ul className="absolute inset-x-0 top-full mt-1 overflow-hidden rounded-xl border border-line bg-surface shadow-lg">
                {matches.map((t) => (
                  <li key={t.key}>
                    <button onClick={() => pickTerm(t.key)} className="flex w-full items-baseline justify-between gap-2 px-3 py-2 text-right text-sm hover:bg-accent-soft">
                      <span>{t.fa}</span>
                      <span dir="ltr" className="truncate text-xs text-muted">{t.en}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-line bg-bg px-3 py-2 text-sm">
            <input type="checkbox" checked={showMentions} onChange={(e) => setShowMentions(e.target.checked)} className="accent-[var(--accent)]" />
            اشاره‌ها هم
          </label>
          <div className="mr-auto flex overflow-hidden rounded-xl border border-line bg-bg">
            <button onClick={() => zoomAt({ x: W / 2, y: H / 2 }, 1.3)} className="px-3 py-2 hover:bg-accent-soft" aria-label="بزرگ‌نمایی">+</button>
            <button onClick={() => zoomAt({ x: W / 2, y: H / 2 }, 1 / 1.3)} className="border-x border-line px-3 py-2 hover:bg-accent-soft" aria-label="کوچک‌نمایی">−</button>
            <button onClick={() => { setView({ x: 0, y: 0, k: 1 }); setFocus(null); }} className="px-3 py-2 text-sm hover:bg-accent-soft">همه</button>
          </div>
        </div>

        <div className="relative">
        {!touched && (
          <div className="pointer-events-none absolute inset-x-0 top-3 z-10 flex justify-center px-3">
            <span className="rounded-full border border-line bg-bg/95 px-4 py-2 text-center text-sm shadow-sm">
              👆 روی یک <b>کتاب</b> (دایره‌ی بزرگ) یا یک <b>مفهوم</b> بزن
            </span>
          </div>
        )}
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="block aspect-square max-h-[78vh] w-full sm:aspect-[4/3] cursor-grab touch-none select-none active:cursor-grabbing"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onClick={tap(() => setFocus(null))}
          role="img"
          aria-label="نقشه‌ی مفهوم‌های مشترک بین کتاب‌ها"
        >
          <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
            {/* edges */}
            {terms.map((t) =>
              t.links.map((l) => {
                if (l.kind === "mention" && !showMentions) return null;
                const b = bookAt.get(l.book)!;
                const on = !!lit && lit.terms.has(t.key) && lit.books.has(l.book);
                return (
                  <line
                    key={t.key + l.book}
                    x1={t.x} y1={t.y} x2={b.x} y2={b.y}
                    stroke={b.color}
                    strokeWidth={(on ? 2.2 : 1) / Math.sqrt(view.k)}
                    strokeDasharray={l.kind === "mention" ? "4 4" : undefined}
                    opacity={lit ? (on ? 0.9 : 0.04) : l.kind === "intro" ? 0.22 : 0.1}
                  />
                );
              }),
            )}

            {/* books */}
            {books.map((b) => {
              const on = !lit || lit.books.has(b.slug);
              return (
                <g
                  key={b.slug}
                  opacity={on ? 1 : 0.35}
                  className="cursor-pointer"
                  onClick={(e) => { e.stopPropagation(); tap(() => { setTouched(true); setFocus(focus?.kind === "book" && focus.slug === b.slug ? null : { kind: "book", slug: b.slug }); })(); }}
                >
                  <circle cx={b.x} cy={b.y} r={BOOK_R} fill={b.color} stroke="var(--surface)" strokeWidth={4} />
                  <text x={b.x} y={b.y + 5} textAnchor="middle" fontSize={15} fontWeight={800} fill="#fff">{fa(b.terms)}</text>
                  <text x={b.x} y={bookLabelY(b.y, H)} textAnchor="middle" fontSize={16} fontWeight={800} fill="var(--ink)" stroke="var(--surface)" strokeWidth={5} paintOrder="stroke">
                    {b.titleFa}
                  </text>
                </g>
              );
            })}

            {/* terms */}
            {terms.map((t) => {
              const intros = t.links.filter((l) => l.kind === "intro");
              const bridge = new Set(intros.map((l) => l.book)).size >= 2;
              const on = !lit || lit.terms.has(t.key);
              const r = radius(t);
              const selected = focus?.kind === "term" && focus.key === t.key;
              return (
                <g
                  key={t.key}
                  opacity={dim(on, t.key)}
                  className="cursor-pointer"
                  onPointerEnter={(e) => e.pointerType === "mouse" && setHover(t.key)}
                  onPointerLeave={() => setHover(null)}
                  onClick={(e) => { e.stopPropagation(); tap(() => { setTouched(true); setFocus(selected ? null : { kind: "term", key: t.key }); })(); }}
                >
                  <circle
                    cx={t.x} cy={t.y} r={r}
                    fill={bridge ? "var(--ink)" : bookAt.get(intros[0].book)!.color}
                    stroke={selected ? "var(--accent)" : "var(--surface)"}
                    strokeWidth={selected ? 3 : 1.5}
                  />
                  <text
                    x={labelX(t.x, t.links.length)} y={t.y + 4}
                    direction="rtl"
                    fontSize={on && lit ? TERM_FONT + 2 : TERM_FONT}
                    fontWeight={(on && lit) || (!lit && starters.has(t.key)) || bridge ? 700 : 400}
                    fill="var(--ink)"
                    stroke="var(--surface)" strokeWidth={4} paintOrder="stroke"
                  >
                    {t.fa}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
        </div>
        <p className="border-t border-line px-3 py-2 text-xs text-muted">بکش برای جابه‌جایی · Ctrl + چرخ ماوس یا دو انگشت برای زوم</p>
      </div>

      {/* side panel */}
      <aside className="rounded-2xl border border-line bg-surface p-5 lg:max-h-[78vh] lg:overflow-y-auto">
        {focusedTerm ? (
          <TermPanel term={focusedTerm} bookAt={bookAt} />
        ) : focusedBook ? (
          <div>
            <div className="mb-1 flex items-center gap-2">
              <span className="h-3 w-3 rounded-full" style={{ background: focusedBook.color }} />
              <h2 className="font-extrabold">{focusedBook.titleFa}</h2>
            </div>
            <p className="mb-4 text-sm text-muted">{fa(focusedBook.terms)} مفهوم مشترک با کتاب‌های دیگر</p>
            <ul className="flex flex-wrap gap-2">
              {terms
                .filter((t) => t.links.some((l) => l.book === focusedBook.slug))
                .sort((a, b) => b.links.length - a.links.length)
                .map((t) => (
                  <li key={t.key}>
                    <button onClick={() => pickTerm(t.key)} className="rounded-full border border-line px-3 py-1 text-sm hover:border-accent hover:text-accent">
                      {t.fa}
                    </button>
                  </li>
                ))}
            </ul>
          </div>
        ) : (
          <Legend starters={terms.filter((t) => starters.has(t.key))} onPick={pickTerm} />
        )}
      </aside>
    </div>
  );
}

function TermPanel({ term, bookAt }: { term: MapTerm; bookAt: Map<string, ConceptMap["books"][number]> }) {
  const intros = term.links.filter((l) => l.kind === "intro");
  const mentions = term.links.filter((l) => l.kind === "mention");
  const href = (l: MapTerm["links"][number]) => `/books/${l.book}/${l.f}${l.id ? `#${l.id}` : ""}`;
  return (
    <div>
      <h2 className="text-xl font-black">{term.fa}</h2>
      <div dir="ltr" className="mb-4 text-right text-sm text-muted">{term.en}</div>

      <h3 className="mb-2 text-sm font-bold text-muted">معرفی شده در</h3>
      <ul className="mb-5 space-y-2">
        {intros.map((l) => (
          <li key={l.book}>
            <Link href={href(l)} className="group block rounded-xl border border-line p-3 hover:border-accent">
              <span className="flex items-center gap-2 font-bold">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: bookAt.get(l.book)!.color }} />
                {bookAt.get(l.book)!.titleFa}
              </span>
              <span className="mt-1 block text-sm text-muted group-hover:text-accent">
                {l.label}{l.h ? ` · ${l.h}` : ""} ←
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {mentions.length > 0 && (
        <>
          <h3 className="mb-2 text-sm font-bold text-muted">کتاب‌های دیگر که به آن برمی‌گردند</h3>
          <ul className="mb-5 space-y-2">
            {mentions.map((l) => (
              <li key={l.book}>
                <Link href={href(l)} className="group block rounded-xl border border-dashed border-line p-3 hover:border-accent">
                  <span className="flex items-center gap-2 font-bold">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: bookAt.get(l.book)!.color }} />
                    {bookAt.get(l.book)!.titleFa}
                  </span>
                  <span className="mt-1 block text-sm text-muted group-hover:text-accent">
                    {fa(l.n)} بار · اولی در {l.label}{l.h ? ` · ${l.h}` : ""} ←
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      <Link href={`/glossary?q=${encodeURIComponent(term.en)}`} className="text-sm font-bold text-accent hover:underline">
        در واژه‌نامه ←
      </Link>
    </div>
  );
}

function Legend({ starters, onPick }: { starters: MapTerm[]; onPick: (key: string) => void }) {
  return (
    <div className="space-y-4 text-sm leading-7">
      <div>
        <h2 className="font-extrabold">از اینجا شروع کن</h2>
        <p className="text-muted">این مفهوم‌ها در بیشترین کتاب‌ها آمده‌اند:</p>
      </div>
      <ul className="flex flex-wrap gap-2">
        {starters.map((t) => (
          <li key={t.key}>
            <button onClick={() => onPick(t.key)} className="rounded-full border border-line px-3 py-1 hover:border-accent hover:text-accent">
              {t.fa}
            </button>
          </li>
        ))}
      </ul>
      <details className="rounded-xl border border-line p-3">
        <summary className="cursor-pointer font-bold">این نشانه‌ها یعنی چه؟</summary>
        <ul className="mt-3 space-y-2 text-muted">
          <li>دایره‌ی بزرگ یک کتاب است؛ عددش تعداد مفهوم‌هایی است که با کتاب‌های دیگر شریک است.</li>
          <li className="flex items-center gap-3">
            <svg width="32" height="10" className="shrink-0" aria-hidden><line x1="0" y1="5" x2="32" y2="5" stroke="var(--ink)" strokeWidth="2" opacity="0.6" /></svg>
            خط پر: کتاب این مفهوم را معرفی کرده
          </li>
          <li className="flex items-center gap-3">
            <svg width="32" height="10" className="shrink-0" aria-hidden><line x1="0" y1="5" x2="32" y2="5" stroke="var(--ink)" strokeWidth="2" strokeDasharray="4 4" opacity="0.6" /></svg>
            خط‌چین: کتاب فقط به آن اشاره کرده
          </li>
          <li className="flex items-center gap-3">
            <svg width="32" height="14" className="shrink-0" aria-hidden><circle cx="16" cy="7" r="6" fill="#0284c7" /></svg>
            نقطه‌ی رنگی: هم‌رنگ کتابی که معرفی‌اش کرده
          </li>
          <li className="flex items-center gap-3">
            <svg width="32" height="14" className="shrink-0" aria-hidden><circle cx="16" cy="7" r="6" fill="var(--ink)" /></svg>
            نقطه‌ی بی‌رنگ: در چند کتاب جداگانه معرفی شده
          </li>
          <li>نقطه‌ی بزرگ‌تر یعنی مفهوم در کتاب‌های بیشتری آمده.</li>
        </ul>
      </details>
    </div>
  );
}
