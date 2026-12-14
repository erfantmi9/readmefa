"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { fa } from "@/lib/fa";
import { IconTarget } from "@/components/Icons";

type Q = { q: string; options: string[]; answer: number; explain?: string };

export function Quiz({ questions, title = "خودت را بسنج" }: { questions: Q[]; title?: string }) {
  const [picked, setPicked] = useState<(number | null)[]>(() => questions.map(() => null));
  const answered = picked.filter((p) => p !== null).length;
  const correct = picked.filter((p, i) => p === questions[i].answer).length;
  const done = answered === questions.length;

  return (
    <div className="not-prose my-10 rounded-2xl border border-line bg-surface">
      <div className="flex items-center justify-between border-b border-line px-6 py-4">
        <div className="flex items-center gap-2 font-extrabold">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-accent text-white"><IconTarget className="h-5 w-5" /></span> {title}
        </div>
        <div className="text-sm text-muted">
          {fa(answered)} از {fa(questions.length)}
        </div>
      </div>
      <div className="divide-y divide-line">
        {questions.map((q, qi) => {
          const p = picked[qi];
          return (
            <div key={qi} className="p-6">
              <div className="mb-4 font-bold leading-8">
                <span className="ml-2 text-accent">{fa(qi + 1)}.</span>
                {q.q}
              </div>
              <div className="grid gap-2">
                {q.options.map((o, oi) => {
                  const isAnswer = oi === q.answer;
                  const isPicked = p === oi;
                  const state = p === null ? "idle" : isAnswer ? "right" : isPicked ? "wrong" : "dim";
                  return (
                    <motion.button
                      key={oi}
                      whileTap={p === null ? { scale: 0.98 } : undefined}
                      animate={state === "wrong" ? { x: [0, -8, 8, -5, 5, 0] } : {}}
                      transition={{ duration: 0.4 }}
                      disabled={p !== null}
                      onClick={() => setPicked((arr) => arr.map((v, i) => (i === qi ? oi : v)))}
                      className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-start leading-7 transition ${
                        state === "idle"
                          ? "border-line hover:border-accent hover:bg-accent-soft"
                          : state === "right"
                            ? "border-emerald-500 bg-emerald-500/10"
                            : state === "wrong"
                              ? "border-rose-500 bg-rose-500/10"
                              : "border-line opacity-50"
                      }`}
                    >
                      <span
                        className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border text-xs ${
                          state === "right" ? "border-emerald-500 bg-emerald-500 text-white" : state === "wrong" ? "border-rose-500 bg-rose-500 text-white" : "border-line"
                        }`}
                      >
                        {state === "right" ? "✓" : state === "wrong" ? "✕" : ["الف", "ب", "ج", "د", "ه", "و", "ز", "ح"][oi]}
                      </span>
                      {o}
                    </motion.button>
                  );
                })}
              </div>
              <AnimatePresence>
                {p !== null && q.explain && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="overflow-hidden"
                  >
                    <div className="mt-3 rounded-xl bg-surface-2 px-4 py-3 text-[0.95rem] leading-7 text-muted">
                      <b className="text-ink">{p === q.answer ? "درست است! " : "نه دقیقاً. "}</b>
                      {q.explain}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
      <AnimatePresence>
        {done && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between gap-4 border-t border-line bg-accent-soft px-6 py-4"
          >
            <div className="font-bold">
              نتیجه: {fa(correct)} از {fa(questions.length)} {correct === questions.length ? "🎉 عالی!" : correct >= questions.length / 2 ? "👍 خوب بود" : "📖 یک بار دیگر فصل را مرور کن"}
            </div>
            <button onClick={() => setPicked(questions.map(() => null))} className="rounded-lg border border-line bg-surface px-3 py-1.5 text-sm hover:bg-surface-2">
              دوباره
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Flashcards({ cards, title = "فلش‌کارت‌ها" }: { cards: { front: string; back: string }[]; title?: string }) {
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const go = (d: number) => {
    setFlipped(false);
    setTimeout(() => setI((x) => (x + d + cards.length) % cards.length), flipped ? 180 : 0);
  };
  const c = cards[i];

  return (
    <div className="not-prose my-10">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2 font-extrabold">
          <span className="text-xl">🃏</span> {title}
        </div>
        <div className="text-sm text-muted">
          {fa(i + 1)} / {fa(cards.length)}
        </div>
      </div>
      <div className={`flip cursor-pointer select-none ${flipped ? "flipped" : ""}`} onClick={() => setFlipped((f) => !f)}>
        <div className="flip-inner relative grid min-h-52 [&>*]:col-start-1 [&>*]:row-start-1">
          <div className="flip-face grid place-items-center rounded-2xl border border-line bg-surface p-8 text-center shadow-sm">
            <div>
              <div className="text-xl font-extrabold leading-9">{c.front}</div>
              <div className="mt-4 text-xs text-muted">برای دیدن جواب کلیک کن</div>
            </div>
          </div>
          <div className="flip-face flip-back grid place-items-center rounded-2xl border border-accent/40 bg-accent-soft p-8 text-center">
            <div className="leading-8">{c.back}</div>
          </div>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-center gap-3">
        <button onClick={() => go(-1)} className="rounded-xl border border-line bg-surface px-4 py-2 hover:bg-surface-2">
          → قبلی
        </button>
        <div className="flex gap-1.5">
          {cards.map((_, k) => (
            <span key={k} className={`h-1.5 rounded-full transition-all ${k === i ? "w-6 bg-accent" : "w-1.5 bg-line"}`} />
          ))}
        </div>
        <button onClick={() => go(1)} className="rounded-xl border border-line bg-surface px-4 py-2 hover:bg-surface-2">
          بعدی ←
        </button>
      </div>
    </div>
  );
}
