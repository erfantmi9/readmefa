"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useTransform, type PanInfo } from "motion/react";
import { fa } from "@/lib/fa";
import { answer, exportData, importData, loadStates, previewDays, reviewLog, today, addDays, NEW_PER_DAY, type Grade, type ReviewCard } from "@/lib/srs";
import { useCards, useQueue } from "./useReview";
import { IconArrow, IconCards, IconCheck } from "@/components/Icons";

const GRADES: { g: Grade; label: string; key: string; cls: string }[] = [
  { g: "again", label: "یادم نبود", key: "1", cls: "border-rose-500/40 text-rose-600 hover:bg-rose-500/10 dark:text-rose-400" },
  { g: "hard", label: "سخت بود", key: "2", cls: "border-amber-500/40 text-amber-700 hover:bg-amber-500/10 dark:text-amber-400" },
  { g: "good", label: "خوب", key: "3", cls: "border-emerald-500/40 text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-400" },
  { g: "easy", label: "آسان", key: "4", cls: "border-sky-500/40 text-sky-700 hover:bg-sky-500/10 dark:text-sky-400" },
];

const when = (days: number) => (days === 0 ? "همین امروز" : days === 1 ? "فردا" : days < 30 ? `${fa(days)} روز` : days < 365 ? `${fa(Math.round(days / 30))} ماه` : `${fa((days / 365).toFixed(1))} سال`);

function nextLabel(day: string) {
  const [y, m, d] = day.split("-").map(Number);
  const [ty, tm, td] = today().split("-").map(Number);
  const n = Math.round((new Date(y, m - 1, d).getTime() - new Date(ty, tm - 1, td).getTime()) / 864e5);
  return n <= 1 ? "کارت بعدی فردا سر می‌رسد." : `کارت بعدی ${when(n)} دیگر سر می‌رسد.`;
}

function streakOf(log: Record<string, number>) {
  let s = 0;
  let d = log[today()] ? today() : addDays(today(), -1);
  while (log[d]) {
    s++;
    d = addDays(d, -1);
  }
  return s;
}

const SWIPE = 110; // px past which a released card counts as answered

/**
 * The card: tap (or Space) flips it in 3D; once flipped it can be dragged —
 * right = «خوب», left = «یادم نبود» — tilting and tinting as it goes, and flies off when released past the threshold.
 */
