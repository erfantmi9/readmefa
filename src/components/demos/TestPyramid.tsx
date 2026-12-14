"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { DemoFrame, Seg } from "./shared";
import { fa } from "@/lib/fa";

const LEVELS = [
  { id: "e2e", name: "تست End-to-End", share: 10, speed: "کند (ثانیه تا دقیقه)", cost: "بالا", confidence: "خیلی بالا: کل سیستم مثل کاربر واقعی", flaky: "زیاد", ex: "ثبت‌نام → ورود → خرید با مرورگر واقعی (Playwright/Selenium)", color: "#f97316" },
  { id: "int", name: "تست یکپارچگی", share: 20, speed: "متوسط (صدها میلی‌ثانیه)", cost: "متوسط", confidence: "بالا: قطعه‌ها با هم درست کار می‌کنند", flaky: "متوسط", ex: "Repository با یک PostgreSQL واقعی در Testcontainers", color: "#0ea5e9" },
  { id: "unit", name: "تست واحد", share: 70, speed: "خیلی سریع (میلی‌ثانیه)", cost: "پایین", confidence: "منطق یک تابع یا کلاس به‌تنهایی", flaky: "تقریباً هیچ", ex: "calculateDiscount(cart) برای سبد خالی، کد تخفیف نامعتبر و…", color: "#10b981" },
];

export function TestPyramid() {
  const [shape, setShape] = useState<"pyramid" | "cone">("pyramid");
  const [sel, setSel] = useState("unit");
  const order = shape === "pyramid" ? LEVELS : [...LEVELS];
  const shares: Record<string, number> = shape === "pyramid" ? { e2e: 10, int: 20, unit: 70 } : { e2e: 65, int: 25, unit: 10 };
  const total = 500;
  const level = LEVELS.find((l) => l.id === sel)!;
  const suiteMinutes = Math.round((shares.e2e * total * 20 + shares.int * total * 0.5 + shares.unit * total * 0.01) / 100 / 60);

  return (
    <DemoFrame title="هرم تست" hint="روی هر لایه کلیک کن؛ بعد ضدالگوی «بستنی قیفی» را ببین">
      <div className="mb-4">
        <Seg value={shape} onChange={setShape} options={[{ value: "pyramid", label: "هرم سالم" }, { value: "cone", label: "بستنی قیفی (ضدالگو)" }]} />
      </div>
      <div className="grid items-center gap-6 md:grid-cols-2">
        <div className="flex flex-col items-center gap-1.5">
          {order.map((l, i) => {
            const pyramidW = [38, 66, 100][i];
            const coneW = [100, 66, 38][i];
            return (
              <motion.button key={l.id} onClick={() => setSel(l.id)} animate={{ width: `${shape === "pyramid" ? pyramidW : coneW}%` }}
                transition={{ type: "spring", stiffness: 120, damping: 16 }}
                className={`rounded-xl px-3 py-4 text-center font-bold text-white shadow-md transition ${sel === l.id ? "ring-4 ring-offset-2 ring-offset-[var(--surface)]" : "opacity-85 hover:opacity-100"}`}
                style={{ background: l.color, ["--tw-ring-color" as string]: l.color }}>
                {l.name}
                <div className="text-xs font-normal opacity-90">{fa(shares[l.id])}٪ تست‌ها · {fa(Math.round((shares[l.id] / 100) * total))} تست</div>
              </motion.button>
            );
          })}
          <div className="mt-3 text-sm text-muted">
            زمان اجرای کل {fa(total)} تست: <b className={suiteMinutes > 30 ? "text-rose-500" : "text-emerald-600"}>حدود {fa(suiteMinutes)} دقیقه</b>
          </div>
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={sel} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
            className="rounded-2xl border-2 p-5" style={{ borderColor: level.color }}>
            <div className="mb-3 text-lg font-extrabold" style={{ color: level.color }}>{level.name}</div>
            <dl className="space-y-2 text-sm leading-7">
              {[["سرعت", level.speed], ["هزینه‌ی نوشتن و نگهداری", level.cost], ["چه اطمینانی می‌دهد", level.confidence], ["شکنندگی (flaky)", level.flaky], ["مثال", level.ex]].map(([k, v]) => (
                <div key={k} className="flex gap-2"><dt className="w-28 shrink-0 font-bold">{k}:</dt><dd className="text-muted">{v}</dd></div>
              ))}
            </dl>
          </motion.div>
        </AnimatePresence>
      </div>
      {shape === "cone" && (
        <p className="mt-4 rounded-xl bg-rose-500/10 p-3 text-sm leading-7">
          🍦 وقتی بیشتر تست‌ها E2E باشند، اجرای تست‌ها کند و شکننده می‌شود و پیدا کردن علت خطا سخت است. تیم کم‌کم تست‌ها را نادیده می‌گیرد. (زمان‌ها تقریبی‌اند.)
        </p>
      )}
    </DemoFrame>
  );
}
