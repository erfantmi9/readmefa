"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { DemoFrame } from "./shared";
import { fa } from "@/lib/fa";

const PARTS = [
  { id: "role", label: "نقش (Role)", score: 10, text: "You are a senior TypeScript engineer who writes secure, well-tested code.", why: "لحن و سطح تخصص جواب را تنظیم می‌کند." },
  { id: "context", label: "زمینه (Context)", score: 22, text: "Context: Next.js 16 app, PostgreSQL via Prisma, auth with NextAuth. Existing User model has id, email, passwordHash.", why: "AI کد شما را نمی‌بیند؛ بدون زمینه حدس می‌زند." },
  { id: "task", label: "تسک (Task)", score: 18, text: "Task: Add a POST /api/reset-password endpoint that emails a one-time reset link.", why: "بدون تسک مشخص، جواب کلی و بی‌مصرف است.", required: true },
  { id: "constraints", label: "محدودیت‌ها", score: 18, text: "Constraints: token expires in 15 minutes, single use, rate-limit 3 requests/hour per email, never reveal whether an email exists.", why: "جاهایی که AI معمولاً ساده‌انگاری می‌کند را از قبل می‌بندد." },
  { id: "examples", label: "مثال", score: 12, text: "Follow the style of our existing handler:\n```ts\nexport async function POST(req: Request) { const body = schema.parse(await req.json()); ... }\n```", why: "AI از مثال بهتر از توضیح یاد می‌گیرد (few-shot)." },
  { id: "format", label: "فرمت خروجی", score: 10, text: "Output: the route file, the Prisma schema change, and 3 Vitest tests. No explanations.", why: "دقیقاً همان چیزی را می‌گیری که می‌خواهی." },
  { id: "think", label: "فکر قدم‌به‌قدم", score: 10, text: "Before writing code, list the security risks you considered.", why: "مدل را وادار می‌کند قبل از کد نوشتن استدلال کند." },
];

export function PromptBuilder() {
  const [on, setOn] = useState<Set<string>>(new Set(["task"]));
  const toggle = (id: string) => {
    if (PARTS.find((p) => p.id === id)?.required) return;
    setOn((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id); else n.add(id);
      return n;
    });
  };
  const score = PARTS.filter((p) => on.has(p.id)).reduce((s, p) => s + p.score, 0);
  const verdict =
    score < 35 ? { t: "مبهم: AI یک کد عمومی می‌دهد که احتمالاً با پروژه‌ات جور نیست و نکات امنیتی را جا می‌اندازد.", c: "#ef4444" }
    : score < 70 ? { t: "قابل‌قبول: جواب نزدیک است ولی احتمالاً چند دور اصلاح لازم دارد.", c: "#f59e0b" }
    : { t: "عالی: جواب دقیق، هماهنگ با کدبیس و با تست. معمولاً در دور اول قابل استفاده است.", c: "#10b981" };

  return (
    <DemoFrame title="پرامپت‌ساز" hint="اجزای پرامپت را روشن و خاموش کن">
      <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-2">
          {PARTS.map((p) => (
            <button key={p.id} onClick={() => toggle(p.id)}
              className={`flex w-full items-start gap-3 rounded-xl border p-3 text-start transition ${on.has(p.id) ? "border-accent bg-accent-soft" : "border-line hover:bg-surface-2"}`}>
              <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border text-xs ${on.has(p.id) ? "border-accent bg-accent text-white" : "border-line"}`}>{on.has(p.id) ? "✓" : ""}</span>
              <span>
                <span className="block text-sm font-bold">{p.label}{p.required ? " (لازم)" : ""}</span>
                <span className="block text-xs leading-6 text-muted">{p.why}</span>
              </span>
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-3">
          <div>
            <div className="mb-1 flex justify-between text-sm"><span className="font-bold">کیفیت پرامپت</span><span>{fa(score)} / ۱۰۰</span></div>
            <div className="h-3 overflow-hidden rounded-full bg-surface-2" dir="ltr">
              <motion.div animate={{ width: `${score}%`, backgroundColor: verdict.c }} className="h-full rounded-full" />
            </div>
            <motion.p key={verdict.t} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2 text-sm leading-7" style={{ color: verdict.c }}>{verdict.t}</motion.p>
          </div>
          <pre dir="ltr" className="min-h-64 flex-1 overflow-auto whitespace-pre-wrap rounded-xl border border-line bg-[var(--code-bg)] p-4 text-left font-mono text-[12.5px] leading-6">
            {PARTS.filter((p) => on.has(p.id)).map((p) => (
              <motion.span key={p.id} initial={{ opacity: 0, backgroundColor: "rgba(13,148,136,0.3)" }} animate={{ opacity: 1, backgroundColor: "rgba(13,148,136,0)" }} transition={{ duration: 1 }} className="block pb-3">
                {p.text}
              </motion.span>
            ))}
          </pre>
        </div>
      </div>
    </DemoFrame>
  );
}
