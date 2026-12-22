"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useScroll, useSpring, useTransform, useMotionValueEvent } from "motion/react";
import { fa } from "@/lib/fa";
import { IconCheck } from "./Icons";

/* ---------- tiny localStorage store ---------- */
const KEY = "ketab:read";
const LAST = "ketab:last";
const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}
const emit = () => listeners.forEach((l) => l());

function useStored(key: string, fallback: string) {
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

export type LastVisit = { slug: string; file: string; p: number; t: number };
export function useLastVisit(): LastVisit | null {
  const raw = useStored(LAST, "");
  if (!raw) return null;
  try {
    return JSON.parse(raw) as LastVisit;
  } catch {
    return null;
  }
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
  const R = 9;
  const C = 2 * Math.PI * R;
  const dash = useTransform(smooth, (v) => C * (1 - v));

  useEffect(() => {
    if (slug && file) localStorage.setItem(LAST, JSON.stringify({ slug, file, p: 0, t: Date.now() } satisfies LastVisit));
  }, [slug, file]);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setPct(Math.round(v * 100));
    if (slug && file && Math.abs(v - saved.current) > 0.02) {
      saved.current = v;
      localStorage.setItem(LAST, JSON.stringify({ slug, file, p: v, t: Date.now() } satisfies LastVisit));
      emit();
    }
  });

  const left = minutes ? Math.max(1, Math.ceil(minutes * (1 - pct / 100))) : 0;

  return (
    <>
      <div className="fixed inset-x-0 top-16 z-30 h-[3px]" dir="ltr">
        <motion.div className="h-full origin-right bg-accent" style={{ scaleX: smooth }} />
      </div>
      <AnimatePresence>
        {minutes && pct > 4 && pct < 97 && (
          <motion.div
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
