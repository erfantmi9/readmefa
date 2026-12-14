"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { DemoFrame, Btn, Seg } from "./shared";
import { fa } from "@/lib/fa";

/* =====================================================================
   SamplingDemo: temperature, top-k, top-p
   ===================================================================== */
const PROMPTS = [
  {
    text: "My favorite color is",
    logits: { blue: 3.1, green: 2.4, red: 2.2, black: 1.5, gray: 1.3, yellow: 1.0, orange: 0.8, pink: 0.6, teal: 0.0, beige: -0.6, "the": -1.2, "42": -3.0 } as Record<string, number>,
  },
  {
    text: "The capital of France is",
    logits: { Paris: 6.5, "a": 2.0, "the": 1.6, Lyon: 0.8, located: 0.6, Marseille: 0.2, beautiful: -0.1, Berlin: -1.5, Rome: -1.7, banana: -4.0 } as Record<string, number>,
  },
];

function probs(logits: Record<string, number>, T: number, k: number, p: number) {
  const entries = Object.entries(logits);
  const t = Math.max(T, 0.01);
  const mx = Math.max(...entries.map(([, l]) => l / t));
  const exps = entries.map(([tok, l]) => ({ tok, logit: l, e: Math.exp(l / t - mx) }));
  const Z = exps.reduce((s, x) => s + x.e, 0);
  const sorted = exps.map((x) => ({ ...x, p: x.e / Z })).sort((a, b) => b.p - a.p);
  let cum = 0;
  const kept = sorted.map((x, i) => {
    const inK = i < k;
    const inP = cum < p; // keep until cumulative mass reaches p (always keeps the first)
    cum += x.p;
    return { ...x, kept: inK && inP };
  });
  const Zk = kept.filter((x) => x.kept).reduce((s, x) => s + x.p, 0);
  return kept.map((x) => ({ ...x, final: x.kept ? x.p / Zk : 0 }));
}

