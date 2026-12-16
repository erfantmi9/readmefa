/**
 * Spaced repetition (SM-2, the algorithm behind classic Anki) for the chapters' flashcards.
 * Pure scheduling plus a small localStorage store; safe to import from server code (no window access at module load).
 */

export type ReviewCard = {
  id: string;
  slug: string;
  file: string;
  n: number;
  chapterFa: string;
  bookFa: string;
  color: string;
  front: string;
  back: string;
};

/** Per-card learning state. `due` is a local calendar day (YYYY-MM-DD). */
export type CardState = { ef: number; interval: number; reps: number; due: string; lapses: number; last: string };

export type Grade = "again" | "hard" | "good" | "easy";
const Q: Record<Grade, number> = { again: 1, hard: 3, good: 4, easy: 5 };

/** New cards introduced per day, so a freshly finished book doesn't bury the user. */
export const NEW_PER_DAY = 20;

/** Stable id: book + chapter + a hash of the question, so reordering cards in a chapter keeps their progress. */
export function cardId(slug: string, file: string, front: string) {
  let h = 5381;
  const s = front.trim().replace(/\s+/g, " ");
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  return `${slug}/${file}/${h.toString(36)}`;
}

export function today(d = new Date()) {
  const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, "0"), day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
export function addDays(day: string, n: number) {
  const [y, m, d] = day.split("-").map(Number);
  return today(new Date(y, m - 1, d + n));
}

/** Next state after answering. "again" keeps the card due today (it comes back later in the same session). */
export function schedule(prev: CardState | undefined, grade: Grade, now = today()): CardState {
  const s = prev ?? { ef: 2.5, interval: 0, reps: 0, due: now, lapses: 0, last: now };
  const q = Q[grade];
  const ef = Math.max(1.3, s.ef + 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
  if (grade === "again") return { ef, interval: 0, reps: 0, due: now, lapses: s.lapses + (s.reps > 0 ? 1 : 0), last: now };
  let interval: number;
  if (s.reps === 0) interval = grade === "easy" ? 4 : 1;
  else if (s.reps === 1) interval = grade === "hard" ? 3 : grade === "easy" ? 8 : 6;
  else interval = Math.round(s.interval * (grade === "hard" ? 1.2 : grade === "easy" ? ef * 1.3 : ef));
  interval = Math.max(1, interval);
  return { ef, interval, reps: s.reps + 1, due: addDays(now, interval), lapses: s.lapses, last: now };
}

/** Rough "next time" label for a grade button, in days. */
export function previewDays(prev: CardState | undefined, grade: Grade) {
  return grade === "again" ? 0 : schedule(prev, grade).interval;
}

/* ---------------- storage ---------------- */

export const SRS_KEY = "ketab:srs";
const NEW_KEY = "ketab:srs:new"; // { day, count } of new cards started today
const LOG_KEY = "ketab:srs:log"; // { [day]: reviews }

const listeners = new Set<() => void>();
export function subscribeSrs(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  window.addEventListener("ketab:change", cb); // chapters marked read
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
    window.removeEventListener("ketab:change", cb);
  };
}
const emit = () => listeners.forEach((l) => l());

function read<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function loadStates(): Record<string, CardState> {
  return read(SRS_KEY, {});
}

export function newStartedToday(): number {
  const v = read<{ day: string; count: number }>(NEW_KEY, { day: "", count: 0 });
  return v.day === today() ? v.count : 0;
}

export function reviewLog(): Record<string, number> {
  return read(LOG_KEY, {});
}

export function answer(card: ReviewCard, grade: Grade) {
  const states = loadStates();
  const prev = states[card.id];
  states[card.id] = schedule(prev, grade);
  localStorage.setItem(SRS_KEY, JSON.stringify(states));
  if (!prev) localStorage.setItem(NEW_KEY, JSON.stringify({ day: today(), count: newStartedToday() + 1 }));
  const log = reviewLog();
  log[today()] = (log[today()] ?? 0) + 1;
  localStorage.setItem(LOG_KEY, JSON.stringify(log));
  emit();
}

/** Which cards to show today: due reviews first (most overdue first), then up to the daily quota of new cards, in book order. */
export function buildQueue(cards: ReviewCard[], enrolled: Set<string>, states = loadStates(), day = today()) {
  const mine = cards.filter((c) => enrolled.has(`${c.slug}/${c.file}`));
  const due = mine.filter((c) => states[c.id] && states[c.id].due <= day).sort((a, b) => states[a.id].due.localeCompare(states[b.id].due));
  const fresh = mine.filter((c) => !states[c.id]).slice(0, Math.max(0, NEW_PER_DAY - newStartedToday()));
  return { due, fresh, total: mine.length, learned: mine.filter((c) => states[c.id]?.reps > 0).length };
}

/* ---------------- backup ---------------- */

/** All of the reader's local data (read chapters, last position, review state) as one JSON file. */
export function exportData() {
  const data: Record<string, unknown> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)!;
    if (k.startsWith("ketab:")) data[k] = read(k, null);
  }
  return JSON.stringify({ app: "readme-fa", version: 1, exported: new Date().toISOString(), data }, null, 2);
}

export function importData(json: string) {
  const parsed = JSON.parse(json) as { app?: string; data?: Record<string, unknown> };
  if (parsed.app !== "readme-fa" || !parsed.data) throw new Error("این فایل خروجی Readme.fa نیست");
  let n = 0;
  for (const [k, v] of Object.entries(parsed.data)) {
    if (!k.startsWith("ketab:")) continue;
    localStorage.setItem(k, JSON.stringify(v));
    n++;
  }
  emit();
  window.dispatchEvent(new StorageEvent("storage")); // let the reading-progress store refresh too
  return n;
}
