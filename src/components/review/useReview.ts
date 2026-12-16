"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { buildQueue, loadStates, subscribeSrs, SRS_KEY, today, type ReviewCard } from "@/lib/srs";

let cache: Promise<ReviewCard[]> | null = null;
/** The static card index, fetched once per page load. */
export function fetchCards() {
  cache ??= fetch("/review-cards.json").then((r) => (r.ok ? r.json() : [])).catch(() => []);
  return cache;
}

export function useCards() {
  const [cards, setCards] = useState<ReviewCard[] | null>(null);
  useEffect(() => {
    let live = true;
    fetchCards().then((c) => live && setCards(c));
    return () => {
      live = false;
    };
  }, []);
  return cards;
}

/** Raw snapshot of everything the queue depends on; a string so useSyncExternalStore can compare it cheaply. */
const snapshot = () => `${localStorage.getItem("ketab:read") ?? ""}|${localStorage.getItem(SRS_KEY) ?? ""}|${localStorage.getItem("ketab:srs:new") ?? ""}|${today()}`;

export function useReviewStore() {
  return useSyncExternalStore(subscribeSrs, snapshot, () => "");
}

/** Chapters whose cards are in the deck: every chapter marked read, plus the book's overview once any chapter is read. */
export function enrolledFrom(rawRead: string) {
  const set = new Set<string>();
  try {
    const all = JSON.parse(rawRead || "{}") as Record<string, string[]>;
    for (const [slug, files] of Object.entries(all)) {
      if (!files.length) continue;
      set.add(`${slug}/overview`);
      files.forEach((f) => set.add(`${slug}/${f}`));
    }
  } catch {}
  return set;
}

/** Today's queue for the header badge and the review page. `null` until mounted and loaded. */
export function useQueue(cards: ReviewCard[] | null, book?: string) {
  const snap = useReviewStore();
  return useMemo(() => {
    if (!cards || !snap) return null;
    const enrolled = enrolledFrom(localStorage.getItem("ketab:read") ?? "");
    return { ...buildQueue(book ? cards.filter((c) => c.slug === book) : cards, enrolled, loadStates()), enrolled };
    // snap is in the deps on purpose: it changes whenever the stored data read above does
  }, [cards, snap, book]);
}
