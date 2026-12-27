"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useScroll, useSpring, useTransform, useMotionValueEvent } from "motion/react";
import { fa } from "@/lib/fa";
import { IconCheck } from "./Icons";

/* ---------- tiny localStorage store ---------- */
const KEY = "ketab:read";
const POS = "ketab:pos"; // "slug/file" -> Position
const LAST = "ketab:last"; // older single-position format, only read
const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}
export const emit = () => listeners.forEach((l) => l());

export function useStored(key: string, fallback: string) {
  return useSyncExternalStore(subscribe, () => localStorage.getItem(key) ?? fallback, () => fallback);
}

function readAll(): Record<string, string[]> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}");
  } catch {
    return {};
  }
}

export function useReadChapters(slug: string): string[] {
  const raw = useStored(KEY, "{}");
  try {
    return (JSON.parse(raw) as Record<string, string[]>)[slug] ?? [];
  } catch {
    return [];
  }
}

/** Every read chapter, by book: for views that span several books (reading paths). */
export function useAllRead(): Record<string, string[]> {
  const raw = useStored(KEY, "{}");
  try {
    return JSON.parse(raw) as Record<string, string[]>;
  } catch {
    return {};
  }
}

export function setRead(slug: string, file: string, read: boolean) {
  const all = readAll();
  const set = new Set(all[slug] ?? []);
  if (read) set.add(file);
  else set.delete(file);
  all[slug] = [...set];
  localStorage.setItem(KEY, JSON.stringify(all));
  emit();
  window.dispatchEvent(new Event("ketab:change")); // the review store listens for this
}

/** Where the reader is in one chapter: scroll fraction, and the heading they were under (id to jump to, h to show). */
export type Position = { p: number; t: number; id?: string; h?: string };
export type LastVisit = Position & { slug: string; file: string };

function parsePositions(raw: string): Record<string, Position> {
  try {
    return JSON.parse(raw) as Record<string, Position>;
  } catch {
    return {};
  }
}

function savePosition(slug: string, file: string, pos: Position) {
  const all = parsePositions(localStorage.getItem(POS) ?? "{}");
  all[`${slug}/${file}`] = pos;
  localStorage.setItem(POS, JSON.stringify(all));
  emit();
}

/** Far enough in to be worth resuming, and not finished. */
export const isPartway = (pos?: Position): pos is Position => !!pos && pos.p > 0.03 && pos.p <= 0.95;

export function usePositions(): Record<string, Position> {
  return parsePositions(useStored(POS, "{}"));
}

/** The latest visit of each book, newest first. */
export function useLastVisits(): LastVisit[] {
  const positions = usePositions();
  const legacy = useStored(LAST, "");
  const visits = Object.entries(positions).map(([key, pos]) => {
    const [slug, file] = key.split("/");
    return { ...pos, slug, file };
  });
  // written before positions were kept per chapter (also found in old backups)
  if (legacy) {
    try {
      const old = JSON.parse(legacy) as LastVisit;
      if (old && !positions[`${old.slug}/${old.file}`]) visits.push(old);
    } catch {}
  }
  visits.sort((a, b) => b.t - a.t);
  return visits.filter((v, i) => visits.findIndex((x) => x.slug === v.slug) === i);
}

/** The last heading above the reading line. */
function currentHeading() {
  let found: HTMLElement | undefined;
  for (const el of document.querySelectorAll<HTMLElement>(".prose-fa h2[id], .prose-fa h3[id]")) {
    if (el.getBoundingClientRect().top > 140) break;
    found = el;
  }
  return found && { id: found.id, h: found.textContent ?? "" };
}

function hashId() {
  try {
    return decodeURIComponent(location.hash.slice(1));
  } catch {
    return "";
  }
}

const HEADING_TOP = 80; // the headings' scroll-margin-top: clears the sticky header

/**
 * Lazy charts and diagrams above a heading grow after we land on it and push it down the page.
 * Keep it in place while the page settles, until the reader does anything. Returns a stop function.
 */
function holdHeading(el: HTMLElement) {
  const inputs = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
  const observer = new ResizeObserver(() => {
    const off = el.getBoundingClientRect().top - HEADING_TOP;
    if (Math.abs(off) > 1) window.scrollBy({ top: off, behavior: "instant" });
  });
  const stop = () => {
    clearTimeout(timer);
    observer.disconnect();
    inputs.forEach((e) => window.removeEventListener(e, stop));
  };
  const timer = setTimeout(stop, 5000);
  inputs.forEach((e) => window.addEventListener(e, stop, { passive: true }));
  observer.observe(document.body);
  return stop;
}

