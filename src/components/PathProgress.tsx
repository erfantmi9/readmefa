"use client";

import { fa } from "@/lib/fa";
import { useAllRead } from "./Progress";

/** How much of a reading path this reader has finished (from the read marks kept in the browser). */
export function PathProgress({ chapters }: { chapters: { slug: string; file: string }[] }) {
  const read = useAllRead();
  const done = chapters.filter((c) => read[c.slug]?.includes(c.file)).length;
  const pct = chapters.length ? Math.round((done / chapters.length) * 100) : 0;
  return (
    <div className="flex items-center gap-3 text-xs text-muted">
      <div
        className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2"
        dir="ltr"
        role="progressbar"
        aria-valuenow={done}
        aria-valuemin={0}
        aria-valuemax={chapters.length}
        aria-label="پیشرفت در این مسیر"
      >
        <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${pct}%` }} />
      </div>
      <span className="shrink-0">{done ? `${fa(done)} از ${fa(chapters.length)} فصل خوانده شده` : "هنوز شروع نکرده‌ای"}</span>
    </div>
  );
}
