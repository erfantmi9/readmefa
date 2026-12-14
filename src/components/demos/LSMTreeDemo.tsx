"use client";

import { useRef, useState } from "react";
import { motion, AnimatePresence, LayoutGroup } from "motion/react";
import { DemoFrame, Btn, LogLine } from "./shared";
import { fa } from "@/lib/fa";

type KV = { k: string; v: number };
const KEYS = ["apple", "banana", "cherry", "date", "fig", "grape", "kiwi", "lemon"];
const CAP = 4;

export function LSMTreeDemo() {
  const [mem, setMem] = useState<KV[]>([]);
  const [sst, setSst] = useState<{ id: number; rows: KV[] }[]>([]);
  const [events, setEvents] = useState<string[]>([]);
  const [seq, setSeq] = useState(1);
  const nextId = useRef(1);
  const [lookup, setLookup] = useState<{ key: string; path: string[]; found?: string } | null>(null);
  const log = (s: string) => setEvents((e) => [s, ...e].slice(0, 30));

  const flush = (rows: KV[]) => {
    const id = nextId.current++;
    setSst((s) => [{ id, rows }, ...s]);
    setMem([]);
    log(`💾 memtable پر شد و به‌صورت SSTable شماره‌ی ${fa(id)} (مرتب و تغییرناپذیر) روی دیسک نوشته شد`);
  };

  const write = () => {
    const k = KEYS[Math.floor(Math.random() * KEYS.length)];
    const v = seq;
    setSeq((s) => s + 1);
    const next = [...mem.filter((x) => x.k !== k), { k, v }].sort((a, b) => a.k.localeCompare(b.k));
    log(`✍️ ${k} = ${fa(v)} در memtable (درخت مرتب در حافظه) نوشته شد`);
    setLookup(null);
    if (next.length >= CAP) setTimeout(() => flush(next), 450);
    setMem(next);
  };

  const compact = () => {
    if (sst.length < 2) return;
    const merged = new Map<string, number>();
    [...sst].reverse().forEach((t) => t.rows.forEach((r) => merged.set(r.k, r.v)));
    const rows = [...merged.entries()].map(([k, v]) => ({ k, v })).sort((a, b) => a.k.localeCompare(b.k));
    const before = sst.reduce((s, t) => s + t.rows.length, 0);
    setSst([{ id: nextId.current++, rows }]);
    log(`🧹 فشرده‌سازی: ${fa(sst.length)} فایل با ${fa(before)} رکورد ادغام شدند و ${fa(rows.length)} رکورد ماند (نسخه‌های قدیمی حذف شدند)`);
    setLookup(null);
  };

  const read = () => {
    const key = KEYS[Math.floor(Math.random() * KEYS.length)];
    const path = ["memtable"];
    let found: string | undefined;
    const m = mem.find((x) => x.k === key);
    if (m) found = `memtable → ${fa(m.v)}`;
    else
      for (const t of sst) {
        path.push(`SST ${t.id}`);
        const r = t.rows.find((x) => x.k === key);
        if (r) {
          found = `SST ${fa(t.id)} → ${fa(r.v)}`;
          break;
        }
      }
    setLookup({ key, path, found });
    log(`🔎 خواندن ${key}: ${fa(path.length)} جا گشته شد؛ ${found ? `پیدا شد در ${found}` : "پیدا نشد"}`);
  };

  const hit = (where: string) => lookup?.path.includes(where);

  return (
    <DemoFrame title="LSM-Tree: memtable، SSTable و فشرده‌سازی" hint="چند بار بنویس تا flush شود، بعد بخوان و فشرده کن">
      <div className="mb-5 flex flex-wrap gap-2">
        <Btn variant="primary" onClick={write}>✍️ نوشتن کلید تصادفی</Btn>
        <Btn onClick={read}>🔎 خواندن کلید تصادفی</Btn>
        <Btn onClick={compact} disabled={sst.length < 2}>🧹 فشرده‌سازی (compaction)</Btn>
        <Btn onClick={() => { setMem([]); setSst([]); setEvents([]); setLookup(null); setSeq(1); nextId.current = 1; }}>↺ از نو</Btn>
      </div>
      <LayoutGroup>
        <div className="grid gap-4 md:grid-cols-[1fr_2fr]">
          <div className={`rounded-2xl border-2 p-4 transition ${hit("memtable") ? "border-amber-400" : "border-accent/50"} bg-accent-soft`}>
            <div className="mb-1 font-extrabold">🧠 حافظه: memtable</div>
            <div className="mb-3 text-xs text-muted">ظرفیت {fa(CAP)} کلید، همیشه مرتب</div>
            <div className="space-y-1.5" dir="ltr">
              <AnimatePresence>
                {mem.map((r) => (
                  <motion.div layout key={r.k + r.v} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, y: 40 }}
                    className={`flex justify-between rounded-lg bg-surface px-3 py-1.5 font-mono text-sm ${lookup?.key === r.k ? "ring-2 ring-amber-400" : ""}`}>
                    <span>{r.k}</span><b>{r.v}</b>
                  </motion.div>
                ))}
              </AnimatePresence>
              {Array.from({ length: Math.max(0, CAP - mem.length) }, (_, i) => (
                <div key={i} className="h-8 rounded-lg border border-dashed border-line" />
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-line bg-surface-2 p-4">
            <div className="mb-1 font-extrabold">💽 دیسک: SSTableها</div>
            <div className="mb-3 text-xs text-muted">جدیدترین سمت راست؛ خواندن از جدید به قدیم می‌گردد</div>
            <div className="flex flex-wrap gap-3">
              <AnimatePresence>
                {sst.length === 0 && <div className="text-sm text-muted">هنوز چیزی flush نشده</div>}
                {sst.map((t) => (
                  <motion.div layout key={t.id} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }}
                    className={`w-36 rounded-xl border-2 bg-surface p-2 ${hit(`SST ${t.id}`) ? "border-amber-400" : "border-line"}`}>
                    <div className="mb-1 text-center text-xs font-bold text-muted">SST {fa(t.id)}</div>
                    <div className="space-y-1" dir="ltr">
                      {t.rows.map((r) => (
                        <div key={r.k} className={`flex justify-between rounded bg-surface-2 px-2 py-0.5 font-mono text-[11px] ${lookup?.key === r.k && hit(`SST ${t.id}`) ? "bg-amber-300 text-black" : ""}`}>
                          <span>{r.k}</span><b>{r.v}</b>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </LayoutGroup>
      <LogLine lines={events} />
    </DemoFrame>
  );
}
