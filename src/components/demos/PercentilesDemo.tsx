"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { DemoFrame, Btn } from "./shared";
import { fa } from "@/lib/fa";

function sample(n: number, seed: number) {
  // lognormal-ish distribution with a long tail
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  return Array.from({ length: n }, () => {
    const u = Math.max(1e-9, rnd()), v = rnd();
    const z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    const base = Math.exp(4.1 + 0.55 * z);
    return rnd() < 0.015 ? base * (4 + rnd() * 6) : base; // occasional GC pauses / slow disks
  }).sort((a, b) => a - b);
}

const pct = (arr: number[], p: number) => arr[Math.min(arr.length - 1, Math.floor((p / 100) * arr.length))];

export function PercentilesDemo() {
  const [seed, setSeed] = useState(42);
  const [fanout, setFanout] = useState(1);
  const data = useMemo(() => sample(2000, seed), [seed]);
  const marks = [
    { p: 50, label: "p50 (میانه)", color: "#10b981" },
    { p: 95, label: "p95", color: "#f59e0b" },
    { p: 99, label: "p99", color: "#ef4444" },
    { p: 99.9, label: "p999", color: "#64748b" },
  ].map((m) => ({ ...m, v: pct(data, m.p) }));
  const mean = data.reduce((a, b) => a + b, 0) / data.length;

  const maxV = 600;
  const bins = 60;
  const hist = useMemo(() => {
    const h = new Array(bins).fill(0);
    data.forEach((v) => h[Math.min(bins - 1, Math.floor((v / maxV) * bins))]++);
    return h;
  }, [data]);
  const hMax = Math.max(...hist);

  const slowChance = 1 - Math.pow(0.99, fanout);

  return (
    <DemoFrame title="زمان پاسخ: میانگین دروغ می‌گوید، پرسنتایل‌ها نه" hint="نمونه‌ی جدید بساز و fan-out را تغییر بده">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Btn onClick={() => setSeed((s) => (s * 7 + 13) % 99991)}>🎲 ۲۰۰۰ درخواست جدید</Btn>
        <div className="text-sm text-muted">
          میانگین: <b className="text-ink"><span dir="ltr">{fa(Math.round(mean))} ms</span></b>
        </div>
        {marks.map((m) => (
          <div key={m.p} className="text-sm">
            <span className="font-bold" style={{ color: m.color }}>{m.label}:</span> <span dir="ltr">{fa(Math.round(m.v))} ms</span>
          </div>
        ))}
      </div>
      <div dir="ltr" className="relative h-48 rounded-xl border border-line bg-surface-2 px-2 pt-6">
        <div className="flex h-full items-end gap-[2px]">
          {hist.map((c, i) => (
            <motion.div key={`${seed}-${i}`} initial={{ height: 0 }} animate={{ height: `${(c / hMax) * 100}%` }} transition={{ duration: 0.5, delay: i * 0.006 }}
              className="flex-1 rounded-t-sm bg-accent/60" />
          ))}
        </div>
        {marks.map((m) => (
          <motion.div key={m.p} animate={{ left: `${Math.min(99, (m.v / maxV) * 100)}%` }} transition={{ type: "spring", stiffness: 120, damping: 18 }}
            className="absolute bottom-0 top-0 w-0.5" style={{ background: m.color }}>
            <span className="absolute -top-0 left-1 whitespace-nowrap text-[10px] font-bold" style={{ color: m.color }}>{m.label.split(" ")[0]}</span>
          </motion.div>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-[11px] text-muted" dir="ltr"><span>0 ms</span><span>{maxV}+ ms</span></div>

      <div className="mt-6 rounded-2xl border border-line p-4">
        <div className="mb-2 font-extrabold">تشدید تأخیر دنباله‌دار (tail latency amplification)</div>
        <p className="mb-3 text-sm leading-7 text-muted">
          اگر برای جواب دادن به یک کاربر باید <b className="text-ink">{fa(fanout)}</b> سرویس پشتی را صدا بزنی و همه باید جواب بدهند، کافی است یکی کند باشد تا کل درخواست کند شود.
        </p>
        <input type="range" min={1} max={100} value={fanout} onChange={(e) => setFanout(+e.target.value)} className="w-full accent-[var(--accent)]" dir="ltr" />
        <div className="mt-3 flex items-center gap-3">
          <div className="h-4 flex-1 overflow-hidden rounded-full bg-surface-2" dir="ltr">
            <motion.div animate={{ width: `${slowChance * 100}%` }} className="h-full rounded-full bg-gradient-to-r from-amber-400 to-rose-500" />
          </div>
          <div className="w-44 text-sm">
            احتمال کند بودن: <b className="text-rose-500">{fa(Math.round(slowChance * 100))}٪</b>
          </div>
        </div>
        <div className="mt-2 text-xs text-muted">با فرض این‌که هر سرویس ۱٪ مواقع کندتر از p99 خودش است: احتمال = ۱ − ۰٫۹۹ به توان n</div>
      </div>
    </DemoFrame>
  );
}
