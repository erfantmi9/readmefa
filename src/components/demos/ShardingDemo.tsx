"use client";

import { useMemo, useState } from "react";
import { motion, LayoutGroup } from "motion/react";
import { DemoFrame, Btn, Seg } from "./shared";
import { fa } from "@/lib/fa";
import { PALETTE } from "@/components/mdx/chartShell";

const KEYS = Array.from({ length: 24 }, (_, i) => `user${i + 1}`);
const PARTITIONS = 12;

function hash(s: string) {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

/** Fixed partitions: when nodes change, only whole partitions move, stealing from the busiest node. */
function assignPartitions(prev: number[] | null, nodes: number): number[] {
  if (!prev) return Array.from({ length: PARTITIONS }, (_, p) => p % nodes);
  const a = prev.map((n) => (n >= nodes ? -1 : n));
  const count = () => Array.from({ length: nodes }, (_, n) => a.filter((x) => x === n).length);
  // re-home partitions of removed nodes
  for (let p = 0; p < PARTITIONS; p++) if (a[p] === -1) { const c = count(); a[p] = c.indexOf(Math.min(...c)); }
  // steal partitions for new/underloaded nodes
  for (;;) {
    const c = count();
    const min = Math.min(...c), max = Math.max(...c);
    if (max - min <= 1) break;
    const from = c.indexOf(max), to = c.indexOf(min);
    a[a.lastIndexOf(from)] = to;
  }
  return a;
}

export function ShardingDemo() {
  const [mode, setMode] = useState<"mod" | "fixed">("mod");
  const [nodes, setNodes] = useState(3);
  const [partMap, setPartMap] = useState<number[]>(() => assignPartitions(null, 3));
  const [moved, setMoved] = useState<Set<string>>(new Set());

  const assign = useMemo(() => {
    const out: Record<string, number> = {};
    for (const k of KEYS) {
      out[k] = mode === "mod" ? hash(k) % nodes : partMap[hash(k) % PARTITIONS];
    }
    return out;
  }, [mode, nodes, partMap]);

  const change = (n: number) => {
    if (n < 2 || n > 6) return;
    const nextMap = assignPartitions(partMap, n);
    setPartMap(nextMap);
    const next: Record<string, number> = {};
    for (const k of KEYS) next[k] = mode === "mod" ? hash(k) % n : nextMap[hash(k) % PARTITIONS];
    setMoved(new Set(KEYS.filter((k) => next[k] !== assign[k])));
    setNodes(n);
  };

  const switchMode = (m: "mod" | "fixed") => {
    setPartMap(assignPartitions(null, nodes));
    setMoved(new Set());
    setMode(m);
  };

  return (
    <DemoFrame title="شاردینگ: hash mod N در برابر پارتیشن‌های ثابت" hint="یک گره اضافه یا کم کن و ببین چند کلید جابه‌جا می‌شوند">
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <Seg
          value={mode}
          onChange={switchMode}
          options={[
            { value: "mod", label: "hash(key) mod N" },
            { value: "fixed", label: `${fa(PARTITIONS)} پارتیشن ثابت` },
          ]}
        />
        <Btn variant="primary" onClick={() => change(nodes + 1)} disabled={nodes >= 6}>
          ➕ افزودن گره
        </Btn>
        <Btn onClick={() => change(nodes - 1)} disabled={nodes <= 2}>
          ➖ حذف گره
        </Btn>
        <div className="ms-auto rounded-xl bg-surface-2 px-3 py-2 text-sm">
          کلیدهای جابه‌جاشده در آخرین تغییر:{" "}
          <b className={moved.size > KEYS.length / 2 ? "text-rose-500" : "text-emerald-600"}>
            {fa(moved.size)} از {fa(KEYS.length)} ({fa(Math.round((moved.size / KEYS.length) * 100))}٪)
          </b>
        </div>
      </div>
      <LayoutGroup>
        <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${nodes}, minmax(0,1fr))` }}>
          {Array.from({ length: nodes }, (_, n) => (
            <motion.div layout key={n} className="rounded-2xl border border-line bg-surface-2 p-3">
              <div className="mb-2 flex items-center gap-2 text-sm font-extrabold">
                <span className="h-3 w-3 rounded-full" style={{ background: PALETTE[n] }} />
                گره {fa(n + 1)}
                {mode === "fixed" && (
                  <span className="text-[11px] font-normal text-muted" dir="ltr">
                    p{partMap.map((x, p) => (x === n ? p : null)).filter((x) => x !== null).join(",")}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5" dir="ltr">
                {KEYS.filter((k) => assign[k] === n).map((k) => (
                  <motion.span
                    layoutId={k}
                    key={k}
                    transition={{ type: "spring", stiffness: 160, damping: 20 }}
                    className={`rounded-md px-1.5 py-0.5 font-mono text-[11px] font-bold ${moved.has(k) ? "bg-amber-400 text-black ring-2 ring-amber-500" : "bg-surface"}`}
                  >
                    {k}
                  </motion.span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </LayoutGroup>
      <p className="mt-4 text-sm leading-7 text-muted">
        در حالت <b>mod N</b> با تغییر تعداد گره‌ها تقریباً همه‌ی کلیدها جابه‌جا می‌شوند. در حالت <b>پارتیشن ثابت</b> فقط چند پارتیشن کامل به گره جدید منتقل می‌شوند و
        بقیه سر جایشان می‌مانند. کلیدهای زرد همان‌هایی‌اند که باید روی شبکه کپی شوند.
      </p>
    </DemoFrame>
  );
}
