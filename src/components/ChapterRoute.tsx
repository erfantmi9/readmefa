"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { fa } from "@/lib/fa";
import { isPartway, usePositions, useReadChapters } from "./Progress";
import { IconArrow, IconCheck, IconClock } from "./Icons";

type Ch = { n: number; file: string; titleFa: string; title: string; summary: string; minutes: number; ready: boolean };
type Part = { titleFa: string; chapters: Ch[] };

function useNext(slug: string, chapters: Ch[]) {
  const read = useReadChapters(slug);
  const next = chapters.find((c) => c.ready && !read.includes(c.file));
  return { read, next, started: chapters.some((c) => read.includes(c.file)) };
}

export function BookCTA({ slug, chapters }: { slug: string; chapters: Ch[] }) {
  const { next, started } = useNext(slug, chapters);
  const target = next ?? chapters[0];
  const pos = usePositions()[`${slug}/${target.file}`];
  const hash = next && isPartway(pos) && pos.id ? `#${pos.id}` : "";
  return (
    <Link
      href={`/books/${slug}/${target.file}${hash}`}
      className="group inline-flex items-center gap-3 rounded-full bg-accent py-2 pr-6 pl-2 font-bold text-white shadow-xl shadow-accent/25 transition hover:shadow-accent/40"
    >
      <span>{!started && !hash ? "شروع از فصل ۱" : next ? `ادامه از فصل ${fa(next.n)}` : "دوباره از اول"}</span>
      <span className="grid h-10 w-10 place-items-center rounded-full bg-white/20 transition group-hover:-translate-x-1">
        <IconArrow className="h-5 w-5" />
      </span>
    </Link>
  );
}

export function ChapterRoute({ slug, parts }: { slug: string; parts: Part[] }) {
  const all = parts.flatMap((p) => p.chapters);
  const { read, next } = useNext(slug, all);

  return (
    <div>
      {parts.map((part, pi) => (
        <div key={part.titleFa} className="relative">
          {/* part header: an interchange station */}
          <div className="relative flex items-center gap-5 pb-6">
            {pi > 0 && <div className="absolute right-[23px] -top-0 h-6 w-[3px] -translate-y-full bg-line" />}
            <div className="relative z-10 grid h-12 w-12 shrink-0 place-items-center rounded-xl border-[3px] border-ink bg-bg text-sm font-black">
              {fa(pi + 1)}
            </div>
            <div className="text-xl font-black">{part.titleFa}</div>
          </div>
          {part.chapters.map((c, ci) => {
            const isRead = read.includes(c.file);
            const isNext = next?.file === c.file;
            const last = pi === parts.length - 1 && ci === part.chapters.length - 1;
            return (
              <motion.div
                key={c.file}
                initial={{ opacity: 0, x: 24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.45, delay: Math.min(ci, 4) * 0.05 }}
                className="relative flex gap-5 pb-5"
              >
                {/* track: segment above (into this station) and below */}
                <div className="absolute right-[23px] -top-6 h-6 w-[3px]" style={{ background: isRead ? "var(--accent)" : "var(--line)" }} />
                {!last && <div className="absolute right-[23px] top-6 bottom-0 w-[3px]" style={{ background: isRead ? "var(--accent)" : "var(--line)" }} />}

                <div className="relative z-10 grid h-12 w-12 shrink-0 place-items-center">
                  {isNext && <span className="station-ping absolute inset-1 rounded-full bg-accent" />}
                  <span
                    className={`relative grid h-10 w-10 place-items-center rounded-full border-[3px] text-sm font-black transition ${
                      isRead ? "border-accent bg-accent text-white" : isNext ? "border-accent bg-bg text-accent" : "border-line bg-bg text-muted"
                    }`}
                  >
                    {isRead ? <IconCheck className="h-5 w-5" strokeWidth={3} /> : fa(c.n)}
                  </span>
                </div>

                <Link
                  href={`/books/${slug}/${c.file}`}
                  className={`group min-w-0 flex-1 rounded-2xl border p-5 transition ${
                    c.ready ? "hover:-translate-x-1 hover:shadow-lg" : "pointer-events-none opacity-45"
                  } ${isNext ? "border-accent/50 bg-accent-soft" : "border-line bg-surface"}`}
                >
                  {isNext && <div className="mb-2 text-xs font-bold text-accent">از اینجا ادامه بده</div>}
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="text-lg font-extrabold leading-8 transition group-hover:text-accent">{c.titleFa}</div>
                      <div className="truncate text-xs text-muted" dir="ltr" style={{ textAlign: "right" }}>
                        {c.title}
                      </div>
                    </div>
                    <span className="flex shrink-0 items-center gap-1 rounded-full bg-surface-2 px-2.5 py-1 text-xs text-muted">
                      <IconClock className="h-3.5 w-3.5" />
                      {c.ready ? `${fa(c.minutes)} دقیقه` : "به‌زودی"}
                    </span>
                  </div>
                  <p className="mt-2 text-[0.95rem] leading-8 text-muted">{c.summary}</p>
                </Link>
              </motion.div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