export function SamplingDemo() {
  const [pi, setPi] = useState(0);
  const [T, setT] = useState(1);
  const [k, setK] = useState(12);
  const [p, setP] = useState(1);
  const [samples, setSamples] = useState<string[]>([]);
  const P = PROMPTS[pi];
  const dist = useMemo(() => probs(P.logits, T, k, p), [P, T, k, p]);
  const greedy = T <= 0.05;

  const sample = (n: number) => {
    const out: string[] = [];
    for (let i = 0; i < n; i++) {
      if (greedy) { out.push(dist[0].tok); continue; }
      let r = Math.random(), pick = dist[0].tok;
      for (const d of dist) { if (!d.kept) continue; r -= d.final; if (r <= 0) { pick = d.tok; break; } }
      out.push(pick);
    }
    setSamples((s) => [...out, ...s].slice(0, 30));
  };
  const counts = samples.reduce<Record<string, number>>((m, s) => ((m[s] = (m[s] ?? 0) + 1), m), {});
  const max = Math.max(...dist.map((d) => (greedy ? (d === dist[0] ? 1 : 0) : d.final)), 0.01);

  return (
    <DemoFrame title="سمپلینگ: مدل چطور کلمه‌ی بعدی را انتخاب می‌کند" hint="دما، top-k و top-p را تغییر بده">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Seg value={String(pi)} onChange={(v) => { setPi(+v); setSamples([]); }} options={PROMPTS.map((x, i) => ({ value: String(i), label: x.text + " …" }))} />
      </div>
      <div className="mb-4 grid gap-4 sm:grid-cols-3">
        {[
          { label: "دما (temperature)", v: T, set: setT, min: 0, max: 2, step: 0.05, show: greedy ? "۰ = حریصانه" : fa(T.toFixed(2)) },
          { label: "top-k", v: k, set: setK, min: 1, max: Object.keys(P.logits).length, step: 1, show: fa(k) },
          { label: "top-p", v: p, set: setP, min: 0.05, max: 1, step: 0.05, show: fa(p.toFixed(2)) },
        ].map((s) => (
          <label key={s.label} className="rounded-xl bg-surface-2 p-3 text-sm">
            <div className="mb-1 flex justify-between font-bold"><span>{s.label}</span><span className="text-accent">{s.show}</span></div>
            <input type="range" min={s.min} max={s.max} step={s.step} value={s.v} onChange={(e) => s.set(+e.target.value)} className="w-full accent-[var(--accent)]" dir="ltr" />
          </label>
        ))}
      </div>
      <div className="space-y-1.5" dir="ltr">
        {dist.map((d, i) => {
          const val = greedy ? (i === 0 ? 1 : 0) : d.final;
          return (
            <div key={d.tok} className="grid grid-cols-[6.5rem_1fr_3.5rem] items-center gap-2 text-sm">
              <span className={`truncate font-mono font-bold ${d.kept || (greedy && i === 0) ? "" : "text-muted line-through"}`}>{d.tok}</span>
              <div className="h-5 overflow-hidden rounded bg-surface-2">
                <motion.div className="h-full rounded" animate={{ width: `${(val / max) * 100}%`, opacity: d.kept || (greedy && i === 0) ? 1 : 0.25 }} style={{ background: i === 0 ? "var(--accent)" : "#0284c7" }} />
              </div>
              <span className="text-right font-mono text-xs">{(val * 100).toFixed(1)}%</span>
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Btn variant="primary" onClick={() => sample(1)}>🎲 یک نمونه</Btn>
        <Btn onClick={() => sample(20)}>۲۰ نمونه</Btn>
        <Btn onClick={() => setSamples([])}>پاک کردن</Btn>
      </div>
      <div className="mt-3 min-h-10 rounded-xl bg-surface-2 p-3 text-sm" dir="ltr">
        <AnimatePresence initial={false}>
          {samples.slice(0, 12).map((s, i) => (
            <motion.span key={samples.length - i} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mr-1 inline-block rounded bg-surface px-2 py-0.5 font-mono">
              {P.text} <b className="text-accent">{s}</b>
            </motion.span>
          ))}
        </AnimatePresence>
        {samples.length > 0 && (
          <div className="mt-2 text-xs text-muted">
            {Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([t, c]) => `${t}: ${c}`).join(" · ")}
          </div>
        )}
      </div>
      <p className="mt-3 text-xs leading-6 text-muted">
        دمای پایین توزیع را تیز می‌کند (جواب‌های قابل‌پیش‌بینی‌تر)، دمای بالا آن را صاف می‌کند (خلاق‌تر ولی پرخطاتر). top-k فقط k توکن محتمل‌تر را نگه می‌دارد و top-p کوچک‌ترین مجموعه‌ای که جمع احتمالش به p برسد. اعداد این دمو ساختگی و فقط برای نمایش‌اند.
      </p>
    </DemoFrame>
  );
}

/* =====================================================================
   RAGDemo
   ===================================================================== */
const DOCS = [
  { id: 1, title: "سیاست بازگشت کالا", text: "مشتری تا ۳۰ روز پس از خرید می‌تواند کالا را برگرداند و کل مبلغ را پس بگیرد. کالای باز شده فقط تعویض می‌شود.", tags: ["بازگشت", "مرجوعی", "پس", "پول", "روز", "خرید", "refund", "return"] },
  { id: 2, title: "زمان ارسال", text: "سفارش‌های تهران ظرف ۲ روز کاری و شهرستان‌ها ظرف ۵ روز کاری ارسال می‌شوند.", tags: ["ارسال", "تحویل", "روز", "سفارش", "پست", "shipping"] },
  { id: 3, title: "گارانتی لپ‌تاپ", text: "همه‌ی لپ‌تاپ‌ها ۱۸ ماه گارانتی دارند که خرابی سخت‌افزاری را پوشش می‌دهد اما آسیب فیزیکی را نه.", tags: ["گارانتی", "لپ‌تاپ", "خرابی", "تعمیر", "ماه", "warranty"] },
  { id: 4, title: "روش‌های پرداخت", text: "پرداخت با کارت بانکی، کیف پول و پرداخت در محل امکان‌پذیر است. پرداخت اقساطی برای خرید بالای ۱۰ میلیون فعال است.", tags: ["پرداخت", "کارت", "قسط", "اقساط", "پول", "خرید", "payment"] },
  { id: 5, title: "لغو سفارش", text: "تا قبل از ارسال، سفارش را می‌توان از پنل کاربری لغو کرد و مبلغ ظرف ۷۲ ساعت به حساب برمی‌گردد.", tags: ["لغو", "سفارش", "پول", "برگشت", "حساب", "cancel"] },
  { id: 6, title: "ساعات پشتیبانی", text: "پشتیبانی تلفنی هر روز از ۸ صبح تا ۱۰ شب پاسخ‌گوست. چت آنلاین ۲۴ ساعته است.", tags: ["پشتیبانی", "تماس", "تلفن", "چت", "ساعت", "support"] },
];
// "semantic" neighbours: crude stand-in for embeddings, so synonyms still match
const SYN: Record<string, string[]> = {
  "پس": ["بازگشت", "مرجوعی", "برگشت"], "برگردانم": ["بازگشت", "مرجوعی", "برگشت"], "برگردونم": ["بازگشت", "مرجوعی"], "پولم": ["پول", "برگشت"],
  "کی": ["روز", "ساعت", "زمان"], "میرسه": ["ارسال", "تحویل"], "می‌رسد": ["ارسال", "تحویل"], "خراب": ["خرابی", "گارانتی", "تعمیر"],
  "قسطی": ["قسط", "اقساط"], "کنسل": ["لغو"], "زنگ": ["تماس", "تلفن", "پشتیبانی"],
};
const SAMPLE_Q = ["می‌خواهم کالا را پس بدهم، پولم برمی‌گردد؟", "سفارشم کی میرسه؟", "لپ‌تاپم خراب شده چکار کنم", "می‌تونم قسطی بخرم؟", "سفارشم رو کنسل کنم پولم برمیگرده؟"];

const tokenize = (s: string) => s.replace(/[؟?،,.!]/g, " ").split(/\s+/).filter((w) => w.length > 1);

export function RAGDemo() {
  const [q, setQ] = useState(SAMPLE_Q[0]);
  const [mode, setMode] = useState<"term" | "semantic">("semantic");
  const [k, setK] = useState(2);
  const [stage, setStage] = useState(3);

  const scored = useMemo(() => {
    const words = tokenize(q);
    const expanded = mode === "semantic" ? [...words, ...words.flatMap((w) => SYN[w] ?? [])] : words;
    return DOCS.map((d) => {
      const hay = d.tags.concat(tokenize(d.text));
      const hits = [...new Set(expanded.filter((w) => hay.some((h) => h === w || (mode === "semantic" && (h.startsWith(w) || w.startsWith(h)) && Math.min(h.length, w.length) > 2))))];
      return { ...d, score: hits.length / Math.sqrt(expanded.length || 1), hits };
    }).sort((a, b) => b.score - a.score);
  }, [q, mode]);
  const top = scored.slice(0, k).filter((d) => d.score > 0);

  const prompt = `You are a store support assistant. Answer ONLY from the context. If the answer is not there, say you don't know.

### Context
${top.map((d) => `[${d.id}] ${d.title}: ${d.text}`).join("\n") || "(nothing retrieved)"}

### Question
${q}`;

  const stages = ["پرسش", "بازیابی", "انتخاب top-k", "ساخت پرامپت"];
  return (
    <DemoFrame title="RAG قدم‌به‌قدم" hint="یک سؤال بپرس و ببین چه متنی به مدل می‌رسد">
      <div className="mb-3 flex flex-wrap gap-1.5">
        {SAMPLE_Q.map((s) => (
          <button key={s} onClick={() => { setQ(s); setStage(3); }} className="rounded-full border border-line px-3 py-1 text-xs hover:border-accent">{s}</button>
        ))}
      </div>
      <input value={q} onChange={(e) => setQ(e.target.value)} className="mb-3 w-full rounded-xl border border-line bg-surface-2 px-4 py-2.5 text-sm outline-none focus:border-accent" />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Seg value={mode} onChange={setMode} options={[{ value: "term", label: "مبتنی بر کلمه (BM25-مانند)" }, { value: "semantic", label: "معنایی (embedding-مانند)" }]} />
        <span className="text-sm">k =</span>
        {[1, 2, 3].map((v) => (
          <button key={v} onClick={() => setK(v)} className={`h-8 w-8 rounded-lg border text-sm font-bold ${k === v ? "border-accent bg-accent text-white" : "border-line"}`}>{fa(v)}</button>
        ))}
      </div>
      <div className="mb-4 flex items-center gap-1 text-xs font-bold">
        {stages.map((s, i) => (
          <button key={s} onClick={() => setStage(i)} className={`flex-1 rounded-lg px-2 py-2 transition ${i <= stage ? "bg-accent text-white" : "bg-surface-2 text-muted"}`}>{fa(i + 1)}. {s}</button>
        ))}
      </div>
      {stage >= 1 && (
        <div className="grid gap-2 sm:grid-cols-2">
          {scored.map((d) => {
            const picked = stage >= 2 && top.includes(d);
            return (
              <motion.div layout key={d.id} className={`rounded-xl border p-3 text-sm transition ${picked ? "border-accent bg-accent-soft" : "border-line"} ${stage >= 2 && !picked ? "opacity-45" : ""}`}>
                <div className="mb-1 flex items-center justify-between">
                  <b>[{fa(d.id)}] {d.title}</b>
                  <span className="rounded bg-surface-2 px-2 font-mono text-xs" dir="ltr">score {d.score.toFixed(2)}</span>
                </div>
                <div className="text-xs leading-6 text-muted">{d.text}</div>
                {d.hits.length > 0 && <div className="mt-1 text-[11px] text-accent">تطابق: {d.hits.join("، ")}</div>}
              </motion.div>
            );
          })}
        </div>
      )}
      {stage >= 3 && (
        <pre dir="ltr" className="mt-4 max-h-72 overflow-auto whitespace-pre-wrap rounded-xl border border-line bg-[var(--code-bg)] p-4 text-left font-mono text-xs leading-6">{prompt}</pre>
      )}
      <p className="mt-3 text-xs leading-6 text-muted">
        در حالت «مبتنی بر کلمه» فقط کلمه‌های یکسان پیدا می‌شوند؛ پس «پولم برمی‌گردد؟» ممکن است سند «بازگشت کالا» را از دست بدهد. حالت «معنایی» این‌جا با یک فهرست مترادف شبیه‌سازی شده؛ در RAG واقعی این کار را بردار embedding انجام می‌دهد.
      </p>
    </DemoFrame>
  );
}

/* =====================================================================
   InferenceLatencyDemo
   ===================================================================== */
export function InferenceLatencyDemo() {
  const [inTok, setIn] = useState(1000);
  const [outTok, setOut] = useState(300);
  const [ttft, setTtft] = useState(400); // ms at batch 1
  const [tpot, setTpot] = useState(25); // ms per output token at batch 1
  const [batch, setBatch] = useState(1);
  const [stream, setStream] = useState(true);

  // Toy model: batching makes each step slower, but serves more requests at once.
  const slow = 1 + 0.06 * (batch - 1);
  const ttftB = ttft * (1 + 0.04 * (batch - 1)) * (0.5 + inTok / 2000);
  const tpotB = tpot * slow;
  const total = ttftB + tpotB * (outTok - 1);
  const perUserTps = 1000 / tpotB;
  const throughput = (batch * 1000) / tpotB;
  const costIdx = 100 / throughput;
  const fmt = (ms: number) => (ms >= 1000 ? `${fa((ms / 1000).toFixed(1))} ثانیه` : `${fa(Math.round(ms))} میلی‌ثانیه`);

  return (
    <DemoFrame title="تأخیر و توان عملیاتی در inference" hint="بده‌بستان TTFT، TPOT و batching">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { l: "توکن‌های ورودی", v: inTok, s: setIn, min: 100, max: 8000, step: 100 },
          { l: "توکن‌های خروجی", v: outTok, s: setOut, min: 10, max: 2000, step: 10 },
          { l: "TTFT پایه (ms)", v: ttft, s: setTtft, min: 50, max: 2000, step: 50 },
          { l: "TPOT پایه (ms/توکن)", v: tpot, s: setTpot, min: 5, max: 100, step: 1 },
          { l: "اندازه‌ی batch", v: batch, s: setBatch, min: 1, max: 64, step: 1 },
        ].map((x) => (
          <label key={x.l} className="rounded-xl bg-surface-2 p-3 text-sm">
            <div className="mb-1 flex justify-between font-bold"><span>{x.l}</span><span className="text-accent">{fa(x.v)}</span></div>
            <input type="range" min={x.min} max={x.max} step={x.step} value={x.v} onChange={(e) => x.s(+e.target.value)} className="w-full accent-[var(--accent)]" dir="ltr" />
          </label>
        ))}
        <label className="flex items-center gap-2 rounded-xl bg-surface-2 p-3 text-sm font-bold">
          <input type="checkbox" checked={stream} onChange={(e) => setStream(e.target.checked)} className="accent-[var(--accent)]" /> استریم خروجی
        </label>
      </div>

      <div className="mt-5" dir="ltr">
        <div className="mb-1 flex justify-between text-xs text-muted"><span>0</span><span>{(total / 1000).toFixed(1)}s</span></div>
        <div className="flex h-9 overflow-hidden rounded-xl">
          <motion.div animate={{ width: `${(ttftB / total) * 100}%` }} className="grid place-items-center bg-[#ea580c] text-xs font-bold text-white">TTFT</motion.div>
          <motion.div animate={{ width: `${(1 - ttftB / total) * 100}%` }} className="grid place-items-center bg-[#0284c7] text-xs font-bold text-white">{outTok - 1} × TPOT</motion.div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 text-center lg:grid-cols-4">
        <div className="rounded-xl bg-surface-2 p-3"><div className="text-xs text-muted">کاربر اولین کلمه را می‌بیند</div><b className="text-lg">{fmt(stream ? ttftB : total)}</b></div>
        <div className="rounded-xl bg-surface-2 p-3"><div className="text-xs text-muted">کل زمان پاسخ</div><b className="text-lg">{fmt(total)}</b></div>
        <div className="rounded-xl bg-surface-2 p-3"><div className="text-xs text-muted">سرعت برای هر کاربر</div><b className="text-lg">{fa(perUserTps.toFixed(0))} توکن/ث</b></div>
        <div className="rounded-xl bg-surface-2 p-3"><div className="text-xs text-muted">توان کل سرور</div><b className="text-lg">{fa(throughput.toFixed(0))} توکن/ث</b></div>
      </div>
      <div className="mt-3 flex items-center gap-3 text-sm">
        <span className="shrink-0 text-muted">هزینه‌ی نسبی هر توکن:</span>
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-surface-2" dir="ltr">
          <motion.div animate={{ width: `${Math.min(100, costIdx * 25)}%` }} className="h-full rounded-full bg-emerald-600" />
        </div>
      </div>
      <p className="mt-3 text-xs leading-6 text-muted">
        مدل ساده‌شده و اعداد ساختگی‌اند: batch بزرگ‌تر هر قدم را کمی کندتر می‌کند (TPOT بالا می‌رود) ولی توکن‌های بیشتری در ثانیه تولید می‌شود و هزینه‌ی هر توکن پایین می‌آید. استریم، کل زمان را کم نمی‌کند؛ فقط انتظار تا اولین کلمه را به TTFT می‌رساند.
      </p>
    </DemoFrame>
  );
}
