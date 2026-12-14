"use client";

import { motion, useInView } from "motion/react";
import { useRef, useState, useEffect } from "react";
import { fa } from "@/lib/fa";

const ease = [0.2, 0.8, 0.2, 1] as const;

function Title({ children }: { children?: string }) {
  if (!children) return null;
  return <div className="mb-4 text-lg font-extrabold">{children}</div>;
}

/* ---------- Steps: revealed one by one ---------- */
export function Steps({ items, title }: { items: string[]; title?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (!inView || shown >= items.length) return;
    const t = setTimeout(() => setShown((s) => s + 1), shown === 0 ? 150 : 450);
    return () => clearTimeout(t);
  }, [inView, shown, items.length]);

  return (
    <div ref={ref} className="not-prose my-8 rounded-2xl border border-line bg-surface p-6">
      <Title>{title}</Title>
      <ol className="relative space-y-4">
        <div className="absolute right-[1.05rem] top-2 bottom-2 w-0.5 bg-line" />
        {items.map((it, i) => (
          <motion.li
            key={i}
            initial={{ opacity: 0, x: 24 }}
            animate={i < shown ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.45, ease }}
            className="relative flex items-start gap-4"
          >
            <span className="relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent font-bold text-white shadow-md shadow-accent/30">
              {fa(i + 1)}
            </span>
            <span className="pt-1.5 leading-8">{it}</span>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}

/* ---------- Compare ---------- */
type Side = { title: string; items: string[] };
export function Compare({ title, left, right }: { title?: string; left: Side; right: Side }) {
  // `left` is the first option; in RTL the first grid column is on the right, where reading starts.
  const sides = [
    { s: left, tone: "#f97316", key: "l" },
    { s: right, tone: "#0ea5e9", key: "r" },
  ];
  return (
    <div className="not-prose my-8">
      <Title>{title}</Title>
      <div className="grid gap-4 md:grid-cols-2">
        {sides.map(({ s, tone, key }, idx) => (
          <motion.div
            key={key}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, delay: idx * 0.12, ease }}
            className="rounded-2xl border bg-surface p-5"
            style={{ borderColor: `color-mix(in oklab, ${tone} 35%, transparent)` }}
          >
            <div className="mb-3 flex items-center gap-2 font-extrabold" style={{ color: tone }}>
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: tone }} />
              {s.title}
            </div>
            <ul className="space-y-2">
              {s.items.map((it, i) => (
                <li key={i} className="flex gap-2 leading-7">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: tone }} />
                  <span>{it}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Timeline ---------- */
export function Timeline({ items, title }: { items: { label?: string; title: string; text?: string }[]; title?: string }) {
  return (
    <div className="not-prose my-8">
      <Title>{title}</Title>
      <div className="relative pr-8">
        <div className="absolute right-3 top-1 bottom-1 w-0.5 bg-gradient-to-b from-accent via-accent/40 to-transparent" />
        {items.map((it, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, delay: 0.05 * i, ease }}
            className="relative mb-6 last:mb-0"
          >
            <span className="absolute -right-[1.6rem] top-2 h-3.5 w-3.5 rounded-full border-[3px] border-bg bg-accent ring-2 ring-accent/30" />
            {it.label && <div className="mb-0.5 text-xs font-bold text-accent">{it.label}</div>}
            <div className="font-bold">{it.title}</div>
            {it.text && <div className="mt-1 leading-7 text-muted">{it.text}</div>}
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/* ---------- CardGrid ---------- */
export function CardGrid({ items, title }: { items: { icon?: string; title: string; text?: string }[]; title?: string }) {
  return (
    <div className="not-prose my-8">
      <Title>{title}</Title>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((it, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.45, delay: (i % 6) * 0.07, ease }}
            whileHover={{ y: -4 }}
            className="rounded-2xl border border-line bg-surface p-5 shadow-sm transition-shadow hover:shadow-lg"
          >
            {it.icon && <div className="mb-3 grid h-11 w-11 place-items-center rounded-xl bg-accent-soft text-2xl">{it.icon}</div>}
            <div className="mb-1 font-extrabold leading-7">{it.title}</div>
            {it.text && <div className="text-[0.93rem] leading-7 text-muted">{it.text}</div>}
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Flow: pipeline with a moving packet ---------- */
export function Flow({ nodes, title }: { nodes: string[]; title?: string }) {
  const [active, setActive] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-60px" });
  useEffect(() => {
    if (!inView) return;
    const t = setInterval(() => setActive((a) => (a + 1) % nodes.length), 1100);
    return () => clearInterval(t);
  }, [inView, nodes.length]);

  return (
    <div ref={ref} className="not-prose my-8 rounded-2xl border border-line bg-surface p-6">
      <Title>{title}</Title>
      <div className="flex flex-wrap items-center justify-center gap-y-4">
        {nodes.map((n, i) => (
          <div key={i} className="flex items-center">
            <motion.div
              animate={{
                scale: active === i ? 1.08 : 1,
                backgroundColor: active === i ? "var(--accent)" : "var(--surface-2)",
                color: active === i ? "#fff" : "var(--ink)",
              }}
              transition={{ duration: 0.35 }}
              className="rounded-xl border border-line px-4 py-2.5 text-center text-sm font-bold shadow-sm"
            >
              {n}
            </motion.div>
            {i < nodes.length - 1 && (
              <div className="relative mx-2 h-0.5 w-8 bg-line sm:w-12">
                {active === i && (
                  <motion.span
                    initial={{ right: 0, opacity: 1 }}
                    animate={{ right: "100%", opacity: 1 }}
                    transition={{ duration: 1, ease: "easeInOut" }}
                    className="absolute -top-[5px] h-3 w-3 rounded-full bg-accent shadow-[0_0_12px_var(--accent)]"
                  />
                )}
                <span className="absolute -left-1 -top-[5px] text-[10px] text-muted">◀</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Layers ---------- */
export function Layers({ items, title }: { items: { title: string; text?: string }[]; title?: string }) {
  const n = items.length;
  return (
    <div className="not-prose my-8">
      <Title>{title}</Title>
      <div className="flex flex-col items-center gap-2">
        {items.map((it, i) => {
          const width = 62 + (38 * i) / Math.max(1, n - 1);
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: -16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.4, delay: i * 0.1, ease }}
              className="rounded-xl border px-5 py-3 text-center"
              style={{
                width: `${width}%`,
                borderColor: `color-mix(in oklab, var(--accent) ${30 + (50 * i) / n}%, transparent)`,
                background: `color-mix(in oklab, var(--accent) ${8 + (22 * i) / n}%, var(--surface))`,
              }}
            >
              <div className="font-extrabold">{it.title}</div>
              {it.text && <div className="mt-0.5 text-sm leading-6 text-muted">{it.text}</div>}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
