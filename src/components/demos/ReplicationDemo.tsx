"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { DemoFrame, Btn, Seg, LogLine } from "./shared";
import { fa } from "@/lib/fa";

type Node = { id: number; name: string; log: number[]; alive: boolean };
type Msg = { key: string; to: number; value: number; ms: number };

const NAMES = ["گره A", "گره B", "گره C"];

export function ReplicationDemo() {
  const [nodes, setNodes] = useState<Node[]>(() => NAMES.map((name, id) => ({ id, name, log: [], alive: true })));
  const [leader, setLeader] = useState(0);
  const [mode, setMode] = useState<"async" | "sync">("async");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [events, setEvents] = useState<string[]>([]);
  const [pendingAck, setPendingAck] = useState(false);
  const counter = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const lastArrival = useRef<Record<number, number>>({});
  const inflight = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const log = (s: string) => setEvents((e) => [s, ...e].slice(0, 30));
  const nodesRef = useRef(nodes);
  useEffect(() => {
    nodesRef.current = nodes;
  }, [nodes]);

  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
      inflight.current.forEach(clearTimeout);
    },
    [],
  );

  const write = useCallback(() => {
    if (!nodes[leader].alive) return;
    const value = ++counter.current;
    setNodes((ns) => ns.map((n) => (n.id === leader ? { ...n, log: [...n.log, value] } : n)));
    const followers = nodes.filter((n) => n.id !== leader && n.alive);
    // the replication log is applied in order: a later write never overtakes an earlier one
    const now = Date.now();
    const newMsgs = followers.map((f) => {
      const arrival = Math.max(now + 700 + Math.random() * (mode === "async" ? 2600 : 900), (lastArrival.current[f.id] ?? 0) + 250);
      lastArrival.current[f.id] = arrival;
      return { key: `${value}-${f.id}`, to: f.id, value, ms: arrival - now };
    });
    setMsgs((m) => [...m, ...newMsgs]);
    if (mode === "sync") {
      setPendingAck(true);
      log(`✍️ نوشتن x=${fa(value)} روی رهبر؛ منتظر تأیید فالوئر همگام (${NAMES[followers[0]?.id ?? 0]})…`);
    } else {
      log(`✍️ نوشتن x=${fa(value)} روی رهبر؛ به کلاینت فوراً «OK» داده شد (ناهمگام)`);
    }
    newMsgs.forEach((m, i) => {
      const t = setTimeout(() => {
        inflight.current.delete(m.key);
        setMsgs((all) => all.filter((x) => x.key !== m.key));
        setNodes((ns) => ns.map((n) => (n.id === m.to && n.alive ? { ...n, log: [...n.log, m.value] } : n)));
        if (mode === "sync" && i === 0) {
          setPendingAck(false);
          log(`✅ فالوئر همگام x=${fa(m.value)} را تأیید کرد؛ حالا کلاینت «OK» می‌گیرد`);
        }
      }, m.ms);
      inflight.current.set(m.key, t);
    });
  }, [nodes, leader, mode]);

  const killLeader = () => {
    const dead = leader;
    setNodes((ns) => ns.map((n) => (n.id === dead ? { ...n, alive: false } : n)));
    // whatever the dead leader had not yet sent is gone
    inflight.current.forEach(clearTimeout);
    inflight.current.clear();
    setMsgs([]);
    setPendingAck(false);
    log(`💥 رهبر (${NAMES[dead]}) از کار افتاد! فالوئرها تا timeout صبر می‌کنند…`);
    const t = setTimeout(() => {
      const ns = nodesRef.current;
      const candidates = ns.filter((n) => n.alive && n.id !== dead);
      if (!candidates.length) return;
      const best = candidates.reduce((a, b) => (b.log.length > a.log.length ? b : a));
      const lost = ns[dead].log.filter((v) => !best.log.includes(v));
      setLeader(best.id);
      log(
        `👑 ${best.name} که به‌روزترین لاگ را داشت، رهبر جدید شد.` +
          (lost.length ? ` ⚠️ نوشتن‌های ${lost.map(fa).join("، ")} که هنوز تکثیر نشده بودند از دست رفتند!` : " هیچ داده‌ای از دست نرفت."),
      );
    }, 1800);
    timers.current.push(t);
  };

  const reset = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    inflight.current.forEach(clearTimeout);
    inflight.current.clear();
    counter.current = 0;
    lastArrival.current = {};
    setNodes(NAMES.map((name, id) => ({ id, name, log: [], alive: true })));
    setLeader(0);
    setMsgs([]);
    setEvents([]);
    setPendingAck(false);
  };

  const followers = nodes.filter((n) => n.id !== leader);
  const leaderNode = nodes[leader];

  return (
    <DemoFrame title="تکثیر تک‌رهبر و failover" hint="چند بار بنویس، بعد رهبر را از کار بینداز">
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <Btn variant="primary" onClick={write} disabled={!leaderNode.alive}>
          ✍️ نوشتن مقدار جدید
        </Btn>
        <Btn variant="danger" onClick={killLeader} disabled={!leaderNode.alive}>
          💥 خاموش کردن رهبر
        </Btn>
        <Btn onClick={reset}>↺ از نو</Btn>
        <div className="ms-auto">
          <Seg
            value={mode}
            onChange={setMode}
            options={[
              { value: "async", label: "ناهمگام" },
              { value: "sync", label: "نیمه‌همگام" },
            ]}
          />
        </div>
      </div>

      <div className="grid items-center gap-4 md:grid-cols-[1fr_1.2fr_1fr]">
        <NodeCard node={leaderNode} role="leader" />
        <div className="flex flex-col gap-10 py-4">
          {followers.map((f) => (
            <div key={f.id} className="relative h-1 rounded-full bg-line">
              <AnimatePresence>
                {msgs
                  .filter((m) => m.to === f.id)
                  .map((m) => (
                    <motion.span
                      key={m.key}
                      initial={{ right: "0%", opacity: 0 }}
                      animate={{ right: "92%", opacity: 1 }}
                      exit={{ opacity: 0, scale: 1.6 }}
                      transition={{ duration: m.ms / 1000, ease: "linear" }}
                      className="absolute -top-3 grid h-7 min-w-7 place-items-center rounded-full bg-accent px-1.5 text-xs font-bold text-white shadow-lg"
                    >
                      {fa(m.value)}
                    </motion.span>
                  ))}
              </AnimatePresence>
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-4">
          {followers.map((f) => (
            <NodeCard key={f.id} node={f} role="follower" lag={leaderNode.log.length - f.log.length} />
          ))}
        </div>
      </div>
      {pendingAck && <div className="mt-3 animate-pulse text-center text-sm text-amber-600">⏳ کلاینت منتظر است تا فالوئر همگام تأیید کند…</div>}
      <LogLine lines={events} />
    </DemoFrame>
  );
}

function NodeCard({ node, role, lag = 0 }: { node: Node; role: "leader" | "follower"; lag?: number }) {
  return (
    <motion.div
      layout
      animate={{ opacity: node.alive ? 1 : 0.45, filter: node.alive ? "grayscale(0)" : "grayscale(1)" }}
      className={`rounded-2xl border-2 p-4 ${role === "leader" && node.alive ? "border-accent bg-accent-soft" : "border-line bg-surface-2"}`}
    >
      <div className="mb-2 flex items-center justify-between">
        <span className="font-extrabold">
          {role === "leader" ? "👑 " : ""}
          {node.name}
        </span>
        <span className="text-xs text-muted">{!node.alive ? "خاموش ☠️" : role === "leader" ? "رهبر" : lag > 0 ? `${fa(lag)} نوشتن عقب` : "به‌روز"}</span>
      </div>
      <div className="flex min-h-8 flex-wrap gap-1" dir="ltr">
        <AnimatePresence>
          {node.log.map((v) => (
            <motion.span
              key={v}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="grid h-7 min-w-7 place-items-center rounded-md bg-surface px-1 font-mono text-xs font-bold shadow-sm"
            >
              {v}
            </motion.span>
          ))}
        </AnimatePresence>
      </div>
      <div className="mt-2 text-xs text-muted">
        خواندن x از این گره: <b className="text-ink">{node.log.length ? fa(node.log[node.log.length - 1]) : "—"}</b>
      </div>
    </motion.div>
  );
}
