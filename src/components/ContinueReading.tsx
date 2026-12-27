"use client";

import Link from "next/link";
import { motion } from "motion/react";
import type { IndexBook } from "@/lib/books";
import { fa } from "@/lib/fa";
import { isPartway, useAllRead, useLastVisits, type LastVisit } from "./Progress";
import { IconArrow } from "./Icons";

function ago(t: number) {
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 2) return "همین الان";
  if (m < 60) return `${fa(m)} دقیقه پیش`;
  const h = Math.round(m / 60);
  if (h < 24) return `${fa(h)} ساعت پیش`;
  return `${fa(Math.round(h / 24))} روز پیش`;
}

/** Where "continue" leads for one book: the same section, or the next chapter once this one is finished. */
function resolve(last: LastVisit, index: IndexBook[], read: Record<string, string[]>) {
  const book = index.find((b) => b.slug === last.slug);
  const ch = book?.chapters.find((c) => c.file === last.file);
  if (!book || !ch) return null;
  const done = last.p > 0.95 || (read[book.slug] ?? []).includes(ch.file);
  const next = done ? book.chapters.find((c) => c.n === ch.n + 1 && c.ready) : undefined;
  const target = next ?? ch;
  const section = !next && isPartway(last) && last.id ? last : null;
  return { last, book, next, target, section, href: `/books/${book.slug}/${target.file}${section ? `#${section.id}` : ""}` };
}

export function ContinueReading({ index }: { index: IndexBook[] }) {
  const visits = useLastVisits();
  const read = useAllRead();
  const [main, ...others] = visits.map((v) => resolve(v, index, read)).filter((r) => r !== null);
  if (!main) return null;
  const { last, book, next, target, section, href } = main;

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      <Link
        href={href}
        className="group relative flex items-center gap-5 overflow-hidden rounded-3xl border border-line bg-surface p-5 transition hover:shadow-xl sm:p-6"
        style={{ ["--accent" as string]: book.color }}
      >
        <div className="absolute inset-y-0 right-0 w-1.5 bg-accent" />
        <div className="relative grid h-16 w-16 shrink-0 place-items-center">
          <svg viewBox="0 0 40 40" className="absolute inset-0 -rotate-90">
            <circle cx="20" cy="20" r="17" fill="none" stroke="var(--line)" strokeWidth="3" />
            <circle cx="20" cy="20" r="17" fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" strokeDasharray={107} strokeDashoffset={107 * (1 - (next ? 0 : last.p))} />
          </svg>
          <span className="text-lg font-black text-accent">{fa(target.n)}</span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="mb-0.5 text-xs text-muted">
            {next ? "فصل قبلی را تمام کردی؛ نوبت فصل بعدی است" : `ادامه‌ی مطالعه · ${ago(last.t)} · ${fa(Math.round(last.p * 100))}٪ خوانده شده`}
          </div>
          <div className="truncate text-lg font-extrabold">{target.titleFa}</div>
          <div className="truncate text-sm text-muted">{book.titleFa}{section?.h && ` · ${section.h}`}</div>
        </div>
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent text-white transition group-hover:-translate-x-1">
          <IconArrow className="h-5 w-5" />
        </span>
      </Link>
      {others.length > 0 && (
        <ul className="mt-3 grid gap-2 sm:grid-cols-2" aria-label="کتاب‌های دیگری که در حال خواندنشان هستی">
          {others.slice(0, 2).map((o) => (
            <li key={o.book.slug} className="min-w-0">
              <Link href={o.href} className="block rounded-2xl border border-line bg-surface px-4 py-3 transition hover:border-accent/60" style={{ ["--accent" as string]: o.book.color }}>
                <div className="truncate text-xs text-muted">{o.book.titleFa}</div>
                <div className="truncate text-sm font-bold">فصل {fa(o.target.n)}: {o.target.titleFa}</div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </motion.div>
  );
}