function SwipeCard({ card, isNew, shown, onFlip, onGrade }: { card: ReviewCard; isNew: boolean; shown: boolean; onFlip: () => void; onGrade: (g: Grade) => void }) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-240, 240], [-10, 10]);
  const goodOpacity = useTransform(x, [20, SWIPE], [0, 1]);
  const againOpacity = useTransform(x, [-SWIPE, -20], [1, 0]);
  const flying = useRef(false);

  const release = (_: unknown, info: PanInfo) => {
    const dx = info.offset.x + info.velocity.x * 0.15;
    if (Math.abs(dx) < SWIPE || flying.current) return;
    flying.current = true;
    const dir = dx > 0 ? 1 : -1;
    animate(x, dir * (window.innerWidth + 200), { duration: 0.25, ease: "easeIn" }).then(() => onGrade(dir > 0 ? "good" : "again"));
  };

  const header = (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-6 py-3 text-xs text-muted">
      <Link
        href={`/books/${card.slug}/${card.file === "overview" ? "" : card.file}`.replace(/\/$/, "")}
        onClick={(e) => e.stopPropagation()}
        className="hover:text-ink"
      >
        {card.bookFa} · {card.n ? `فصل ${fa(card.n)}: ` : ""}{card.chapterFa}
      </Link>
      {isNew && <span className="rounded-full bg-accent-soft px-2 py-0.5 font-bold text-accent">کارت جدید</span>}
    </div>
  );
  const face = "col-start-1 row-start-1 flex flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-sm [backface-visibility:hidden]";

  return (
    <div className="relative [perspective:1400px]">
      <motion.div
        style={{ x, rotate }}
        drag={shown ? "x" : false}
        dragSnapToOrigin
        dragElastic={0.9}
        onDragEnd={release}
        className={`relative touch-pan-y ${shown ? "cursor-grab active:cursor-grabbing" : ""}`}
      >
        <motion.div
          className="grid [transform-style:preserve-3d]"
          initial={false}
          animate={{ rotateY: shown ? 180 : 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 24 }}
          onClick={() => !shown && onFlip()}
        >
          {/* front */}
          <div className={`${face} cursor-pointer`} style={{ borderTop: `4px solid ${card.color}` }} aria-hidden={shown}>
            {header}
            <div className="grid min-h-56 flex-1 place-items-center px-6 py-10 text-center">
              <div className="text-2xl font-extrabold leading-[1.7]">{card.front}</div>
            </div>
            <div className="pb-4 text-center text-xs text-muted">برای دیدن جواب روی کارت بزن</div>
          </div>
          {/* back */}
          <div className={face} style={{ borderTop: `4px solid ${card.color}`, transform: "rotateY(180deg)" }} aria-hidden={!shown}>
            {header}
            <div className="flex flex-1 flex-col justify-center px-6 py-8 text-center">
              <div className="mb-4 text-sm font-bold text-muted">{card.front}</div>
              <div className="text-lg leading-9">{card.back}</div>
            </div>
          </div>
        </motion.div>

        {/* swipe feedback */}
        <motion.div style={{ opacity: goodOpacity }} className="pointer-events-none absolute inset-0 rounded-3xl border-4 border-emerald-500 bg-emerald-500/10">
          <span className="absolute top-14 left-5 -rotate-12 rounded-xl border-2 border-emerald-500 bg-surface px-3 py-1 text-lg font-black text-emerald-600">خوب ✓</span>
        </motion.div>
        <motion.div style={{ opacity: againOpacity }} className="pointer-events-none absolute inset-0 rounded-3xl border-4 border-rose-500 bg-rose-500/10">
          <span className="absolute top-14 right-5 rotate-12 rounded-xl border-2 border-rose-500 bg-surface px-3 py-1 text-lg font-black text-rose-600">یادم نبود ↺</span>
        </motion.div>
      </motion.div>
      {shown && <p className="mt-3 text-center text-xs text-muted">کارت را بکش: به راست یعنی «خوب»، به چپ یعنی «یادم نبود»، یا یکی از دکمه‌ها را بزن</p>}
    </div>
  );
}

