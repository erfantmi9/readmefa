"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { fetchCards, useQueue, useReviewStore, enrolledFrom } from "./useReview";
import type { ReviewCard } from "@/lib/srs";
import { fa } from "@/lib/fa";
import { IconCards } from "@/components/Icons";

/** Header link to /review with today's count; the card index is only fetched once the reader has read something. */
export function ReviewBadge() {
  const snap = useReviewStore();
  const hasDeck = !!snap && enrolledFrom(snap.split("|")[0]).size > 0;
  const [cards, setCards] = useState<ReviewCard[] | null>(null);
  const active = usePathname() === "/review";

  useEffect(() => {
    if (!hasDeck) return;
    let live = true;
    fetchCards().then((c) => live && setCards(c));
    return () => {
      live = false;
    };
  }, [hasDeck]);

  const q = useQueue(hasDeck ? cards : null);
  const n = q ? q.due.length + q.fresh.length : 0;

  return (
    <Link
      href="/review"
      aria-label={n ? `مرور امروز: ${n} کارت` : "مرور امروز"}
      className={`relative grid h-9 w-9 place-items-center rounded-full border bg-surface transition hover:bg-surface-2 ${active ? "border-accent text-accent" : "border-line"}`}
      title="مرور امروز"
    >
      <IconCards className="h-4.5 w-4.5" />
      {n > 0 && (
        <span className="absolute -left-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[10px] font-bold text-white">
          {n > 99 ? "۹۹+" : fa(n)}
        </span>
      )}
    </Link>
  );
}