/** True once, on the page the site was opened at, unless the browser is restoring a scroll position (reload, back). */
let opened = false;
function isFreshOpen() {
  const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  const fresh = !opened && nav?.type === "navigate" && new URL(nav.name).pathname === location.pathname;
  opened = true;
  return fresh;
}

/* ---------- segmented progress: one tick per chapter ---------- */
export function ChapterTicks({ slug, files, color, className = "" }: { slug: string; files: string[]; color: string; className?: string }) {
  const read = useReadChapters(slug);
  const count = files.filter((f) => read.includes(f)).length;
  return (
    <div className={className}>
      <div className="flex gap-[3px]" dir="rtl">
        {files.map((f) => (
          <span
            key={f}
            className="h-1.5 flex-1 rounded-full transition-colors duration-500"
            style={{ background: read.includes(f) ? color : "var(--line)" }}
          />
        ))}
      </div>
      <div className="mt-2 text-xs text-muted">
        {count ? `${fa(count)} از ${fa(files.length)} فصل خوانده شده` : `${fa(files.length)} فصل · هنوز شروع نکرده‌ای`}
      </div>
    </div>
  );
}

/** Kept for older imports. */
export function LibraryProgress({ slug, total, color }: { slug: string; total: number; color: string }) {
  const read = useReadChapters(slug).filter((f) => f !== "overview").length;
  if (!read) return null;
  return (
    <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-surface-2" dir="ltr">
      <div className="h-full rounded-full" style={{ width: `${(read / total) * 100}%`, background: color }} />
    </div>
  );
}

export function ReadDot({ slug, file }: { slug: string; file: string }) {
  const read = useReadChapters(slug).includes(file);
  return read ? (
    <span title="خوانده شده" className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-emerald-500 text-white">
      <IconCheck className="h-3 w-3" strokeWidth={3} />
    </span>
  ) : null;
}