export function ReviewSession() {
  const cards = useCards();
  const [book, setBook] = useState<string | undefined>();
  const q = useQueue(cards, book);

  // A running session keeps its own list so answering doesn't reshuffle what's left.
  const [session, setSession] = useState<ReviewCard[] | null>(null);
  const [pos, setPos] = useState(0);
  const [shown, setShown] = useState(false);
  const [done, setDone] = useState(0);

  const current = session?.[pos];
  const states = useMemo(() => (current ? loadStates() : {}), [current]);

  const start = () => {
    if (!q) return;
    setSession([...q.due, ...q.fresh]);
    setPos(0);
    setShown(false);
    setDone(0);
  };

  const grade = (g: Grade) => {
    if (!session || !current) return;
    answer(current, g);
    setDone((d) => d + 1);
    // "again" brings the card back at the end of this session
    if (g === "again") setSession((s) => (s ? [...s, current] : s));
    setShown(false);
    setPos((p) => p + 1);
  };

  // keyboard: space/enter flips, 1–4 grade
  const gradeRef = useRef(grade);
  useEffect(() => {
    gradeRef.current = grade;
  });
  useEffect(() => {
    if (!current) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
      if (!shown && (e.key === " " || e.key === "Enter")) {
        e.preventDefault();
        setShown(true);
      } else if (shown) {
        const g = GRADES.find((x) => x.key === e.key);
        if (g) gradeRef.current(g.g);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, shown]);

  if (!cards || !q) return <div className="h-72 animate-pulse rounded-3xl bg-surface-2" />;

  /* ---------- in a session ---------- */
  if (session) {
    const finished = !current;
    return (
      <div className="mx-auto max-w-2xl">
        <div className="mb-4 flex items-center gap-3 text-sm text-muted">
          <button onClick={() => setSession(null)} className="hover:text-ink">→ پایان مرور</button>
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2" dir="ltr">
            <motion.div className="h-full rounded-full bg-accent" animate={{ width: `${(Math.min(pos, session.length) / session.length) * 100}%` }} style={{ marginLeft: "auto" }} />
          </div>
          <span className="tabular-nums">{fa(Math.min(pos, session.length))} / {fa(session.length)}</span>
        </div>

        {finished ? (
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="rounded-3xl border border-line bg-surface px-6 py-14 text-center">
            <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-emerald-500 text-white"><IconCheck className="h-8 w-8" strokeWidth={2.6} /></div>
            <div className="mb-2 text-2xl font-black">مرور امروز تمام شد</div>
            <p className="mb-6 text-muted">{fa(done)} پاسخ ثبت شد. کارت‌ها سر موعدشان برمی‌گردند.</p>
            <button onClick={() => setSession(null)} className="rounded-full bg-ink px-6 py-3 font-bold text-bg">برگشت به خلاصه</button>
          </motion.div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div key={`${current.id}-${pos}`} initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 24 }} transition={{ duration: 0.18 }}>
              <SwipeCard card={current} isNew={!states[current.id]} shown={shown} onFlip={() => setShown(true)} onGrade={grade} />

              <div className="mt-5">
                {!shown ? (
                  <button onClick={() => setShown(true)} className="w-full rounded-2xl bg-ink py-4 text-lg font-bold text-bg transition hover:opacity-90">
                    نشان بده <span className="mr-2 hidden text-xs opacity-60 sm:inline">(Space)</span>
                  </button>
                ) : (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {GRADES.map((x) => (
                      <button key={x.g} onClick={() => grade(x.g)} className={`rounded-2xl border-2 bg-surface px-3 py-3 font-bold transition ${x.cls}`}>
                        <div>{x.label}</div>
                        <div className="mt-0.5 text-xs font-normal opacity-75">{when(previewDays(states[current.id], x.g))} <span className="hidden sm:inline">· {fa(x.key)}</span></div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    );
  }

  /* ---------- overview ---------- */
  const log = reviewLog();
  const streak = streakOf(log);
  const todayCount = log[today()] ?? 0;
  const pending = q.due.length + q.fresh.length;
  const all = loadStates();
  const upcoming = Object.values(all).map((s) => s.due).filter((d) => d > today()).sort()[0];
  const books = [...new Map(cards.filter((c) => q.enrolled.has(`${c.slug}/${c.file}`)).map((c) => [c.slug, c])).values()];
  const days = Array.from({ length: 28 }, (_, i) => addDays(today(), i - 27));
  const maxDay = Math.max(1, ...days.map((d) => log[d] ?? 0));

  if (q.enrolled.size === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-line px-6 py-14 text-center">
        <IconCards className="mx-auto mb-4 h-12 w-12 text-accent" />
        <div className="mb-2 text-xl font-black">هنوز کارتی برای مرور نداری</div>
        <p className="mx-auto mb-6 max-w-md leading-8 text-muted">
          ته هر فصل دکمه‌ی «علامت بزن: خواندم» هست. وقتی فصلی را تمام کنی، فلش‌کارت‌هایش این‌جا اضافه می‌شوند و هر روز همان‌هایی را می‌بینی که در آستانه‌ی فراموش شدن‌اند.
        </p>
        <Link href="/#books" className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 font-bold text-bg">
          انتخاب یک کتاب <IconArrow className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {books.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {[{ slug: undefined as string | undefined, bookFa: "همه‌ی کتاب‌ها", color: "var(--accent)" }, ...books].map((b) => (
            <button
              key={b.slug ?? "all"}
              onClick={() => setBook(b.slug)}
              className={`rounded-full border px-4 py-1.5 text-sm font-bold transition ${book === b.slug ? "border-transparent text-white" : "border-line text-muted hover:text-ink"}`}
              style={book === b.slug ? { background: b.color } : undefined}
            >
              {b.bookFa}
            </button>
          ))}
        </div>
      )}

      <div className="relative overflow-hidden rounded-3xl border border-line bg-surface p-6 sm:p-8">
        <div className="pointer-events-none absolute inset-0 opacity-70" style={{ background: "radial-gradient(70% 90% at 0% 100%, var(--accent-soft), transparent)" }} />
        <div className="relative grid items-center gap-8 md:grid-cols-[1fr_auto]">
          <div>
            <div className="mb-2 text-sm font-bold text-accent">مرور امروز</div>
            {pending ? (
              <>
                <div className="mb-2 text-4xl font-black">{fa(pending)} کارت</div>
                <p className="mb-6 text-muted">
                  {fa(q.due.length)} کارت سر موعد{q.fresh.length ? ` و ${fa(q.fresh.length)} کارت جدید` : ""} · حدود {fa(Math.max(1, Math.round(pending * 0.25)))} دقیقه
                </p>
                <button onClick={start} className="inline-flex items-center gap-2 rounded-full bg-accent px-7 py-3.5 font-bold text-white shadow-lg shadow-accent/25 transition hover:opacity-90">
                  شروع مرور <IconArrow className="h-4 w-4" />
                </button>
              </>
            ) : (
              <>
                <div className="mb-2 text-3xl font-black">برای امروز کافی است ✓</div>
                <p className="text-muted">{upcoming ? nextLabel(upcoming) : "فصل‌های بیشتری بخوان تا کارت تازه اضافه شود."}</p>
              </>
            )}
          </div>
          <dl className="grid grid-cols-3 gap-3 text-center md:w-80">
            {[
              { k: "روز پیاپی", v: streak },
              { k: "مرور امروز", v: todayCount },
              { k: "یادگرفته", v: q.learned, sub: `از ${fa(q.total)}` },
            ].map((s) => (
              <div key={s.k} className="rounded-2xl bg-surface-2 px-2 py-3">
                <dd className="text-2xl font-black">{fa(s.v)}</dd>
                <dt className="text-xs text-muted">{s.k}{s.sub ? ` ${s.sub}` : ""}</dt>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div>
        <div className="mb-3 text-sm font-bold text-muted">۲۸ روز گذشته</div>
        <div className="flex h-16 items-end gap-1" dir="ltr">
          {days.map((d) => (
            <div key={d} title={`${d}: ${log[d] ?? 0}`} className="flex-1 rounded-t bg-accent" style={{ height: `${Math.max(6, ((log[d] ?? 0) / maxDay) * 100)}%`, opacity: log[d] ? 0.35 + 0.65 * ((log[d] ?? 0) / maxDay) : 0.12 }} />
          ))}
        </div>
      </div>

      <Backup />

      <p className="text-xs leading-7 text-muted">
        زمان‌بندی با الگوریتم SM-2 است (همان که Anki استفاده می‌کند): هر بار که درست جواب بدهی فاصله‌ی مرور بیشتر می‌شود و اگر یادت نباشد کارت از نو شروع می‌کند. روزی حداکثر {fa(NEW_PER_DAY)} کارت جدید اضافه می‌شود. همه‌چیز فقط در همین مرورگر ذخیره می‌شود.
      </p>
    </div>
  );
}

function Backup() {
  const [msg, setMsg] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const download = () => {
    const blob = new Blob([exportData()], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `readme-fa-backup-${today()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    setMsg("فایل پشتیبان دانلود شد.");
  };

  const upload = async (f: File) => {
    try {
      const n = importData(await f.text());
      setMsg(`${fa(n)} بخش از داده‌ها بازیابی شد.`);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "فایل خوانده نشد");
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-line p-4 text-sm">
      <div className="flex-1">
        <div className="font-bold">پشتیبان‌گیری</div>
        <div className="text-muted">پیشرفت خواندن، نشانک‌ها و مرور فقط در این مرورگر است. برای انتقال به دستگاه دیگر یا جلوگیری از پاک شدن، خروجی بگیر.</div>
        {msg && <div className="mt-1 font-bold text-accent">{msg}</div>}
      </div>
      <button onClick={download} className="rounded-xl border border-line bg-surface px-4 py-2 font-bold hover:bg-surface-2">⬇ خروجی</button>
      <button onClick={() => input.current?.click()} className="rounded-xl border border-line bg-surface px-4 py-2 font-bold hover:bg-surface-2">⬆ بازیابی</button>
      <input ref={input} type="file" accept="application/json,.json" className="hidden" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
    </div>
  );
}
