"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { DemoFrame } from "./shared";

type Level = { id: string; name: string; en: string; scope: string; focus: string[]; signal: string; track: "ic" | "mgr" | "both" };

const LEVELS: Level[] = [
  { id: "jr", name: "مهندس تازه‌کار", en: "Junior", track: "both", scope: "یک تسک مشخص", focus: ["یاد گرفتن کدبیس و ابزارها", "پرسیدن سؤال خوب", "تحویل تسک‌های کوچک با کیفیت"], signal: "با راهنمایی، تسک‌های تعریف‌شده را درست تمام می‌کند." },
  { id: "mid", name: "مهندس", en: "Mid-level", track: "both", scope: "یک فیچر", focus: ["کار مستقل روی فیچر کامل", "تست و کد خوانا", "بازبینی کد دیگران"], signal: "بدون نظارت دائمی یک فیچر را از صفر تا پروداکشن می‌برد." },
  { id: "sr", name: "مهندس ارشد", en: "Senior", track: "both", scope: "یک سیستم یا سرویس", focus: ["طراحی فنی و انتخاب بده‌بستان‌ها", "منتورینگ", "کاهش ریسک پروژه"], signal: "مسئله‌های مبهم را به کار قابل انجام تبدیل می‌کند و تیم را بهتر می‌کند." },
  { id: "staff", name: "Staff Engineer", en: "Staff", track: "ic", scope: "چند تیم", focus: ["جهت‌دهی فنی بین تیم‌ها", "حل مشکلات سخت و مشترک", "نوشتن RFC و استاندارد"], signal: "تأثیرش از طریق تیم‌های دیگر دیده می‌شود، نه فقط کد خودش." },
  { id: "principal", name: "Principal Engineer", en: "Principal", track: "ic", scope: "کل سازمان", focus: ["استراتژی فنی بلندمدت", "تصمیم‌های معماری بزرگ", "ساختن فرهنگ مهندسی"], signal: "مسیر فنی شرکت را برای سال‌های آینده شکل می‌دهد." },
  { id: "em", name: "مدیر مهندسی", en: "Engineering Manager", track: "mgr", scope: "یک یا چند تیم (آدم‌ها)", focus: ["استخدام و رشد افراد", "اولویت‌بندی و تحویل", "سلامت تیم و ارتباطات"], signal: "موفقیتش موفقیت تیم است، نه کد خودش." },
  { id: "dir", name: "مدیر ارشد / Director", en: "Director", track: "mgr", scope: "یک دپارتمان", focus: ["ساختار سازمانی", "بودجه و برنامه‌ریزی", "هم‌راستایی با کسب‌وکار"], signal: "سازمانی می‌سازد که بدون او هم خوب کار کند." },
];

export function CareerLadder() {
  const [sel, setSel] = useState("sr");
  const l = LEVELS.find((x) => x.id === sel)!;
  const shared = LEVELS.filter((x) => x.track === "both");
  const ic = LEVELS.filter((x) => x.track === "ic");
  const mgr = LEVELS.filter((x) => x.track === "mgr");

  const Rung = ({ x, i }: { x: Level; i: number }) => (
    <motion.button
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: i * 0.08 }}
      onClick={() => setSel(x.id)}
      className={`w-full rounded-xl border-2 px-3 py-2.5 text-center transition ${sel === x.id ? "border-accent bg-accent text-white shadow-lg" : "border-line bg-surface hover:border-accent/60"}`}
    >
      <div className="text-sm font-extrabold">{x.name}</div>
      <div className={`text-[11px] ${sel === x.id ? "text-white/80" : "text-muted"}`}>{x.en}</div>
    </motion.button>
  );

  return (
    <DemoFrame title="نردبان شغلی مهندس نرم‌افزار" hint="روی هر سطح کلیک کن">
      <div className="grid gap-6 md:grid-cols-[1.1fr_1fr]">
        <div className="flex flex-col gap-2">
          {[1, 0].map((r) => (
            <div key={r} className="grid grid-cols-2 gap-3">
              <Rung x={ic[r]} i={4 - r} />
              <Rung x={mgr[r]} i={4 - r} />
            </div>
          ))}
          <div className="grid grid-cols-2 gap-3 py-1">
            <div className="text-center text-xs font-bold text-muted">▲ مسیر فنی (IC)</div>
            <div className="text-center text-xs font-bold text-muted">▲ مسیر مدیریتی</div>
          </div>
          {[...shared].reverse().map((x, i) => (
            <Rung key={x.id} x={x} i={2 - i} />
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={l.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="rounded-2xl border border-line bg-surface-2 p-5">
            <div className="text-xl font-extrabold">{l.name}</div>
            <div className="mb-4 text-sm text-muted">{l.en}</div>
            <div className="mb-3 text-sm"><b>دامنه‌ی تأثیر:</b> {l.scope}</div>
            <div className="mb-1 text-sm font-bold">تمرکز اصلی:</div>
            <ul className="mb-4 list-disc space-y-1 pr-5 text-sm leading-7">{l.focus.map((f) => <li key={f}>{f}</li>)}</ul>
            <div className="rounded-xl bg-accent-soft p-3 text-sm leading-7"><b>نشانه‌ی آمادگی برای این سطح:</b> {l.signal}</div>
          </motion.div>
        </AnimatePresence>
      </div>
      <p className="mt-4 text-xs text-muted">عنوان‌ها و تعریف‌ها در هر شرکت فرق دارند؛ این یک الگوی رایج است.</p>
    </DemoFrame>
  );
}
