"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence, LayoutGroup } from "motion/react";
import { DemoFrame, Btn, Seg, LogLine } from "./shared";
import { fa } from "@/lib/fa";

/** Persian-digit number with thousands separators. */
const num = (n: number) => fa(Math.round(n).toLocaleString("en-US"));

/** setInterval that only runs while `on` is true. */
function useTicker(on: boolean, ms: number, tick: () => void) {
  const ref = useRef(tick);
  useEffect(() => {
    ref.current = tick;
  });
  useEffect(() => {
    if (!on) return;
    const t = setInterval(() => ref.current(), ms);
    return () => clearInterval(t);
  }, [on, ms]);
}

/* =====================================================================
   BigORace
   ===================================================================== */
export function BigORace() {
  const [exp, setExp] = useState(4); // n = 2^exp
  const n = 2 ** exp;
  const rows = [
    { label: "O(1)", name: "ثابت", f: () => 1, color: "#059669" },
    { label: "O(log n)", name: "لگاریتمی", f: (x: number) => Math.log2(x), color: "#0284c7" },
    { label: "O(n)", name: "خطی", f: (x: number) => x, color: "#ca8a04" },
    { label: "O(n log n)", name: "n log n", f: (x: number) => x * Math.log2(x), color: "#ea580c" },
    { label: "O(n²)", name: "درجه دو", f: (x: number) => x * x, color: "#dc2626" },
    { label: "O(2ⁿ)", name: "نمایی", f: (x: number) => 2 ** x, color: "#7f1d1d" },
  ].map((r) => ({ ...r, ops: r.f(n) }));
  const max = Math.log10(Math.max(...rows.map((r) => r.ops)) + 1);
  const human = (ops: number) => {
    // 10 operations per second, as in the book's "draw a grid" spirit
    const s = ops / 10;
    if (!isFinite(s) || s > 3.15e9) return "بیشتر از عمر چند تمدن!";
    if (s < 1) return "کمتر از یک ثانیه";
    if (s < 60) return `${fa(Math.round(s))} ثانیه`;
    if (s < 3600) return `${fa(Math.round(s / 60))} دقیقه`;
    if (s < 86400) return `${fa(Math.round(s / 3600))} ساعت`;
    if (s < 3.15e7) return `${fa(Math.round(s / 86400))} روز`;
    return `${num(s / 3.15e7)} سال`;
  };
  return (
    <DemoFrame title="مسابقه‌ی Big O" hint="n را بزرگ کن و ببین کدام الگوریتم‌ها از دست می‌روند">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="text-sm font-bold">اندازه‌ی ورودی n =</span>
        <span className="rounded-lg bg-accent px-3 py-1 font-mono font-bold text-white" dir="ltr">{num(n)}</span>
        <input type="range" min={1} max={10} value={exp} onChange={(e) => setExp(+e.target.value)} className="flex-1 accent-[var(--accent)]" dir="ltr" />
      </div>
      <div className="space-y-2.5">
        {rows.map((r) => {
          const w = Math.max(1.5, (Math.log10(r.ops + 1) / max) * 100);
          return (
            <div key={r.label} className="grid grid-cols-[6.5rem_1fr_9rem] items-center gap-3 text-sm">
              <div className="font-mono font-bold" dir="ltr" style={{ color: r.color }}>{r.label}</div>
              <div className="h-6 overflow-hidden rounded-full bg-surface-2" dir="ltr">
                <motion.div animate={{ width: `${w}%` }} transition={{ type: "spring", stiffness: 90, damping: 18 }} className="h-full rounded-full" style={{ background: r.color }} />
              </div>
              <div className="text-xs leading-5">
                <div className="font-bold" dir="ltr" style={{ textAlign: "right" }}>{r.ops > 1e15 ? "≈ ∞" : num(r.ops)} عمل</div>
                <div className="text-muted">{human(r.ops)}</div>
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-4 text-xs leading-6 text-muted">طول میله‌ها لگاریتمی است (وگرنه O(2ⁿ) کل صفحه را پر می‌کرد). زمان‌ها با فرض ۱۰ عمل در ثانیه حساب شده‌اند.</p>
    </DemoFrame>
  );
}

/* =====================================================================
   BinarySearchDemo
   ===================================================================== */
export function BinarySearchDemo() {
  const N = 100;
  const [target, setTarget] = useState(73);
  const [mode, setMode] = useState<"binary" | "simple">("binary");
  const [lo, setLo] = useState(1);
  const [hi, setHi] = useState(N);
  const [guesses, setGuesses] = useState<{ g: number; r: "low" | "high" | "ok" }[]>([]);
  const [auto, setAuto] = useState(false);
  const done = guesses.at(-1)?.r === "ok";

  const step = () => {
    if (done) return setAuto(false);
    const g = mode === "binary" ? Math.floor((lo + hi) / 2) : guesses.length + 1;
    const r = g === target ? "ok" : g < target ? "low" : "high";
    setGuesses((x) => [...x, { g, r }]);
    if (r === "low") setLo(g + 1);
    if (r === "high") setHi(g - 1);
  };
  useTicker(auto && !done, mode === "binary" ? 700 : 120, step);

  const reset = (m = mode) => {
    setMode(m);
    setLo(1);
    setHi(N);
    setGuesses([]);
    setAuto(false);
    setTarget(1 + Math.floor(Math.random() * N));
  };
  const last = guesses.at(-1);

  return (
    <DemoFrame title="بازی حدس عدد: جست‌وجوی ساده در برابر دودویی" hint={`یک عدد بین ۱ تا ${fa(N)} انتخاب شده`}>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Seg value={mode} onChange={(m) => reset(m)} options={[{ value: "binary", label: "جست‌وجوی دودویی" }, { value: "simple", label: "جست‌وجوی ساده" }]} />
        <Btn variant="primary" onClick={step} disabled={done}>▶ حدس بعدی</Btn>
        <Btn onClick={() => setAuto((a) => !a)} disabled={done}>{auto ? "⏸ توقف" : "⏩ خودکار"}</Btn>
        <Btn onClick={() => reset()}>↺ عدد جدید</Btn>
      </div>
      <div className="grid gap-[3px]" style={{ gridTemplateColumns: "repeat(20, minmax(0,1fr))" }} dir="ltr">
        {Array.from({ length: N }, (_, i) => i + 1).map((v) => {
          const out = v < lo || v > hi || (mode === "simple" && v <= guesses.length && v !== target);
          const isLast = last?.g === v;
          const found = done && v === target;
          return (
            <motion.div
              key={v}
              animate={{ opacity: out ? 0.18 : 1, scale: isLast ? 1.15 : 1 }}
              className={`grid aspect-square place-items-center rounded text-[10px] font-bold ${found ? "bg-emerald-500 text-white" : isLast ? "bg-accent text-white" : "bg-surface-2"}`}
            >
              {v}
            </motion.div>
          );
        })}
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-surface-2 p-3 text-center">
          <div className="text-xs text-muted">تعداد حدس‌ها</div>
          <div className="text-2xl font-black">{fa(guesses.length)}</div>
        </div>
        <div className="rounded-xl bg-surface-2 p-3 text-center">
          <div className="text-xs text-muted">بدترین حالت برای {fa(N)} عدد</div>
          <div className="text-2xl font-black">{mode === "binary" ? fa(Math.ceil(Math.log2(N + 1))) : fa(N)}</div>
        </div>
        <div className="rounded-xl bg-surface-2 p-3 text-center">
          <div className="text-xs text-muted">آخرین جواب</div>
          <div className="text-lg font-black">
            {!last ? "—" : last.r === "ok" ? `🎉 خودش است: ${fa(last.g)}` : last.r === "low" ? `${fa(last.g)}؟ خیلی کم ⬆` : `${fa(last.g)}؟ خیلی زیاد ⬇`}
          </div>
        </div>
      </div>
      {mode === "binary" && <p className="mt-3 text-xs leading-6 text-muted">هر حدس نصف عددهای باقی‌مانده را حذف می‌کند؛ برای همین با ۱۰۰ عدد حداکثر ۷ حدس لازم است (log₂ ۱۰۰ ≈ ۶٫۶).</p>}
    </DemoFrame>
  );
}

/* =====================================================================
   SortingDemo (selection | quick)
   ===================================================================== */
type Frame = { arr: number[]; hi: number[]; sorted: number[]; pivot?: number; range?: [number, number]; note: string; cmp: number };

function selectionFrames(input: number[]): Frame[] {
  const a = [...input];
  const frames: Frame[] = [];
  const sorted: number[] = [];
  let cmp = 0;
  for (let i = 0; i < a.length; i++) {
    let m = i;
    for (let j = i + 1; j < a.length; j++) {
      cmp++;
      frames.push({ arr: [...a], hi: [m, j], sorted: [...sorted], note: `دنبال کوچک‌ترین: فعلاً ${fa(a[m])}، مقایسه با ${fa(a[j])}`, cmp });
      if (a[j] < a[m]) m = j;
    }
    [a[i], a[m]] = [a[m], a[i]];
    sorted.push(i);
    frames.push({ arr: [...a], hi: [i], sorted: [...sorted], note: `کوچک‌ترین (${fa(a[i])}) به جایگاه ${fa(i + 1)} رفت`, cmp });
  }
  return frames;
}

function quickFrames(input: number[]): Frame[] {
  const a = [...input];
  const frames: Frame[] = [];
  const sorted = new Set<number>();
  let cmp = 0;
  const rec = (l: number, r: number) => {
    if (l > r) return;
    if (l === r) {
      sorted.add(l);
      frames.push({ arr: [...a], hi: [l], sorted: [...sorted], range: [l, r], note: `زیرآرایه‌ی تک‌عضوی (${fa(a[l])}) خودبه‌خود مرتب است: حالت پایه`, cmp });
      return;
    }
    const p = a[r];
    let i = l;
    frames.push({ arr: [...a], hi: [], sorted: [...sorted], pivot: r, range: [l, r], note: `محور (pivot) = ${fa(p)}؛ کوچک‌ترها را به چپ می‌بریم`, cmp });
    for (let j = l; j < r; j++) {
      cmp++;
      frames.push({ arr: [...a], hi: [j, i], sorted: [...sorted], pivot: r, range: [l, r], note: `${fa(a[j])} ${a[j] < p ? "کوچک‌تر" : "بزرگ‌تر یا مساوی"} از محور ${fa(p)}`, cmp });
      if (a[j] < p) {
        [a[i], a[j]] = [a[j], a[i]];
        i++;
      }
    }
    [a[i], a[r]] = [a[r], a[i]];
    sorted.add(i);
    frames.push({ arr: [...a], hi: [i], sorted: [...sorted], pivot: i, range: [l, r], note: `محور ${fa(p)} در جای نهایی‌اش نشست؛ حالا دو طرفش را جدا مرتب می‌کنیم`, cmp });
    rec(l, i - 1);
    rec(i + 1, r);
  };
  rec(0, a.length - 1);
  frames.push({ arr: [...a], hi: [], sorted: a.map((_, k) => k), note: "تمام شد ✓", cmp });
  return frames;
}

const randomArr = (n: number) => Array.from({ length: n }, () => 5 + Math.floor(Math.random() * 95));
/** Deterministic first array, so server and client render the same bars. */
const seededArr = (n: number) => Array.from({ length: n }, (_, i) => 5 + ((i * 47 + 23) % 95));

export function SortingDemo({ algorithm = "selection" }: { algorithm?: "selection" | "quick" }) {
  const [size, setSize] = useState(12);
  const [input, setInput] = useState(() => seededArr(12));
  const frames = useMemo(() => (algorithm === "quick" ? quickFrames(input) : selectionFrames(input)), [algorithm, input]);
  const [k, setK] = useState(0);
  const [play, setPlay] = useState(false);
  const f = frames[Math.min(k, frames.length - 1)];
  const end = k >= frames.length - 1;
  useTicker(play && !end, algorithm === "quick" ? 450 : 260, () => setK((x) => x + 1));
  const shuffle = (n = size) => {
    setInput(randomArr(n));
    setK(0);
    setPlay(false);
  };
  const theory = algorithm === "quick" ? Math.round(size * Math.log2(size)) : (size * (size - 1)) / 2;

  return (
    <DemoFrame title={algorithm === "quick" ? "Quicksort قدم‌به‌قدم" : "مرتب‌سازی انتخابی قدم‌به‌قدم"} hint="پخش کن یا قدم‌به‌قدم جلو برو">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Btn variant="primary" onClick={() => setPlay((p) => !p)} disabled={end}>{play ? "⏸ توقف" : "▶ پخش"}</Btn>
        <Btn onClick={() => setK((x) => Math.min(frames.length - 1, x + 1))} disabled={end}>⏭ یک قدم</Btn>
        <Btn onClick={() => shuffle()}>🔀 آرایه‌ی جدید</Btn>
        <label className="ms-auto flex items-center gap-2 text-sm">
          تعداد: <b>{fa(size)}</b>
          <input type="range" min={5} max={30} value={size} onChange={(e) => { setSize(+e.target.value); shuffle(+e.target.value); }} className="w-28 accent-[var(--accent)]" dir="ltr" />
        </label>
      </div>
      <LayoutGroup>
        <div className="relative flex h-52 items-end gap-1 rounded-xl bg-surface-2 p-3" dir="ltr">
          {f.arr.map((v, i) => {
            const inRange = !f.range || (i >= f.range[0] && i <= f.range[1]);
            const bg = f.pivot === i ? "#ea580c" : f.hi.includes(i) ? "var(--accent)" : f.sorted.includes(i) ? "#059669" : "var(--line)";
            return (
              <motion.div key={i} layout className="relative flex-1 rounded-t-md" animate={{ height: `${v}%`, backgroundColor: bg, opacity: inRange ? 1 : 0.35 }} transition={{ duration: 0.2 }}>
                {size <= 16 && <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-[10px] font-bold">{v}</span>}
              </motion.div>
            );
          })}
        </div>
      </LayoutGroup>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="min-h-6 font-bold">{f.note}</span>
        <span className="text-muted">
          مقایسه‌ها: <b className="text-ink">{fa(f.cmp)}</b> · {algorithm === "quick" ? "حالت میانگین ≈ n log n" : "همیشه n(n−1)/۲"} = <b className="text-ink">{fa(theory)}</b>
        </span>
      </div>
      <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted">
        <span><span className="ml-1 inline-block h-2.5 w-2.5 rounded-sm bg-accent" />در حال مقایسه</span>
        {algorithm === "quick" && <span><span className="ml-1 inline-block h-2.5 w-2.5 rounded-sm bg-[#ea580c]" />محور</span>}
        <span><span className="ml-1 inline-block h-2.5 w-2.5 rounded-sm bg-[#059669]" />در جای نهایی</span>
      </div>
    </DemoFrame>
  );
}

/* =====================================================================
   CallStackDemo
   ===================================================================== */
type CSFrame = { stack: { label: string; ret?: string }[]; note: string; base?: boolean };

function callFrames(fn: string, n: number): CSFrame[] {
  const out: CSFrame[] = [];
  const stack: { label: string; ret?: string }[] = [];
  const name = fn === "sum" ? "sum" : fn === "countdown" ? "countdown" : "fact";
  const rec = (x: number): number => {
    stack.push({ label: `${name}(${x})` });
    const base = fn === "countdown" ? x <= 0 : fn === "sum" ? x === 0 : x === 1;
    out.push({ stack: stack.map((s) => ({ ...s })), note: base ? `حالت پایه! ${name}(${fa(x)}) دیگر خودش را صدا نمی‌زند` : `${name}(${fa(x)}) صدا زده شد و روی پشته رفت`, base });
    let r: number;
    if (base) r = fn === "factorial" ? 1 : 0;
    else r = fn === "factorial" ? x * rec(x - 1) : fn === "sum" ? x + rec(x - 1) : (rec(x - 1), 0);
    stack[stack.length - 1].ret = fn === "countdown" ? "تمام" : String(r);
    out.push({ stack: stack.map((s) => ({ ...s })), note: fn === "countdown" ? `${name}(${fa(x)}) تمام شد و از پشته بیرون می‌رود` : `${name}(${fa(x)}) مقدار ${fa(r)} را برمی‌گرداند و از پشته بیرون می‌رود` });
    stack.pop();
    return r;
  };
  rec(n);
  out.push({ stack: [], note: "پشته خالی شد ✓" });
  return out;
}

const CODE: Record<string, string> = {
  factorial: "def fact(x):\n    if x == 1:          # base case\n        return 1\n    return x * fact(x - 1)",
  sum: "def sum(x):\n    if x == 0:          # base case\n        return 0\n    return x + sum(x - 1)",
  countdown: "def countdown(i):\n    print(i)\n    if i <= 0:          # base case\n        return\n    countdown(i - 1)",
};

export function CallStackDemo({ fn = "factorial" }: { fn?: "factorial" | "countdown" | "sum" }) {
  const [n, setN] = useState(4);
  const frames = useMemo(() => callFrames(fn, n), [fn, n]);
  const [k, setK] = useState(0);
  const [play, setPlay] = useState(false);
  const f = frames[Math.min(k, frames.length - 1)];
  const end = k >= frames.length - 1;
  useTicker(play && !end, 800, () => setK((x) => x + 1));

  return (
    <DemoFrame title="پشته‌ی فراخوانی در بازگشت" hint="ببین فراخوانی‌ها چطور روی هم جمع و بعد یکی‌یکی جمع می‌شوند">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Btn variant="primary" onClick={() => setPlay((p) => !p)} disabled={end}>{play ? "⏸ توقف" : "▶ پخش"}</Btn>
        <Btn onClick={() => setK((x) => Math.min(frames.length - 1, x + 1))} disabled={end}>⏭ یک قدم</Btn>
        <Btn onClick={() => { setK(0); setPlay(false); }}>↺ از نو</Btn>
        <label className="ms-auto flex items-center gap-2 text-sm">
          x = <b>{fa(n)}</b>
          <input type="range" min={1} max={7} value={n} onChange={(e) => { setN(+e.target.value); setK(0); setPlay(false); }} className="w-24 accent-[var(--accent)]" dir="ltr" />
        </label>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <pre dir="ltr" className="rounded-xl border border-line bg-[var(--code-bg)] p-4 text-left font-mono text-[13px] leading-6">{CODE[fn]}</pre>
        <div>
          <div className="mb-2 text-xs font-bold text-muted">پشته (بالای پشته = آخرین فراخوانی)</div>
          <div className="flex min-h-56 flex-col-reverse justify-start gap-1.5 rounded-xl border-2 border-dashed border-line p-2" dir="ltr">
            <AnimatePresence>
              {f.stack.map((s, i) => (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, y: -30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 60 }}
                  className={`flex justify-between rounded-lg px-3 py-2 font-mono text-sm font-bold ${i === f.stack.length - 1 ? (f.base ? "bg-emerald-500 text-white" : "bg-accent text-white") : "bg-surface-2"}`}
                >
                  <span>{s.label}</span>
                  {s.ret !== undefined && <span>→ {s.ret}</span>}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>
      <div className="mt-3 min-h-6 text-sm font-bold">{f.note}</div>
    </DemoFrame>
  );
}

/* =====================================================================
   HashTableDemo
   ===================================================================== */
const FRUITS = ["apple", "banana", "milk", "avocado", "kiwi", "mango", "bread", "eggs", "tea", "rice", "salt", "fish", "lime", "plum", "corn", "bean"];
const PRICE: Record<string, number> = Object.fromEntries(FRUITS.map((f, i) => [f, 0.5 + ((i * 37) % 40) / 10]));
const hashStr = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

export function HashTableDemo() {
  const [size, setSize] = useState(5);
  const [keys, setKeys] = useState<string[]>([]);
  const [last, setLast] = useState<{ key: string; h: number; slot: number } | null>(null);
  const [events, setEvents] = useState<string[]>([]);
  const [autoResize, setAutoResize] = useState(true);
  const log = (s: string) => setEvents((e) => [s, ...e].slice(0, 20));

  const slots = Array.from({ length: size }, (_, i) => keys.filter((k) => hashStr(k) % size === i));
  const load = keys.length / size;
  const longest = Math.max(0, ...slots.map((s) => s.length));

  const insert = () => {
    const free = FRUITS.filter((f) => !keys.includes(f));
    if (!free.length) return;
    const key = free[Math.floor(Math.random() * free.length)];
    const h = hashStr(key);
    const slot = h % size;
    const collide = slots[slot].length > 0;
    const next = [...keys, key];
    setKeys(next);
    setLast({ key, h, slot });
    log(`hash("${key}") = ${h} → ${h} mod ${size} = خانه‌ی ${fa(slot)}${collide ? " 💥 برخورد! به لیست همان خانه اضافه شد" : ""}`);
    if (autoResize && next.length / size > 0.7) {
      setTimeout(() => {
        setSize((s) => s * 2);
        log(`📏 ضریب بار از ۰٫۷ گذشت؛ جدول دو برابر شد و همه‌ی کلیدها دوباره هش شدند (resize)`);
      }, 700);
    }
  };

  return (
    <DemoFrame title="جدول هش از درون" hint="کالا اضافه کن؛ برخوردها و resize را ببین">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Btn variant="primary" onClick={insert} disabled={keys.length >= FRUITS.length}>➕ افزودن کالای تصادفی</Btn>
        <Btn onClick={() => { setKeys([]); setSize(5); setLast(null); setEvents([]); }}>↺ از نو</Btn>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={autoResize} onChange={(e) => setAutoResize(e.target.checked)} className="accent-[var(--accent)]" />
          resize خودکار در ضریب بار ۰٫۷
        </label>
      </div>
      <div className="mb-4 grid grid-cols-3 gap-3 text-center">
        <div className="rounded-xl bg-surface-2 p-2"><div className="text-xs text-muted">تعداد خانه‌ها</div><div className="text-xl font-black">{fa(size)}</div></div>
        <div className="rounded-xl bg-surface-2 p-2"><div className="text-xs text-muted">ضریب بار</div><div className={`text-xl font-black ${load > 0.7 ? "text-rose-500" : ""}`}>{fa(load.toFixed(2))}</div></div>
        <div className="rounded-xl bg-surface-2 p-2"><div className="text-xs text-muted">بلندترین زنجیره</div><div className={`text-xl font-black ${longest > 2 ? "text-rose-500" : ""}`}>{fa(longest)}</div></div>
      </div>
      <LayoutGroup>
        <div className="space-y-1.5" dir="ltr">
          {slots.map((s, i) => (
            <motion.div layout key={`${size}-${i}`} className={`flex items-center gap-2 rounded-lg p-1.5 ${last?.slot === i ? "bg-accent-soft" : ""}`}>
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-surface-2 font-mono text-xs font-bold">{i}</span>
              <span className="text-muted">→</span>
              <div className="flex flex-wrap gap-1.5">
                {s.map((k) => (
                  <motion.span layoutId={k} key={k} initial={{ scale: 0 }} animate={{ scale: 1 }}
                    className={`rounded-md px-2 py-1 font-mono text-xs font-bold ${last?.key === k ? "bg-accent text-white" : "bg-surface-2"}`}>
                    {k}: ${PRICE[k].toFixed(2)}
                  </motion.span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </LayoutGroup>
      <LogLine lines={events} />
    </DemoFrame>
  );
}

/* =====================================================================
   BSTDemo
   ===================================================================== */
type BNode = { v: number; l?: BNode; r?: BNode };
function bstInsert(root: BNode | undefined, v: number): BNode {
  if (!root) return { v };
  if (v < root.v) return { ...root, l: bstInsert(root.l, v) };
  if (v > root.v) return { ...root, r: bstInsert(root.r, v) };
  return root;
}
const height = (n?: BNode): number => (n ? 1 + Math.max(height(n.l), height(n.r)) : 0);
function layoutTree(root?: BNode) {
  const nodes: { v: number; x: number; y: number }[] = [];
  const edges: { x1: number; y1: number; x2: number; y2: number }[] = [];
  let i = 0;
  const walk = (n: BNode | undefined, d: number): number | undefined => {
    if (!n) return undefined;
    const lx = walk(n.l, d + 1);
    const x = i++;
    nodes.push({ v: n.v, x, y: d });
    const rx = walk(n.r, d + 1);
    if (lx !== undefined) edges.push({ x1: x, y1: d, x2: lx, y2: d + 1 });
    if (rx !== undefined) edges.push({ x1: x, y1: d, x2: rx, y2: d + 1 });
    return x;
  };
  walk(root, 0);
  return { nodes, edges, count: i };
}

export function BSTDemo() {
  const [order, setOrder] = useState<"random" | "sorted">("random");
  const values = useMemo(() => {
    const base = Array.from({ length: 15 }, (_, i) => (i + 1) * 5);
    if (order === "sorted") return base;
    const a = [...base];
    for (let i = a.length - 1; i > 0; i--) {
      const j = (i * 7 + 3) % (i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }, [order]);
  const [k, setK] = useState(0);
  const [find, setFind] = useState<number | null>(null);
  const root = useMemo(() => values.slice(0, k).reduce<BNode | undefined>((t, v) => bstInsert(t, v), undefined), [values, k]);
  const { nodes, edges, count } = layoutTree(root);
  const h = height(root);
  const path = useMemo(() => {
    const p: number[] = [];
    let n = root;
    while (n && find !== null) {
      p.push(n.v);
      if (find === n.v) break;
      n = find < n.v ? n.l : n.r;
    }
    return p;
  }, [root, find]);
  const W = 640, H = Math.max(160, h * 52 + 30);
  const X = (x: number) => ((x + 0.5) / Math.max(1, count)) * W;
  const Y = (y: number) => 24 + y * 52;

  return (
    <DemoFrame title="درخت جست‌وجوی دودویی و اهمیت توازن" hint="عددها را یکی‌یکی وارد درخت کن">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Seg value={order} onChange={(o) => { setOrder(o); setK(0); setFind(null); }} options={[{ value: "random", label: "ترتیب درهم" }, { value: "sorted", label: "ترتیب مرتب" }]} />
        <Btn variant="primary" onClick={() => setK((x) => Math.min(values.length, x + 1))} disabled={k >= values.length}>➕ درج بعدی ({k < values.length ? fa(values[k]) : "—"})</Btn>
        <Btn onClick={() => setK(values.length)} disabled={k >= values.length}>⏭ همه</Btn>
        <Btn onClick={() => setFind(values[Math.floor(Math.random() * k)] ?? null)} disabled={!k}>🔎 جست‌وجوی تصادفی</Btn>
        <Btn onClick={() => { setK(0); setFind(null); }}>↺</Btn>
      </div>
      <div className="overflow-x-auto rounded-xl bg-surface-2 p-2" dir="ltr">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[480px]">
          {edges.map((e, i) => (
            <line key={i} x1={X(e.x1)} y1={Y(e.y1)} x2={X(e.x2)} y2={Y(e.y2)} stroke="var(--muted)" strokeWidth={1.5} />
          ))}
          {nodes.map((n) => {
            const onPath = path.includes(n.v);
            return (
              <motion.g key={n.v} initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} style={{ originX: `${X(n.x)}px`, originY: `${Y(n.y)}px` }}>
                <circle cx={X(n.x)} cy={Y(n.y)} r={16} fill={onPath ? (n.v === find ? "#059669" : "var(--accent)") : "var(--surface)"} stroke="var(--accent)" strokeWidth={2} />
                <text x={X(n.x)} y={Y(n.y) + 4} textAnchor="middle" fontSize={12} fontWeight={700} fill={onPath ? "#fff" : "var(--ink)"}>{n.v}</text>
              </motion.g>
            );
          })}
        </svg>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-3 text-center text-sm">
        <div className="rounded-xl bg-surface-2 p-2"><div className="text-xs text-muted">تعداد گره</div><b className="text-lg">{fa(k)}</b></div>
        <div className="rounded-xl bg-surface-2 p-2"><div className="text-xs text-muted">ارتفاع درخت</div><b className={`text-lg ${h > 6 ? "text-rose-500" : ""}`}>{fa(h)}</b></div>
        <div className="rounded-xl bg-surface-2 p-2"><div className="text-xs text-muted">ارتفاع درخت متوازن</div><b className="text-lg">{fa(k ? Math.ceil(Math.log2(k + 1)) : 0)}</b></div>
      </div>
      {find !== null && <div className="mt-2 text-sm">جست‌وجوی {fa(find)}: {fa(path.length)} مقایسه ({path.map(fa).join(" ← ")})</div>}
      {order === "sorted" && k > 5 && <p className="mt-2 text-sm leading-7 text-rose-500">با ورودی مرتب، درخت به یک لیست پیوندی تبدیل شد و جست‌وجو O(n) شد. درخت‌های AVL با چرخش جلوی این را می‌گیرند.</p>}
    </DemoFrame>
  );
}

/* =====================================================================
   GraphSearchDemo (bfs | dijkstra)
   ===================================================================== */
const GNODES: Record<string, { x: number; y: number; fa: string }> = {
  S: { x: 60, y: 150, fa: "شروع" },
  A: { x: 200, y: 60, fa: "A" },
  B: { x: 200, y: 240, fa: "B" },
  C: { x: 350, y: 60, fa: "C" },
  D: { x: 350, y: 240, fa: "D" },
  E: { x: 480, y: 150, fa: "E" },
  F: { x: 600, y: 150, fa: "پایان" },
};
const GEDGES: [string, string, number][] = [
  ["S", "A", 6], ["S", "B", 2], ["B", "A", 3], ["A", "C", 1], ["B", "D", 5], ["C", "E", 4], ["D", "E", 1], ["C", "F", 9], ["E", "F", 2],
];

type GFrame = { visited: string[]; frontier: string[]; current?: string; dist?: Record<string, number>; parent: Record<string, string>; note: string; done?: boolean };

function bfsFrames(): GFrame[] {
  const adj: Record<string, string[]> = {};
  GEDGES.forEach(([a, b]) => ((adj[a] ??= []).push(b), (adj[b] ??= []).push(a)));
  const q = ["S"], seen = new Set(["S"]), parent: Record<string, string> = {}, out: GFrame[] = [];
  out.push({ visited: [], frontier: [...q], parent: {}, note: "شروع را در صف می‌گذاریم" });
  while (q.length) {
    const cur = q.shift()!;
    for (const nb of adj[cur].sort()) if (!seen.has(nb)) { seen.add(nb); parent[nb] = cur; q.push(nb); }
    out.push({ visited: [...seen].filter((x) => !q.includes(x)), frontier: [...q], current: cur, parent: { ...parent }, note: `${GNODES[cur].fa} را از سر صف برداشتیم و همسایه‌های دیده‌نشده‌اش را ته صف گذاشتیم` });
    if (cur === "F") { out.push({ visited: [...seen], frontier: [], current: "F", parent: { ...parent }, note: "به مقصد رسیدیم: کوتاه‌ترین مسیر از نظر «تعداد یال»", done: true }); break; }
  }
  return out;
}

function dijkstraFrames(): GFrame[] {
  const adj: Record<string, [string, number][]> = {};
  GEDGES.forEach(([a, b, w]) => ((adj[a] ??= []).push([b, w]), (adj[b] ??= []).push([a, w])));
  const dist: Record<string, number> = Object.fromEntries(Object.keys(GNODES).map((k) => [k, Infinity]));
  dist.S = 0;
  const done = new Set<string>(), parent: Record<string, string> = {}, out: GFrame[] = [];
  out.push({ visited: [], frontier: ["S"], dist: { ...dist }, parent: {}, note: "هزینه‌ی همه‌ی گره‌ها بی‌نهایت، به‌جز شروع که صفر است" });
  while (done.size < Object.keys(GNODES).length) {
    const cur = Object.keys(dist).filter((k) => !done.has(k)).sort((a, b) => dist[a] - dist[b])[0];
    if (dist[cur] === Infinity) break;
    done.add(cur);
    const upd: string[] = [];
    for (const [nb, w] of adj[cur]) if (!done.has(nb) && dist[cur] + w < dist[nb]) { dist[nb] = dist[cur] + w; parent[nb] = cur; upd.push(`${GNODES[nb].fa}=${fa(dist[nb])}`); }
    out.push({ visited: [...done], frontier: Object.keys(dist).filter((k) => !done.has(k) && dist[k] < Infinity), current: cur, dist: { ...dist }, parent: { ...parent }, note: `ارزان‌ترین گره‌ی پردازش‌نشده: ${GNODES[cur].fa} (${fa(dist[cur])}). ${upd.length ? "به‌روزرسانی: " + upd.join("، ") : "همسایه‌ای ارزان‌تر نشد"}` });
    if (cur === "F") { out.push({ visited: [...done], frontier: [], current: "F", dist: { ...dist }, parent: { ...parent }, note: `کوتاه‌ترین مسیر وزن‌دار با هزینه‌ی ${fa(dist.F)} پیدا شد`, done: true }); break; }
  }
  return out;
}

export function GraphSearchDemo({ algorithm = "bfs" }: { algorithm?: "bfs" | "dijkstra" }) {
  const frames = useMemo(() => (algorithm === "dijkstra" ? dijkstraFrames() : bfsFrames()), [algorithm]);
  const [k, setK] = useState(0);
  const [play, setPlay] = useState(false);
  const f = frames[Math.min(k, frames.length - 1)];
  const end = k >= frames.length - 1;
  useTicker(play && !end, 1100, () => setK((x) => x + 1));

  const path: string[] = [];
  if (f.done) { let n: string | undefined = "F"; while (n) { path.unshift(n); n = f.parent[n]; } }
  const onPath = (a: string, b: string) => path.some((p, i) => (p === a && path[i + 1] === b) || (p === b && path[i + 1] === a));

  return (
    <DemoFrame title={algorithm === "dijkstra" ? "الگوریتم دایکسترا روی گراف وزن‌دار" : "جست‌وجوی سطح اول (BFS) با صف"} hint="قدم‌به‌قدم جلو برو">
      <div className="mb-4 flex flex-wrap gap-2">
        <Btn variant="primary" onClick={() => setPlay((p) => !p)} disabled={end}>{play ? "⏸ توقف" : "▶ پخش"}</Btn>
        <Btn onClick={() => setK((x) => Math.min(frames.length - 1, x + 1))} disabled={end}>⏭ یک قدم</Btn>
        <Btn onClick={() => { setK(0); setPlay(false); }}>↺ از نو</Btn>
      </div>
      <div className="grid gap-4 lg:grid-cols-[1fr_15rem]">
        <div className="overflow-x-auto rounded-xl bg-surface-2 p-2" dir="ltr">
          <svg viewBox="0 0 660 300" className="w-full min-w-[480px]">
            {GEDGES.map(([a, b, w]) => {
              const A = GNODES[a], B = GNODES[b], hot = onPath(a, b);
              return (
                <g key={a + b}>
                  <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke={hot ? "#059669" : "var(--muted)"} strokeWidth={hot ? 5 : 1.5} strokeOpacity={hot ? 1 : 0.6} />
                  {algorithm === "dijkstra" && (
                    <g>
                      <circle cx={(A.x + B.x) / 2} cy={(A.y + B.y) / 2} r={11} fill="var(--surface)" stroke="var(--line)" />
                      <text x={(A.x + B.x) / 2} y={(A.y + B.y) / 2 + 4} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--ink)">{w}</text>
                    </g>
                  )}
                </g>
              );
            })}
            {Object.entries(GNODES).map(([id, n]) => {
              const isCur = f.current === id, vis = f.visited.includes(id), fr = f.frontier.includes(id);
              const fill = path.includes(id) ? "#059669" : isCur ? "var(--accent)" : vis ? "#64748b" : fr ? "#ca8a04" : "var(--surface)";
              return (
                <g key={id}>
                  <motion.circle cx={n.x} cy={n.y} animate={{ r: isCur ? 26 : 22 }} fill={fill} stroke="var(--accent)" strokeWidth={2} />
                  <text x={n.x} y={n.y + 4} textAnchor="middle" fontSize={12} fontWeight={800} fill={fill === "var(--surface)" ? "var(--ink)" : "#fff"}>{n.fa}</text>
                  {f.dist && (
                    <text x={n.x} y={n.y - 32} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--accent)">{f.dist[id] === Infinity ? "∞" : f.dist[id]}</text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
        <div className="space-y-3 text-sm">
          <div className="rounded-xl bg-surface-2 p-3">
            <div className="mb-1 text-xs font-bold text-muted">{algorithm === "dijkstra" ? "گره‌های در انتظار" : "صف (اول ← آخر)"}</div>
            <div className="flex min-h-8 flex-wrap gap-1" dir="ltr">
              <AnimatePresence>
                {f.frontier.map((x) => (
                  <motion.span key={x} layout initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="rounded-md bg-[#ca8a04] px-2 py-1 text-xs font-bold text-white">{GNODES[x].fa}</motion.span>
                ))}
              </AnimatePresence>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 text-xs text-muted">
            <span><span className="ml-1 inline-block h-2.5 w-2.5 rounded-full bg-accent" />در حال پردازش</span>
            <span><span className="ml-1 inline-block h-2.5 w-2.5 rounded-full bg-[#ca8a04]" />در انتظار</span>
            <span><span className="ml-1 inline-block h-2.5 w-2.5 rounded-full bg-[#64748b]" />پردازش‌شده</span>
            <span><span className="ml-1 inline-block h-2.5 w-2.5 rounded-full bg-[#059669]" />مسیر نهایی</span>
          </div>
          {f.done && <div className="rounded-xl bg-emerald-500/10 p-3 font-bold">مسیر: {path.map((p) => GNODES[p].fa).join(" ← ")}</div>}
        </div>
      </div>
      <div className="mt-3 min-h-6 text-sm font-bold leading-7">{f.note}</div>
      {algorithm === "bfs" && f.done && <p className="mt-1 text-xs text-muted">BFS وزن یال‌ها را نمی‌بیند؛ برای کمترین هزینه‌ی وزن‌دار باید دایکسترا را به کار برد.</p>}
    </DemoFrame>
  );
}

/* =====================================================================
   KnapsackDemo
   ===================================================================== */
const ITEMS = [
  { name: "گیتار", w: 1, v: 1500 },
  { name: "اسپیکر", w: 4, v: 3000 },
  { name: "لپ‌تاپ", w: 3, v: 2000 },
  { name: "گوشی", w: 1, v: 2000 },
];
const CAP = 4;

export function KnapsackDemo() {
  const cells = ITEMS.length * CAP;
  const [k, setK] = useState(0);
  const [play, setPlay] = useState(false);
  useTicker(play && k < cells, 700, () => setK((x) => x + 1));

  const grid = useMemo(() => {
    const g: number[][] = ITEMS.map(() => Array(CAP + 1).fill(0));
    ITEMS.forEach((it, i) => {
      for (let c = 1; c <= CAP; c++) {
        const prev = i > 0 ? g[i - 1][c] : 0;
        const take = it.w <= c ? it.v + (i > 0 ? g[i - 1][c - it.w] : 0) : 0;
        g[i][c] = Math.max(prev, take);
      }
    });
    return g;
  }, []);
  const cur = k > 0 ? { i: Math.floor((k - 1) / CAP), c: ((k - 1) % CAP) + 1 } : null;
  const shown = (i: number, c: number) => i * CAP + c <= k;
  const explain = (() => {
    if (!cur) return "هر خانه یعنی: «با همین کالاها و این ظرفیت، بیشترین ارزش چقدر است؟»";
    const { i, c } = cur, it = ITEMS[i];
    const prev = i > 0 ? grid[i - 1][c] : 0;
    if (it.w > c) return `${it.name} (${fa(it.w)} کیلو) در ظرفیت ${fa(c)} جا نمی‌شود ← همان مقدار بالایی: ${num(prev)}`;
    const rest = i > 0 ? grid[i - 1][c - it.w] : 0;
    return `max( بالایی = ${num(prev)} ، ${it.name} ${num(it.v)} + بهترین برای ${fa(c - it.w)} کیلوی باقی‌مانده ${num(rest)} ) = ${num(grid[i][c])}`;
  })();

  return (
    <DemoFrame title="کوله‌پشتی با برنامه‌نویسی پویا" hint={`ظرفیت کوله: ${fa(CAP)} کیلو`}>
      <div className="mb-4 flex flex-wrap gap-2">
        <Btn variant="primary" onClick={() => setPlay((p) => !p)} disabled={k >= cells}>{play ? "⏸ توقف" : "▶ پر کردن جدول"}</Btn>
        <Btn onClick={() => setK((x) => Math.min(cells, x + 1))} disabled={k >= cells}>⏭ خانه‌ی بعدی</Btn>
        <Btn onClick={() => { setK(0); setPlay(false); }}>↺ از نو</Btn>
      </div>
      <div className="overflow-x-auto">
        <table className="no-prose w-full border-collapse text-center text-sm">
          <thead>
            <tr>
              <th className="p-2 text-start">کالا (وزن، ارزش)</th>
              {Array.from({ length: CAP }, (_, c) => <th key={c} className="p-2 text-muted">{fa(c + 1)} کیلو</th>)}
            </tr>
          </thead>
          <tbody>
            {ITEMS.map((it, i) => (
              <tr key={i} className="border-t border-line">
                <td className="p-2 text-start font-bold">{it.name} <span className="text-xs font-normal text-muted">({fa(it.w)} کیلو · {num(it.v)} دلار)</span></td>
                {Array.from({ length: CAP }, (_, c0) => {
                  const c = c0 + 1, isCur = cur?.i === i && cur?.c === c;
                  const isSrc = cur && ((cur.i - 1 === i && cur.c === c) || (cur.i - 1 === i && cur.c - ITEMS[cur.i].w === c && ITEMS[cur.i].w <= cur.c));
                  return (
                    <td key={c} className="p-1">
                      <motion.div animate={{ scale: isCur ? 1.08 : 1 }} className={`rounded-lg px-2 py-2 font-mono font-bold ${isCur ? "bg-accent text-white" : isSrc ? "bg-amber-400/30 ring-2 ring-amber-500" : shown(i, c) ? "bg-surface-2" : "border border-dashed border-line text-transparent"}`}>
                        ${num(grid[i][c])}
                      </motion.div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-3 rounded-xl bg-surface-2 p-3 text-sm leading-7" dir="auto">{explain}</div>
      {k >= cells && <p className="mt-2 text-sm font-bold text-emerald-600">جواب: خانه‌ی پایین‌سمت‌چپ ← ${num(grid[ITEMS.length - 1][CAP])} (گوشی + لپ‌تاپ)</p>}
    </DemoFrame>
  );
}

/* =====================================================================
   KNNDemo
   ===================================================================== */
type Pt = { x: number; y: number; c: 0 | 1 };
const SEED: Pt[] = [
  [20, 25, 0], [28, 40, 0], [15, 55, 0], [35, 30, 0], [30, 65, 0], [22, 72, 0], [42, 48, 0],
  [70, 60, 1], [78, 45, 1], [65, 80, 1], [85, 70, 1], [60, 50, 1], [75, 30, 1], [55, 70, 1],
].map(([x, y, c]) => ({ x, y, c: c as 0 | 1 }));
const CLS = [
  { name: "پرتقال", color: "#ea580c" },
  { name: "گریپ‌فروت", color: "#e11d48" },
];

export function KNNDemo() {
  const [q, setQ] = useState<{ x: number; y: number }>({ x: 48, y: 52 });
  const [kk, setKk] = useState(3);
  const ranked = SEED.map((p) => ({ ...p, d: Math.hypot(p.x - q.x, p.y - q.y) })).sort((a, b) => a.d - b.d);
  const near = ranked.slice(0, kk);
  const votes = [0, 1].map((c) => near.filter((p) => p.c === c).length);
  const win = votes[0] === votes[1] ? -1 : votes[0] > votes[1] ? 0 : 1;
  const onClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setQ({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  };
  return (
    <DemoFrame title="k-نزدیک‌ترین همسایه" hint="روی صفحه کلیک کن تا میوه‌ی ناشناس را جابه‌جا کنی">
      <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
        <span>k =</span>
        {[1, 3, 5, 7].map((v) => (
          <button key={v} onClick={() => setKk(v)} className={`h-8 w-8 rounded-lg border font-bold ${kk === v ? "border-accent bg-accent text-white" : "border-line"}`}>{fa(v)}</button>
        ))}
        <span className="text-xs text-muted">محور افقی: اندازه · محور عمودی: قرمزی</span>
      </div>
      <div className="grid gap-4 md:grid-cols-[1fr_14rem]">
        <svg viewBox="0 0 100 100" className="aspect-square w-full cursor-crosshair rounded-xl bg-surface-2" onClick={onClick}>
          {near.map((p, i) => (
            <motion.line key={`${p.x}-${p.y}`} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: i * 0.05 }} x1={q.x} y1={q.y} x2={p.x} y2={p.y} stroke="var(--accent)" strokeWidth={0.5} strokeDasharray="1.5 1" />
          ))}
          {near.length > 0 && <circle cx={q.x} cy={q.y} r={near[near.length - 1].d} fill="var(--accent)" fillOpacity={0.06} stroke="var(--accent)" strokeOpacity={0.3} strokeWidth={0.3} />}
          {SEED.map((p) => (
            <circle key={`${p.x}-${p.y}`} cx={p.x} cy={p.y} r={near.some((n) => n.x === p.x && n.y === p.y) ? 3 : 2.3} fill={CLS[p.c].color} stroke="var(--surface)" strokeWidth={0.6} />
          ))}
          <motion.g animate={{ x: q.x, y: q.y }} transition={{ type: "spring", stiffness: 200, damping: 20 }}>
            <circle r={3.2} fill={win < 0 ? "var(--muted)" : CLS[win].color} stroke="var(--ink)" strokeWidth={0.8} />
            <text y={1.3} textAnchor="middle" fontSize={3.5} fontWeight={800} fill="#fff">?</text>
          </motion.g>
        </svg>
        <div className="space-y-2 text-sm">
          {CLS.map((c, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full" style={{ background: c.color }} />
              <span className="flex-1">{c.name}</span>
              <b>{fa(votes[i])} رأی</b>
            </div>
          ))}
          <div className="rounded-xl bg-surface-2 p-3 font-bold">
            پیش‌بینی: {win < 0 ? "تساوی! یک k فرد انتخاب کن" : CLS[win].name}
          </div>
          <div className="text-xs leading-6 text-muted">
            فاصله‌ها (فیثاغورس):
            <div dir="ltr" className="font-mono">{near.map((p) => p.d.toFixed(1)).join(", ")}</div>
          </div>
        </div>
      </div>
    </DemoFrame>
  );
}
