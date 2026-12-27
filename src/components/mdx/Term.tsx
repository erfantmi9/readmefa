"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { fa } from "@/lib/fa";

type Use = { s: string; f: string; id: string; fa: string; ctx: string; l: string };
type Entry = { en: string; fa: { text: string }[]; uses: Use[] };

// same grouping key as the glossary: "(RAG)"-style trailing abbreviations and case don't matter
const enKey = (s: string) => s.replace(/\s*\([A-Za-z][^)]*\)\s*$/, "").trim().toLowerCase().replace(/\s+/g, " ");

let glossary: Promise<Map<string, Entry>> | null = null;
const loadGlossary = () =>
  (glossary ??= fetch("/glossary.json")
    .then((r) => r.json() as Promise<Entry[]>)
    .then((all) => new Map(all.map((e) => [enKey(e.en), e])))
    .catch((e) => {
      glossary = null;
      throw e;
    }));

const hrefOf = (u: Use) => `/books/${u.s}${u.f === "overview" ? "" : `/${u.f}`}${u.id ? `#${u.id}` : ""}`;

/**
 * An introduced technical term. Hover (or focus / tap) opens a small card from the glossary:
 * other wordings, and where else in the library the term is introduced.
 */
export function Term({ en, children }: { en: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [entry, setEntry] = useState<Entry | null | undefined>(undefined);
  const [pos, setPos] = useState<{ top: number; left: number; up: boolean; w: number } | null>(null);
  const ref = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const pathname = usePathname();
  const tipId = useId();

  const place = () => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    const W = Math.min(340, window.innerWidth - 24);
    const up = r.bottom + 260 > window.innerHeight && r.top > 280;
    const left = Math.min(Math.max(12, r.left + r.width / 2 - W / 2), window.innerWidth - W - 12);
    setPos({ top: up ? r.top - 8 : r.bottom + 8, left, up, w: W });
  };
  const show = (delay = 220) => {
    clearTimeout(timer.current);
    loadGlossary().then((m) => setEntry(m.get(enKey(en)) ?? null), () => setEntry(null));
    timer.current = setTimeout(() => {
      place();
      setOpen(true);
    }, delay);
  };
  const hide = (delay = 160) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(false), delay);
  };

  // close on scroll, Esc, or a tap elsewhere
  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!ref.current?.contains(t) && !document.getElementById(tipId)?.contains(t)) close();
    };
    window.addEventListener("scroll", close, { passive: true });
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("scroll", close);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open, tipId]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const here = (u: Use) => pathname === hrefOf(u).split("#")[0];
  const elsewhere = entry?.uses.filter((u) => !here(u)) ?? [];
  const others = entry?.fa.slice(1).map((x) => x.text) ?? [];

  return (
    <span className="font-semibold">
      <span
        ref={ref}
        tabIndex={0}
        role="button"
        aria-describedby={open ? tipId : undefined}
        onPointerEnter={(e) => e.pointerType === "mouse" && show()}
        onPointerLeave={(e) => e.pointerType === "mouse" && hide()}
        onFocus={() => show(0)}
        onBlur={() => hide(200)}
        onClick={() => (open ? setOpen(false) : show(0))}
        className="cursor-help border-b border-dotted border-accent outline-none focus-visible:rounded focus-visible:ring-2 focus-visible:ring-accent/50"
      >
        {children}
      </span>
      <span className="mx-1 inline-block max-w-full font-mono text-[0.7em] font-normal text-muted" dir="ltr">
        ({en})
      </span>
      <AnimatePresence>
        {open && pos && (
          <motion.span
            id={tipId}
            role="tooltip"
            onPointerEnter={() => clearTimeout(timer.current)}
            onPointerLeave={() => hide()}
            initial={{ opacity: 0, y: pos.up ? 6 : -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: pos.up ? 4 : -4, scale: 0.98, transition: { duration: 0.12 } }}
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
            className="fixed z-50 block rounded-2xl border border-line bg-surface p-4 text-start text-sm font-normal leading-7 text-ink shadow-2xl"
            style={{ top: pos.top, left: pos.left, width: pos.w, translate: pos.up ? "0 -100%" : undefined, transformOrigin: pos.up ? "bottom" : "top" }}
          >
            <span className="mb-1 flex items-baseline justify-between gap-3">
              <span className="text-base font-extrabold">{entry?.fa[0]?.text ?? children}</span>
              <span className="font-mono text-xs text-muted" dir="ltr">{entry?.en ?? en}</span>
            </span>
            {others.length > 0 && <span className="mb-1 block text-xs text-muted">همچنین: {others.join("، ")}</span>}
            {entry === undefined ? (
              <span className="mt-2 block h-10 animate-pulse rounded-lg bg-surface-2" />
            ) : elsewhere.length ? (
              <>
                <span className="mt-2 block text-xs font-bold text-muted">{elsewhere.length === 1 ? "جای دیگری که معرفی شده" : `${fa(elsewhere.length)} جای دیگر که معرفی شده`}</span>
                <span className="mt-1 block space-y-1.5">
                  {elsewhere.slice(0, 3).map((u, i) => (
                    <Link key={i} href={hrefOf(u)} className="block rounded-lg px-2 py-1.5 -mx-2 hover:bg-surface-2">
                      <span className="block text-xs font-bold text-accent">{u.l} ←</span>
                      <span className="line-clamp-2 block text-[13px] leading-6 text-muted">{u.ctx}</span>
                    </Link>
                  ))}
                </span>
              </>
            ) : (
              <span className="mt-1 block text-xs text-muted">فقط در همین فصل معرفی شده.</span>
            )}
            <Link href={`/glossary?q=${encodeURIComponent(entry?.en ?? en)}`} className="group mt-3 block border-t border-line pt-2 text-xs font-bold">
              <span className="text-muted group-hover:text-accent">در واژه‌نامه ←</span>
            </Link>
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
