"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { DemoFrame, Btn } from "./shared";
import { fa } from "@/lib/fa";

const AI_TASKS = ["اسکلت پروژه و پوشه‌ها", "صفحه‌ی لاگین و فرم‌ها", "عملیات CRUD اصلی", "استایل و ظاهر اولیه", "مسیر خوش‌بینانه (happy path)", "اتصال ساده به دیتابیس", "API های اصلی"];
const HUMAN_TASKS = [
  { t: "حالت‌های مرزی (edge cases)", w: 5 },
  { t: "مدیریت خطا و پیام‌های درست", w: 4 },
  { t: "امنیت: احراز هویت، تزریق، رازها", w: 6 },
  { t: "کارایی زیر بار واقعی", w: 4 },
  { t: "یکپارچگی با سیستم‌های موجود", w: 5 },
  { t: "تست‌های خودکار قابل‌اعتماد", w: 3 },
  { t: "استقرار، مانیتورینگ و نگهداشت", w: 3 },
];
const TOTAL_HUMAN = HUMAN_TASKS.reduce((s, x) => s + x.w, 0);

export function SeventyPercentDemo() {
  const [aiDone, setAiDone] = useState(0);
  const [running, setRunning] = useState(false);
  const [human, setHuman] = useState<Set<number>>(new Set());
  const [hours, setHours] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);

  const start = () => {
    setRunning(true);
    timer.current = setInterval(() => {
      setAiDone((d) => {
        if (d + 1 >= AI_TASKS.length) { if (timer.current) clearInterval(timer.current); setRunning(false); }
        return d + 1;
      });
      setHours((h) => h + 0.5);
    }, 380);
  };

  const fix = (i: number) => {
    setHuman((s) => new Set(s).add(i));
    setHours((h) => h + HUMAN_TASKS[i].w * 2);
  };

  const humanDone = [...human].reduce((s, i) => s + HUMAN_TASKS[i].w, 0);
  const progress = (aiDone / AI_TASKS.length) * 70 + (humanDone / TOTAL_HUMAN) * 30;
  const aiFinished = aiDone >= AI_TASKS.length;

  return (
    <DemoFrame title="مشکل ۷۰ درصد" hint="اول با AI شروع کن، بعد ببین ۳۰ درصد آخر چقدر طول می‌کشد">
      <div className="mb-2 flex items-center justify-between text-sm">
        <span className="font-bold">پیشرفت پروژه: {fa(Math.round(progress))}٪</span>
        <span className="text-muted">زمان صرف‌شده: <b className="text-ink">{fa(hours)}</b> ساعت</span>
      </div>
      <div className="relative h-6 overflow-hidden rounded-full bg-surface-2" dir="ltr">
        <motion.div animate={{ width: `${Math.min(progress, 70)}%` }} transition={{ duration: 0.35 }} className="absolute inset-y-0 left-0 bg-gradient-to-r from-sky-500 to-blue-500" />
        <motion.div animate={{ width: `${Math.max(0, progress - 70)}%` }} transition={{ duration: 0.5 }} className="absolute inset-y-0 bg-gradient-to-r from-emerald-500 to-teal-500" style={{ left: "70%" }} />
        <div className="absolute inset-y-0 left-[70%] w-0.5 bg-ink/50" />
      </div>
      <div className="mt-1 flex justify-between text-[11px] text-muted" dir="ltr"><span>0%</span><span className="ml-[40%]">70% ← AI</span><span>100%</span></div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-sky-500/30 bg-sky-500/5 p-4">
          <div className="mb-3 flex items-center justify-between">
            <div className="font-extrabold">🤖 کار AI (سریع)</div>
            <Btn variant="primary" onClick={start} disabled={running || aiFinished}>▶ شروع با AI</Btn>
          </div>
          <ul className="space-y-1.5">
            {AI_TASKS.map((t, i) => (
              <li key={i} className={`flex items-center gap-2 text-sm transition ${i < aiDone ? "" : "opacity-40"}`}>
                <span className={`grid h-5 w-5 place-items-center rounded-full text-[10px] ${i < aiDone ? "bg-sky-500 text-white" : "border border-line"}`}>{i < aiDone ? "✓" : ""}</span>{t}
              </li>
            ))}
          </ul>
        </div>
        <div className={`rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4 transition ${aiFinished ? "" : "opacity-50"}`}>
          <div className="mb-3 font-extrabold">🧑‍💻 ۳۰ درصد آخر (کار مهندس)</div>
          <ul className="space-y-1.5">
            {HUMAN_TASKS.map((x, i) => (
              <li key={i} className="flex items-center justify-between gap-2 text-sm">
                <span className={human.has(i) ? "line-through opacity-60" : ""}>{x.t}</span>
                {human.has(i) ? (
                  <span className="text-emerald-600">✓ {fa(x.w * 2)} ساعت</span>
                ) : (
                  <button disabled={!aiFinished} onClick={() => fix(i)} className="rounded-lg border border-line bg-surface px-2 py-0.5 text-xs hover:bg-surface-2 disabled:opacity-40">حلش کن</button>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <AnimatePresence>
        {aiFinished && human.size === 0 && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 rounded-xl bg-amber-500/10 p-3 text-sm leading-7">
            ⚡ در {fa(hours)} ساعت به ۷۰٪ رسیدی و همه‌چیز شبیه یک محصول آماده است. حالا ۳۰ درصد آخر را حل کن و ببین چقدر طول می‌کشد.
          </motion.p>
        )}
        {human.size === HUMAN_TASKS.length && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 rounded-xl bg-emerald-500/10 p-3 text-sm leading-7">
            🎉 تمام شد. ۷۰٪ اول {fa(AI_TASKS.length * 0.5)} ساعت طول کشید و ۳۰٪ آخر {fa(TOTAL_HUMAN * 2)} ساعت. پیام کتاب همین است: AI شروع را سریع می‌کند، ولی
            کیفیت محصول را مهارت مهندس تعیین می‌کند. (اعداد برای تصویرسازی‌اند.)
          </motion.p>
        )}
      </AnimatePresence>
      <div className="mt-3"><Btn onClick={() => { setAiDone(0); setHuman(new Set()); setHours(0); }}>↺ از نو</Btn></div>
    </DemoFrame>
  );
}
