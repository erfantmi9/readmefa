"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { DemoFrame, Btn, Seg } from "./shared";
import { fa } from "@/lib/fa";

type Level = "rc" | "si" | "ser";
type Scenario = "lost" | "skew";
type Step = { t: 1 | 2; text: string; code: string };

const SCENARIOS: Record<Scenario, { title: string; desc: string; steps: Step[]; outcome: Record<Level, { ok: boolean; text: string; abortAt?: number }> }> = {
  lost: {
    title: "بروزرسانی گمشده (lost update)",
    desc: "دو کاربر هم‌زمان شمارنده‌ی لایک را که ۴۲ است یکی زیاد می‌کنند. جواب درست ۴۴ است.",
    steps: [
      { t: 1, text: "مقدار را می‌خواند: ۴۲", code: "SELECT likes → 42" },
      { t: 2, text: "مقدار را می‌خواند: ۴۲", code: "SELECT likes → 42" },
      { t: 1, text: "۴۲+۱ را می‌نویسد", code: "UPDATE likes = 43" },
      { t: 1, text: "COMMIT", code: "COMMIT" },
      { t: 2, text: "۴۲+۱ را می‌نویسد", code: "UPDATE likes = 43" },
      { t: 2, text: "COMMIT", code: "COMMIT" },
    ],
    outcome: {
      rc: { ok: false, text: "نتیجه ۴۳ شد! نوشتن T1 زیر نوشتن T2 گم شد. Read Committed جلوی این را نمی‌گیرد." },
      si: { ok: true, abortAt: 4, text: "پایگاه‌داده‌هایی مثل PostgreSQL در Repeatable Read تشخیص می‌دهند که T2 روی نسخه‌ی کهنه می‌نویسد و T2 را abort می‌کنند. با تکرار T2، نتیجه ۴۴ می‌شود. (همه‌ی دیتابیس‌ها این کار را نمی‌کنند!)" },
      ser: { ok: true, abortAt: 4, text: "در Serializable، تراکنش دوم abort می‌شود و بعد از تکرار نتیجه ۴۴ است، انگار تراکنش‌ها پشت سر هم اجرا شده‌اند." },
    },
  },
  skew: {
    title: "انحراف نوشتن (write skew)",
    desc: "قانون: همیشه حداقل یک پزشک کشیک باشد. آلیس و باب هر دو کشیک‌اند و هم‌زمان درخواست مرخصی می‌دهند.",
    steps: [
      { t: 1, text: "آلیس: چند نفر کشیک‌اند؟ ۲ ✓", code: "SELECT count(*) WHERE on_call → 2" },
      { t: 2, text: "باب: چند نفر کشیک‌اند؟ ۲ ✓", code: "SELECT count(*) WHERE on_call → 2" },
      { t: 1, text: "آلیس خودش را از کشیک خارج می‌کند", code: "UPDATE doctors SET on_call=false WHERE name='Alice'" },
      { t: 2, text: "باب خودش را از کشیک خارج می‌کند", code: "UPDATE doctors SET on_call=false WHERE name='Bob'" },
      { t: 1, text: "COMMIT", code: "COMMIT" },
      { t: 2, text: "COMMIT", code: "COMMIT" },
    ],
    outcome: {
      rc: { ok: false, text: "هیچ پزشکی کشیک نیست! هر تراکنش ردیف متفاوتی را عوض کرد، پس هیچ تعارض مستقیمی دیده نشد." },
      si: { ok: false, text: "حتی Snapshot Isolation هم کمکی نکرد: هر دو تراکنش روی snapshot خودشان «۲ نفر» دیدند و ردیف‌های متفاوتی نوشتند. write skew فقط با Serializable (یا قفل صریح FOR UPDATE) حل می‌شود." },
      ser: { ok: true, abortAt: 5, text: "Serializable Snapshot Isolation می‌بیند که فرضی که T2 بر اساسش تصمیم گرفته (۲ نفر کشیک‌اند) دیگر درست نیست و T2 را موقع commit abort می‌کند. باب کشیک می‌ماند ✓" },
    },
  },
};

export function IsolationDemo() {
  const [scenario, setScenario] = useState<Scenario>("lost");
  const [level, setLevel] = useState<Level>("rc");
  const [step, setStep] = useState(0);
  const sc = SCENARIOS[scenario];
  const out = sc.outcome[level];
  const done = step >= sc.steps.length || (out.abortAt !== undefined && step > out.abortAt);
  const reset = () => setStep(0);

  return (
    <DemoFrame title="سطوح ایزولیشن در عمل" hint="سناریو و سطح ایزولیشن را انتخاب کن و قدم‌به‌قدم جلو برو">
      <div className="mb-3 flex flex-wrap gap-2">
        <Seg value={scenario} onChange={(v) => { setScenario(v); reset(); }} options={[{ value: "lost", label: "Lost update" }, { value: "skew", label: "Write skew" }]} />
        <Seg value={level} onChange={(v) => { setLevel(v); reset(); }} options={[{ value: "rc", label: "Read Committed" }, { value: "si", label: "Snapshot" }, { value: "ser", label: "Serializable" }]} />
      </div>
      <p className="mb-4 text-sm leading-7 text-muted"><b className="text-ink">{sc.title}:</b> {sc.desc}</p>

      <div className="grid grid-cols-2 gap-3">
        {[1, 2].map((t) => (
          <div key={t} className="rounded-xl bg-surface-2 p-2 text-center text-sm font-extrabold" style={{ color: t === 1 ? "#0284c7" : "#f97316" }}>
            تراکنش T{fa(t)} {t === 1 ? "(آلیس)" : "(باب)"}
          </div>
        ))}
        {sc.steps.map((s, i) => {
          const aborted = out.abortAt !== undefined && i === out.abortAt && step > i;
          const visible = i < step;
          return [1, 2].map((col) => (
            <div key={`${i}-${col}`} className="min-h-12">
              <AnimatePresence>
                {visible && s.t === col && (
                  <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                    className={`rounded-xl border px-3 py-2 text-sm ${aborted ? "border-rose-500 bg-rose-500/10" : "border-line bg-surface"}`}>
                    <div className="font-bold">{fa(i + 1)}. {aborted ? "❌ ABORT — " : ""}{s.text}</div>
                    <div className="mt-0.5 font-mono text-[11px] text-muted" dir="ltr">{s.code}</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ));
        })}
      </div>

      <div className="mt-4 flex gap-2">
        <Btn variant="primary" onClick={() => setStep((s) => s + 1)} disabled={done}>▶ قدم بعدی</Btn>
        <Btn onClick={() => setStep(sc.steps.length)} disabled={done}>⏭ تا آخر</Btn>
        <Btn onClick={reset}>↺ از نو</Btn>
      </div>
      <AnimatePresence>
        {done && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className={`mt-4 rounded-xl border-2 p-4 leading-7 ${out.ok ? "border-emerald-500 bg-emerald-500/10" : "border-rose-500 bg-rose-500/10"}`}>
            <b>{out.ok ? "✅ ناهنجاری جلوگیری شد" : "🐞 ناهنجاری رخ داد"}</b> — {out.text}
          </motion.div>
        )}
      </AnimatePresence>
    </DemoFrame>
  );
}