/* ---------- reading progress: top bar + floating "time left" pill; remembers position ---------- */
export function ScrollProgress({ slug, file, minutes }: { slug?: string; file?: string; minutes?: number }) {
  // the bar and ring follow a spring on the scroll position (no React render per scroll event);
  // React state only changes when the whole-percent value does, for the pill text
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, { stiffness: 220, damping: 32, restDelta: 0.001 });
  const [pct, setPct] = useState(0);
  const saved = useRef(0);
  // the earlier position, offered on return; it isn't overwritten until the reader takes it, dismisses it or reads past it
  const held = useRef<Position | null>(null);
  const [offer, setOffer] = useState<Position | null>(null);
  const R = 9;
  const C = 2 * Math.PI * R;
  const dash = useTransform(smooth, (v) => C * (1 - v));

  useEffect(() => {
    if (!slug || !file) return;
    const before = parsePositions(localStorage.getItem(POS) ?? "{}")[`${slug}/${file}`];
    savePosition(slug, file, { ...(before ?? { p: 0 }), t: Date.now() });
    saved.current = before?.p ?? 0;
    const hash = hashId();
    const alreadyThere = hash !== "" && hash === before?.id && document.getElementById(hash) !== null;
    if (!isPartway(before) || alreadyThere) return;
    held.current = before;
    const frame = requestAnimationFrame(() => setOffer(held.current));
    return () => cancelAnimationFrame(frame);
  }, [slug, file]);

  // arriving on a link to a section; skipped when the browser restored some other scroll position.
  // On a fresh open the browser is still smooth-scrolling towards the heading, so it may be far below.
  const stopHolding = useRef<(() => void) | null>(null);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const fresh = isFreshOpen();
      const el = document.getElementById(hashId());
      const off = el ? el.getBoundingClientRect().top - HEADING_TOP : 0;
      if (el && off > -40 && (fresh || off < 40)) stopHolding.current = holdHeading(el);
    });
    return () => {
      cancelAnimationFrame(frame);
      stopHolding.current?.();
    };
  }, []);

  const release = () => {
    held.current = null;
    setOffer(null);
  };

  const resume = () => {
    if (!offer) return;
    const el = offer.id ? document.getElementById(offer.id) : null;
    const top = el
      ? el.getBoundingClientRect().top + window.scrollY - HEADING_TOP
      : offer.p * (document.documentElement.scrollHeight - window.innerHeight);
    release();
    // instant: a smooth scroll would load every lazy diagram on the way and shift the target
    window.scrollTo({ top, behavior: "instant" });
    stopHolding.current?.();
    stopHolding.current = el && holdHeading(el);
  };

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setPct(Math.round(v * 100));
    if (held.current) {
      if (v < held.current.p - 0.02) return;
      release();
    }
    if (slug && file && Math.abs(v - saved.current) > 0.02) {
      saved.current = v;
      savePosition(slug, file, { p: v, t: Date.now(), ...currentHeading() });
    }
  });

  const left = minutes ? Math.max(1, Math.ceil(minutes * (1 - pct / 100))) : 0;

  return (
    <>
      <div className="fixed inset-x-0 top-16 z-30 h-[3px]" dir="ltr">
        <motion.div className="h-full origin-right bg-accent" style={{ scaleX: smooth }} />
      </div>
      <AnimatePresence>
        {offer && (
          <motion.div
            key="resume"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed inset-x-0 bottom-5 z-40 mx-auto flex w-fit max-w-[calc(100vw-9rem)] items-center rounded-full border border-line bg-surface/95 text-sm shadow-xl backdrop-blur-md sm:max-w-md"
          >
            <button type="button" onClick={resume} className="min-w-0 rounded-full py-2.5 pr-5 pl-2 text-start hover:text-accent">
              <span className="block font-bold">برو به جایی که بودی</span>
              <span className="block truncate text-xs text-muted">{offer.h || `${fa(Math.round(offer.p * 100))}٪ فصل`}</span>
            </button>
            <button type="button" onClick={release} aria-label="بستن پیشنهاد ادامه" className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-muted hover:text-ink">
              ✕
            </button>
          </motion.div>
        )}
        {!offer && minutes && pct > 4 && pct < 97 && (
          <motion.div
            key="progress"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-5 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2.5 rounded-full border border-line bg-surface/90 py-1.5 pr-2 pl-4 text-sm shadow-xl backdrop-blur-md"
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6 -rotate-90">
              <circle cx="12" cy="12" r={R} fill="none" stroke="var(--line)" strokeWidth="3" />
              <motion.circle cx="12" cy="12" r={R} fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" strokeDasharray={C} style={{ strokeDashoffset: dash }} />
            </svg>
            <span className="tabular-nums">
              {fa(pct)}٪ <span className="text-muted">· حدود {fa(left)} دقیقه مانده</span>
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ---------- end-of-chapter ceremony ---------- */
const BURST = Array.from({ length: 18 }, (_, i) => {
  const a = (i / 18) * Math.PI * 2;
  return { x: Math.cos(a) * (70 + (i % 3) * 25), y: Math.sin(a) * (70 + (i % 3) * 25), r: (i * 47) % 360 };
});

export function MarkRead({ slug, file, n, total }: { slug: string; file: string; n?: number; total?: number }) {
  const read = useReadChapters(slug).includes(file);
  const [burst, setBurst] = useState(0);
  return (
    <div className="relative overflow-hidden rounded-3xl border border-line bg-surface px-6 py-10 text-center">
      <div className="pointer-events-none absolute inset-0 opacity-60" style={{ background: "radial-gradient(60% 80% at 50% 100%, var(--accent-soft), transparent)" }} />
      <div className="relative">
        <div className="mb-1 text-sm text-muted">{n && total ? `پایان فصل ${fa(n)} از ${fa(total)}` : "پایان فصل"}</div>
        <div className="mb-6 text-2xl font-black">{read ? "این فصل را تمام کرده‌ای" : "تمامش کردی؟"}</div>
        <div className="relative inline-block">
          <AnimatePresence>
            {burst > 0 &&
              BURST.map((b, i) => (
                <motion.span
                  key={`${burst}-${i}`}
                  initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                  animate={{ x: b.x, y: b.y, opacity: 0, scale: 0.4, rotate: b.r }}
                  transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
                  className="pointer-events-none absolute left-1/2 top-1/2 h-2.5 w-1.5 rounded-sm"
                  style={{ background: i % 3 ? "var(--accent)" : "#10b981" }}
                />
              ))}
          </AnimatePresence>
          <motion.button
            whileTap={{ scale: 0.94 }}
            onClick={() => {
              setRead(slug, file, !read);
              if (!read) setBurst((b) => b + 1);
            }}
            className={`relative flex items-center gap-2 rounded-full px-7 py-3.5 font-bold transition ${
              read ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/30" : "bg-ink text-bg hover:opacity-90"
            }`}
          >
            <IconCheck className="h-5 w-5" strokeWidth={2.6} />
            {read ? "خوانده شد" : "علامت بزن: خواندم"}
          </motion.button>
        </div>
        {read && (
          <div className="mt-4 space-y-1 text-sm">
            <Link href="/review" className="font-bold text-accent hover:underline">فلش‌کارت‌های این فصل به «مرور امروز» اضافه شد ←</Link>
            <div className="text-xs text-muted">برای برداشتن علامت دوباره بزن</div>
          </div>
        )}
      </div>
    </div>
  );
}
